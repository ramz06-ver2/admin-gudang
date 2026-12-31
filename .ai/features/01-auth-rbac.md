# 01 — Autentikasi, RBAC, Account Requests & Notifikasi

> **Pertanyaan terbuka terkait fitur ini**: [`../questions/01-auth-rbac.md`](../questions/01-auth-rbac.md)
> **Sumber kebenaran tunggal**: Seluruh detail, aturan role, alur registrasi, dan risiko keamanan Auth/RBAC hanya dicatat di file ini.

---

## 1. Tujuan Fitur

- Memungkinkan staf gudang masuk menggunakan **username** (diubah otomatis ke `@admin.com`) atau **email** lewat Supabase Auth.
- Menjaga pengunjung publik (`user`, belum login) tetap bisa membaca halaman publik dengan batasan keamanan (mis. SPB `"belum di proses"` tersembunyi).
- Menjalankan alur **self-registration dengan persetujuan Super User**: password hanya di-hash oleh Supabase Auth (`signUp`), tidak pernah disimpan di `account_requests` atau `localStorage`.
- Memberi Super User pusat kendali untuk menyetujui/menolak akun baru, mengubah role akun yang disetujui, dan menambah role dinamis.

---

## 2. File Utama & Rute

| Sub-Fitur | Rute | Akses | File Utama |
|---|---|---|---|
| Login & Daftar Akun | `/login` | Publik | `src/features/auth/pages/LoginPage.tsx` |
| Notifikasi & Manajemen Role | `/notifications` | Super User | `src/features/auth/pages/NotificationsPage.tsx` |
| Account Requests API & Cache | — | Internal / Super User | `src/features/auth/accountRequests.ts` |
| Auth Provider (Refine) | — | Global | `src/app/providers/authProvider.ts` |
| Access Control / RBAC | — | Global | `src/app/providers/accessControlProvider.ts` |
| Auth Guard (API Layer & Hook) | — | Internal | `src/shared/lib/authGuard.ts`, `src/shared/hooks/useAuthGuard.ts` |
| Migrasi Database & RLS | — | Server (Postgres) | `supabase/migrations/20261103_enforce_auth_rls.sql`, `supabase/migrations/20261230_allow_progress_pekerjaan_rls.sql` |
| Tipe & Konstanta | — | Global | `src/shared/types.ts` (`BuiltInRole`, `UserRole`, `PermissionKey`, `RoleDefinition`, `AccountRequest`) |

---

## 3. Hierarki Role & Hak Akses (RBAC)

| Role | Level | Status Login | Izin Utama |
|---|---:|---|---|
| **Super User** (`superuser`) | 100 | Ya | `approve_accounts`, `manage_roles`, `edit_data`; akses `/notifications`, `/progress-pekerjaan`, `/monitoring-spb/analytics/*`, dan Chatbot |
| **Supervisor** (`supervisor`) | 70 | Ya | `edit_data` |
| **Admin** (`admin`) | 50 | Ya | `edit_data` |
| **Role Kustom** (dinamis) | 10–90 | Ya | `edit_data` saja (tidak pernah boleh `approve_accounts` / `manage_roles`) |
| **User / Public** (`user`) | 0 | Tidak | Baca saja pada rute publik |

---

## 4. Alur Kerja & Penyimpanan Data

### A. Login & Validasi Sesi
1. `LoginPage` → `authProvider.login`: username non-email dikonversi ke `${input.toLowerCase()}@admin.com`.
2. Memanggil `supabaseClient.auth.signInWithPassword`.
3. Setelah sukses, memanggil `fetchRoleFromProfile(user.id)` ke tabel **`public.profiles`**.
4. Bila role kosong/tidak valid → `signOut()` + hapus `localStorage["mock-auth-user"]` + tampilkan pesan menunggu persetujuan.
5. Bila valid → simpan ke `localStorage["mock-auth-user"]`, pancarkan event `auth-user-changed`, redirect ke `/dashboard`.
6. `authProvider.check()` memverifikasi `getSession()` **dan** mengkueri ulang `public.profiles`.

### B. Pendaftaran, Persetujuan, Penolakan & Ubah Role
1. `registerAccountRequest`: validasi password ≥ 8 karakter → `auth.signUp` → cek duplikasi `identities.length === 0` → `signOut()` → `INSERT` status `'pending'` ke `public.account_requests` (tanpa password) → simpan ke cache `localStorage["account-registration-requests"]`.
2. `getAccountRequests`: query `public.account_requests` (RLS hanya mengizinkan `superuser`), fallback ke cache lokal bila gagal.
3. `approveAccountRequest` / `rejectAccountRequest` / `updateAccountRole`: cek `requirePermission(...)` di klien lalu panggil RPC `SECURITY DEFINER`: `approve_account`, `reject_account`, `set_account_role`.

