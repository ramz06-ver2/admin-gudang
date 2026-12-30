export type BuiltInRole = "user" | "admin" | "supervisor" | "superuser";
export type UserRole = BuiltInRole | (string & {});

export type PermissionKey =
  | "approve_accounts" // Point 1: Menyetujui / menolak pendaftaran akun (hanya superuser)
  | "manage_roles"     // Point 2: Mengelola role & struktur hak akses akun (hanya superuser)
  | "edit_data";       // Mengedit data barang, SPB, PO, dan transaksi (superuser, supervisor, admin, & role login lainnya)

export interface RoleDefinition {
  key: UserRole;
  label: string;
  badge: string;
  color: string;
  level: number;
  isAuthenticated: boolean;
  permissions: PermissionKey[];
}

export interface AccountRequest {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  decidedAt?: string | null;
}

export interface Category {
  id: number;
  name: string;
  createdAt: string;
}
export interface Supplier {
  id: number;
  name: string;
  contact: string | null;
  phone: string | null;
  address: string | null;
  createdAt: string;
}
export type StockStatus = "safe" | "low" | "out";

export interface Product {
  id: number;
  code: string;
  name: string;
  size: string | null;
  specification: string | null;
  category: string;
  categoryId: number | null;
  categoryName?: string | null;
  unit: string;
  stock: number;
  minStock: number;
  costPrice: number;
  status?: StockStatus;
  createdAt: string;
}

export interface StockEntry {
  id: number;
  entryNumber: string;
  productId: number;
  supplierId: number | null;
  quantity: number;
  unitPrice: number;
  total: number;
  date: string;
  note: string | null;
  createdAt: string;
  product?: Pick<Product, "id" | "code" | "name" | "unit">;
  supplier?: Pick<Supplier, "id" | "name">;
}

export interface StockExitItem {
  itemId: number;
  itemName: string;
  size: string | null;
  unit: string;
  quantity: number;
}
export interface StockExit {
  id: number;
  nomorTransaksi: string;
  timestamp: string;
  date: string;
  time: string;
  person: string;
  destination: string | null;
  isBreakdown: boolean;
  items: StockExitItem[];
}

export interface Person {
  id: string;
  name: string;
  teamId?: string;
}
export interface JobType {
  id: string;
  name: string;
}
export interface Workplace {
  id: string;
  name: string;
}
export type SetupStep = "person" | "job" | "workplace" | "done";

export interface EntryLine {
  itemId: number;
  itemName: string;
  size?: string | null;
  unit: string;
  maxStock?: number;
  quantity: number;
}
export interface OutboundLine {
  itemId: number;
  itemName: string;
  size: string | null;
  unit: string;
  maxStock: number;
  quantity: number;
}
export interface PendingLine {
  itemId: number;
  itemName: string;
  size: string | null;
  unit: string;
  quantity: number;
}

export interface DashboardStats {
  totalProducts: number;
  totalStock: number;
  todayInbound: number;
  todayOutbound: number;
  inbound30Days?: number;
  outbound30Days?: number;
}
export interface StockInChartItem {
  date: string;
  total: number;
}

export interface SPBDocumentItemSummary {
  name: string;
  size?: string | null;
  merk?: string | null;
  specification?: string | null;
}

export interface SPBDocumentGroup {
  id: string;
  spbNo: string | null;
  spbTitle?: string | null;
  poNo: string | null;
  poTitle?: string | null;
  /** Link file asli SPB (kolom spb.source_file), publik. */
  spbSourceFile?: string | null;
  /** Link file asli PO (kolom po.source_file), publik. */
  poSourceFile?: string | null;
  suratJalanNo?: string | null;
  date: string;
  itemsCount: number;
  sortNumber: number;
  status?: string;
  itemNames?: string[];
  itemDetails?: SPBDocumentItemSummary[];
}

export interface SPBItemDetail {
  id: number;
  no_spb: string | null;
  judul_spb?: string | null;
  tanggal_spb?: string | null;
  nama_barang: string;
  ukuran?: string | null;
  jumlah_permintaan: number | null;
  satuan: string | null;
  no_po: string | null;
  tanggal_po: string | null;
  supplier?: string | null;
  merk?: string | null;
  spesifikasi_teknis?: string | null;
  lokasi_pemasangan?: string | null;
  rencana_pemasangan?: string | null;
  tanggal_datang: string | null;
  qty_datang?: number | null;
  satuan_datang?: string | null;
  lama_proses?: string | number | null;
  kurang_lebih?: string | number | null;
  keterangan?: string | null;
  keterangan_barang?: string | null;
  status?: string | null;
  tanggal_pembuatan_spb?: string | null;
  no_surat_jalan?: string | number | null;
  
  // Tambahan baru untuk link file
  spbSourceFile?: string | null;
  poSourceFile?: string | null;
  sjSourceFile?: string | null;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  suggestions?: string[];
  actionLinks?: { label: string; path: string }[];
}