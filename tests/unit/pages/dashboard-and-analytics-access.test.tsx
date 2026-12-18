import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";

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
import DashboardPage from "@/features/dashboard/pages/DashboardPage";
import SpbAnalyticsPage from "@/features/spb/analytics-spb/pages/SpbAnalyticsPage";
import { SpbAnalyticsButton } from "@/features/spb/analytics-spb/components/SpbAnalyticsButton";

describe("DashboardPage (Tanpa Stok Menipis) & Akses Analitik Khusus Superuser", () => {
  beforeEach(() => {
    fakeDb.reset();
    localStorage.clear();
    setStoredUser(null);
    invalidateSpbStatusCache();
  });

  it("DashboardPage menampilkan KPI, Stok Persediaan, Barang Keluar, & Tren Barang Masuk tanpa bagian Stok Menipis", async () => {
    fakeDb.tables.barang = [
      {
        id: 1,
        kode_barang: "BRG-01",
        nama_barang: "Pipa Tembaga",
        ukuran: "1/2 inch",
        stok: 2,
        stok_minimum: 10,
        satuan: "roll",
        kategori: { nama_kategori: "Material" },
      },
    ];
    fakeDb.tables.barang_masuk = [];
    fakeDb.tables.barang_keluar = [];

    renderWithProviders(<DashboardPage />);

    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Total Barang")).toBeInTheDocument();
    expect(screen.getByText("Total Stok")).toBeInTheDocument();
    expect(screen.getByText("Masuk Hari Ini")).toBeInTheDocument();
    expect(screen.getByText("Keluar Hari Ini")).toBeInTheDocument();
    expect(screen.getByText("Stok Persediaan Barang")).toBeInTheDocument();
    expect(screen.getByText("Barang Keluar Hari Ini")).toBeInTheDocument();
    expect(
      screen.getByText("Tren Barang Masuk (30 Hari Terakhir)"),
    ).toBeInTheDocument();

    // Bagian Stok Menipis sudah dihapus dari Dashboard
    expect(screen.queryByText(/Stok Menipis/i)).not.toBeInTheDocument();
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
    expect(screen.getByTestId("spb-analytics-button")).toBeInTheDocument();
    suBtn.unmount();

    renderWithProviders(<SpbAnalyticsPage />);
    expect(
      await screen.findByText("Analitik Monitoring SPB"),
    ).toBeInTheDocument();
  });
});
