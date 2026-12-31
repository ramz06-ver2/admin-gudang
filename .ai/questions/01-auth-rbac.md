# Pertanyaan 01 — Autentikasi, RBAC, Account Requests & Notifikasi

> **Acuan fitur**: [`../features/01-auth-rbac.md`](../features/01-auth-rbac.md)
> Jawab langsung di bagian **Jawaban** pada file ini atau sampaikan di chat dengan menyebutkan ID pertanyaannya (mis. `AUTH-1: ...`).

---

### `AUTH-1` — Single Source of Truth untuk Role Pengguna
Mana sumber kebenaran resmi untuk role pengguna: **`auth.users.raw_app_meta_data`** (sesuai migrasi `20261103_enforce_auth_rls.sql`) atau **`public.profiles`** (sesuai `authProvider.ts`)? Apakah di database produksi sudah ada tabel `public.profiles` beserta trigger sinkronisasi yang belum tercatat di `supabase/migrations/`?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `AUTH-2` — Custom Roles Dinamis Lintas Perangkat
Apakah fitur *Tambah Role* di `/notifications` benar-benar harus dinamis dan tersinkronisasi untuk semua pengguna/perangkat lewat tabel database Supabase, atau cukup role tetap (`superuser`, `supervisor`, `admin`)?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `AUTH-3` — Alur Akun Ditolak (`rejected`) & Pilihan Role Saat Daftar
Jika pendaftaran akun ditolak (`rejected`), apakah akun di `auth.users` boleh dihapus agar email tersebut bisa dipakai mendaftar ulang, atau cukup diberi tombol di `/notifications` untuk menyetujui ulang? Dan apakah pendaftar baru boleh memilih/mengajukan role sendiri saat daftar, atau otomatis `admin` sampai Super User menentukan?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `AUTH-4` — Pembedaan Wewenang Tulis/Hapus Antar Role Login
Di RLS tabel bisnis saat ini, `admin`, `supervisor`, dan `superuser` memiliki hak `INSERT/UPDATE/DELETE` yang sama. Apakah memang tidak ada pembedaan wewenang (mis. role tertentu hanya boleh edit tanpa hapus, atau ada role masa depan yang *read-only*)?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*

---

### `AUTH-5` — Pesan Error Autentikasi & Badge Notifikasi Real-time
Untuk `LoginPage` dan `NotificationsPage`, apakah error validasi/login tetap ingin menampilkan pesan ramah pengguna (bukan sekadar kode HTTP), sementara error server/RPC memakai `HttpErrorView` + `reportErrorToServer`? Selain itu, apakah badge pending di sidebar Super User perlu di-fetch otomatis dari server / real-time?

- **Status**: `Menunggu jawaban`
- **Jawaban / Keputusan**: *(isi di sini)*
