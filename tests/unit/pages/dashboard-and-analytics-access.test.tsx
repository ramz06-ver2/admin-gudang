import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import dayjs from "dayjs";

vi.mock("@/shared/lib/supabaseClient", async () => {
  const m = await import("../../utils/fakeSupabase");
  return { supabaseClient: m.fakeSupabaseClient };
});

vi.mock("@ant-design/plots", () => ({
  Line: () => <div data-testid="mock-stock-in-line-chart" />,
}));

import { fakeDb } from "../../utils/fakeSupabase";
import { renderWithProviders } from "../../utils/render";
import { setStoredUser } from "@/app/providers/authProvider";
import {
  accessControlProvider,
  canAccessSpbAnalytics,
} from "@/app/providers/accessControlProvider";
import { invalidateSpbStatusCache } from "@/features/spb/shared/spbStatusCache";
import { computeInboundTotals } from "@/features/dashboard/useDashboardStats";
import DashboardPage from "@/features/dashboard/pages/DashboardPage";
import SpbAnalyticsPage from "@/features/spb/analytics-spb/pages/SpbAnalyticsPage";
import { SpbAnalyticsButton } from "@/features/spb/analytics-spb/components/SpbAnalyticsButton";

describe("DashboardPage (KPI 30 Hari + Barang Keluar Hari Ini) & Akses Analitik Khusus Superuser", () => {
  beforeEach(() => {
    fakeDb.reset();
    localStorage.clear();
    setStoredUser(null);
    invalidateSpbStatusCache();
  });

  it("computeInboundTotals menghitung dari barang_masuk dan fallback ke surat_jalan jika barang_masuk kosong", () => {
    const start30 = "2026-11-25";
    const today = "2026-12-24";

    // 1. Jika barang_masuk kosong (mis. RLS anon), fallback ke surat_jalan (SJ 5 tgl 3 Des = 6349)
    const fallbackResult = computeInboundTotals(
      [],
      [
        { material_datang_tgl: "2026-10-30", material_datang_qty: 11557 },
        { material_datang_tgl: "2026-12-03", material_datang_qty: 6349 },
      ],
      start30,
      today,
    );
    expect(fallbackResult.inbound30Days).toBe(6349);
    expect(fallbackResult.todayInbound).toBe(0);

    // 2. Jika barang_masuk tersedia, gunakan barang_masuk tanpa double count dengan surat_jalan
    const primaryResult = computeInboundTotals(
      [
        { tanggal_pengiriman: "2026-12-03", jumlah_barang_masuk: 6349 },
        { tanggal_pengiriman: "2026-12-24", jumlah_barang_masuk: 10 },
      ],
      [{ material_datang_tgl: "2026-12-03", material_datang_qty: 6349 }],
      start30,
      today,
    );
    expect(primaryResult.inbound30Days).toBe(6359);
    expect(primaryResult.todayInbound).toBe(10);
  });

  it("DashboardPage menampilkan KPI 30 hari terakhir, fallback inbound dari surat_jalan, dan panel besar Barang Keluar Hari Ini", async () => {
    const recentDate = dayjs().subtract(5, "day").format("YYYY-MM-DD");

    fakeDb.tables.barang = [
      {
        id: 1,
        kode: "PIPA-BS-006",
        nama: "Pipa BS SCH 40",
        ukuran: '6"',
        spesifikasi: "Spindo",
        stok: 25,
        satuan: "btg",
        kategori: "Material",
      },
      {
        id: 2,
        kode: "CONDUIT-001",
        nama: "Pipa Conduit",
        ukuran: "20mm",
        spesifikasi: "Andaru",
        stok: 500,
        satuan: "btg",
        kategori: "Material",
      },
    ];
    fakeDb.tables.barang_masuk = [];
    fakeDb.tables.surat_jalan = [
      {
        id: 500,
        no_surat_jalan: "5",
        material_datang_tgl: recentDate,
        material_datang_qty: 6349,
        jumlah: 6349,
      },
    ];
    fakeDb.tables.barang_keluar = [];

    renderWithProviders(<DashboardPage />);

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Total Barang")).toBeInTheDocument();
    expect(screen.getByText("Total Stok")).toBeInTheDocument();
    expect(screen.getByText("Masuk 30 Hari Terakhir")).toBeInTheDocument();
    expect(screen.getByText("Keluar 30 Hari Terakhir")).toBeInTheDocument();
    expect(screen.getByText("Stok Persediaan Barang")).toBeInTheDocument();
    expect(screen.getByText("Barang Keluar Hari Ini")).toBeInTheDocument();

    // Nilai Masuk 30 Hari Terakhir terhitung dari fallback surat_jalan (6,349)
    await waitFor(() => {
      expect(screen.getByText(/6[,.]349/)).toBeInTheDocument();
    });

    // Bagian Tren Barang Masuk dan Stok Menipis sudah dihapus dari Dashboard
    expect(screen.queryByText(/Tren Barang Masuk/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Stok Menipis/i)).not.toBeInTheDocument();
    expect(
      screen.queryByText("Barang Keluar 30 Hari Terakhir"),
    ).not.toBeInTheDocument();

    // Smart search di StockTable Dashboard (nama + ukuran)
    const stockSearchInput = screen.getByLabelText("Cari Stok Persediaan Barang");
    fireEvent.change(stockSearchInput, { target: { value: "pipa bs 6..." } });

    await waitFor(() => {
      expect(screen.getAllByText("Pipa BS SCH 40").length).toBeGreaterThan(0);
      expect(screen.queryByText("Pipa Conduit")).not.toBeInTheDocument();
    });
  });

  it("Analitik SPB (halaman & tombol floating) HANYA dapat diakses oleh Superuser", async () => {
    fakeDb.tables.spb = [
      { id: 1, no_spb: "1", nama_barang_spb: "Kabel", status: "sudah di proses" },
    ];

    // 1. User publik, admin, dan supervisor DITOLAK (HTTP 403) dan tombol tidak muncul
    for (const role of ["user", "admin", "supervisor"] as const) {
      expect(canAccessSpbAnalytics(role)).toBe(false);
      setStoredUser(
        role === "user"
          ? null
          : { id: `u-${role}`, email: `${role}@test.com`, name: role, role },
      );

      const acl = await accessControlProvider.can({
        resource: "spb_analytics",
        action: "list",
      });
      expect(acl.can).toBe(false);

      const btnRender = renderWithProviders(<SpbAnalyticsButton />);
      expect(
        screen.queryByTestId("spb-analytics-button"),
      ).not.toBeInTheDocument();
      btnRender.unmount();

      const pageRender = renderWithProviders(<SpbAnalyticsPage />);
      expect(screen.getByTestId("http-error-view")).toHaveAttribute(
        "data-http-status",
        "403",
      );
      expect(screen.getByText("HTTP 403")).toBeInTheDocument();
      expect(
        screen.queryByText("Analitik Monitoring SPB"),
      ).not.toBeInTheDocument();
      pageRender.unmount();
    }

    // Tidak ada query SPB yang dijalankan untuk non-superuser
    expect(fakeDb.queriesTo("spb")).toBe(0);

    // 2. Superuser DIIZINKAN mengakses tombol & halaman analitik
    setStoredUser({
      id: "su-1",
      email: "super@admin.com",
      name: "Super User",
      role: "superuser",
    });

    const suAcl = await accessControlProvider.can({
      resource: "spb_analytics",
      action: "list",
    });
    expect(suAcl.can).toBe(true);

    const suBtn = renderWithProviders(<SpbAnalyticsButton />);
    const fab = screen.getByTestId("spb-analytics-button");
    expect(fab).toBeInTheDocument();

    // Klik lingkaran grafik menampilkan 2 pilihan: Grafik Kedatangan Barang & Presentase SPB
    fireEvent.pointerDown(fab, { pointerId: 1, clientX: 900, clientY: 500, button: 0 });
    fireEvent.pointerUp(fab, { pointerId: 1, clientX: 900, clientY: 500, button: 0 });
    expect(screen.getByTestId("spb-menu-arrival-chart")).toHaveTextContent(
      "Grafik Kedatangan Barang",
    );
    expect(screen.getByTestId("spb-menu-spb-percentage")).toHaveTextContent(
      "Presentase SPB",
    );

    // Klik Presentase SPB menampilkan pintasan area langsung (Tamra, Vanna, dll.)
    fireEvent.click(screen.getByTestId("spb-menu-spb-percentage"));
    expect(screen.getByTestId("spb-area-shortcut-tamra")).toBeInTheDocument();
    suBtn.unmount();

    renderWithProviders(<SpbAnalyticsPage />);
    expect(
      await screen.findByText("Analitik Monitoring SPB"),
    ).toBeInTheDocument();
    // Tidak ada lingkaran menu area mengambang di /monitoring-spb/analytics
    expect(
      screen.queryByTestId("area-analytics-toggle-button"),
    ).not.toBeInTheDocument();
  });
});