### C. Kebijakan RLS Supabase
- **Tabel bisnis** (`kategori`, `supplier`, `barang`, `barang_masuk`, `barang_keluar`, `pekerja`, `po`, `surat_jalan`): `SELECT` publik; `INSERT/UPDATE/DELETE` untuk semua `authenticated` tanpa cek role.
- **`spb`**: `anon` hanya membaca baris dengan `status IS NULL` atau `lower(btrim(status)) <> 'belum di proses'`; `authenticated` membaca semua dan dapat menulis.
- **`account_requests`**: `INSERT` publik khusus `status = 'pending'`; `SELECT` hanya `is_superuser()`; tanpa policy `UPDATE`/`DELETE` (hanya lewat RPC).
- **`progress_pekerjaan`**: seluruh operasi hanya `superuser` (dicek via `app_metadata.role` **OR** `public.profiles.role`).
- **RPC mutasi stok** (`issue_stock`, `receive_stock`): `EXECUTE` dicabut dari `public`/`anon`, hanya untuk `authenticated`.

### D. Peta Penyimpanan Data

| Data | Sumber Server | Penyimpanan `localStorage` |
|---|---|---|
| Kredensial & Sesi | Supabase Auth (`auth.users`) | `mock-auth-user` (cache profil/role UI) |
| Role (dibaca FE) | `public.profiles.role` | disalin ke `mock-auth-user.role` |
| Role (ditulis/dicek RPC & RLS `20261103`) | `auth.users.raw_app_meta_data.role` | — |
| Permintaan Akun | `public.account_requests` | `account-registration-requests` |
| Custom Roles | *Belum ada tabel server* | `custom-system-roles` |
| Audit Log AuthGuard | *Belum ada tabel server* | `security-audit-log` (maks. 500 entri) |

---

## 5. Temuan, Risiko & Bug Aktif

1. **[KRITIS] Mismatch sumber role**: `authProvider.ts` membaca `public.profiles`, sedangkan `20261103_enforce_auth_rls.sql` (`is_superuser()` + RPC) hanya membaca/menulis `auth.users.raw_app_meta_data.role` (migrasi `20261230` mengecek keduanya). Tidak ada migrasi `public.profiles` maupun trigger sinkronisasi di repo. Unit test (`tests/utils/fakeSupabase.ts`) menyembunyikan celah ini lewat `syncProfile(...)`.
2. **Custom roles 100% lokal**: `registerCustomRole` hanya menyimpan di `localStorage["custom-system-roles"]` tanpa tabel server atau guard `requirePermission("manage_roles")`.
3. **Fallback fail-open**: `getRoleDefinition()` memperlakukan role string tak dikenal (selain `"user"`) sebagai `isAuthenticated: true` dengan izin `edit_data`. Hook `useAuthGuard.ts` (dead code) juga mengembalikan `true` untuk permission selain `edit_data`.
4. **Orphan auth user & rejected permanen**: kegagalan `INSERT account_requests` setelah `signUp` meninggalkan user menggantung di `auth.users`. Akun `rejected` tidak bisa didaftar ulang atau disetujui ulang di `NotificationsPage`.
5. **Badge notifikasi lokal**: `AdminLayout` membaca `getPendingRequestsCount()` dari `localStorage` tanpa fetch server.
6. **Silent fallback & rollback UI**: `getAccountRequests()` diam-diam mengembalikan cache lokal saat gagal; `updateAccountRole` melempar error jika ID tidak ada di cache lokal; dropdown role di `NotificationsPage` tidak rollback saat RPC gagal.
7. **Kepatuhan error handling**: `NotificationsPage` memakai `<Result status="403">` alih-alih `HttpErrorView` dan bersama `LoginPage` masih menampilkan `err.message` mentah tanpa `reportErrorToServer`.
8. **Query tak perlu & kode mati**: `NotificationsPage` tetap memanggil `loadRequests()` untuk non-superuser; `getIdentity()`/`getPermissions()` query `public.profiles` berulang tanpa cache; `STORAGE_KEY = "mock-auth-user"` adalah nama warisan; `requireAuthStrict`, `guardedMutation`, `getAuditLogs`, `clearAuditLogs`, dan `useAuthGuard.ts` tidak dipakai di `src/`.

---

## 6. Pengujian Terkait

- `tests/unit/auth/auth-roles-notifications.test.tsx`
- `tests/unit/auth/authGuard.test.ts`
- `tests/unit/auth/spb-access-rules.test.ts`
- `tests/unit/pages/login-page.test.tsx`
