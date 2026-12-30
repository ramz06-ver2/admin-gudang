import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, fireEvent, waitFor, within } from "@testing-library/react";

vi.mock("@/shared/lib/supabaseClient", async () => {
  const m = await import("../../utils/fakeSupabase");
  return { supabaseClient: m.fakeSupabaseClient };
});

import { fakeDb } from "../../utils/fakeSupabase";
import { renderWithProviders } from "../../utils/render";
import { setStoredUser } from "@/app/providers/authProvider";
import {
  accessControlProvider,
  canAccessWorkProgress,
} from "@/app/providers/accessControlProvider";
import { WorkProgressPage } from "@/features/work-progress/pages/WorkProgressPage";

const seedProgressData = () => {
  fakeDb.tables.progress_pekerjaan = [
    {
      id: 1,
      kode: "LPG",
      bangunan: "tamra",
      bagian_pekerjaan: "PEKERJAAN GAS",
      sub_bagian_pekerjaan: null,
      jenis_pekerjaan: "KATUP-KATUP DAN ACCESSORIES",
      sub_jenis_pekerjaan: null,
      lantai: "LANTAI 1",
      nama_pekerjaan: "Tabung LPG 50 kg",
      keterangan: "Area Dapur",
      satuan: "buah",
      qty: 20,
      harga_satuan: 3_569_000,
      total: 71_380_000,
    },
    {
      id: 2,
      kode: "CIR",
      bangunan: "arrival",
      bagian_pekerjaan: "PEKERJAAN KOLAM POND",
      sub_bagian_pekerjaan: null,
      jenis_pekerjaan: "PERALATAN UTAMA",
      sub_jenis_pekerjaan: null,
      lantai: null,
      nama_pekerjaan: "Circulation pump",
      keterangan: null,
      satuan: "unit",
      qty: 3,
      harga_satuan: 25_000_000,
      total: 75_000_000,
    },
  ];
};

describe("WorkProgressPage (Superuser Only)", () => {
  beforeEach(() => {
    fakeDb.reset();
    localStorage.clear();
    setStoredUser(null);
  });

  it("denies access to public user, admin, and supervisor roles without querying Supabase", async () => {
    seedProgressData();

    for (const role of ["user", "admin", "supervisor"] as const) {
      expect(canAccessWorkProgress(role)).toBe(false);
      setStoredUser(
        role === "user"
          ? null
          : { id: `u-${role}`, email: `${role}@test.com`, name: role, role },
      );

      const acl = await accessControlProvider.can({
        resource: "progress_pekerjaan",
        action: "list",
      });
      expect(acl.can).toBe(false);

      const { unmount } = renderWithProviders(<WorkProgressPage />);
      expect(screen.getByText("HTTP 403")).toBeInTheDocument();
      expect(screen.getByText("Forbidden")).toBeInTheDocument();
      expect(screen.queryByTestId("work-progress-stage")).not.toBeInTheDocument();
      unmount();
    }

    expect(fakeDb.queriesTo("progress_pekerjaan")).toBe(0);
  });

  it("allows superuser to view all 9 zones, edit progress in drawer, and open Final Account modal", async () => {
    seedProgressData();
    setStoredUser({
      id: "su-1",
      email: "super@admin.com",
      name: "Super User",
      role: "superuser",
    });

    const acl = await accessControlProvider.can({
      resource: "progress_pekerjaan",
      action: "list",
    });
    expect(acl.can).toBe(true);

    renderWithProviders(<WorkProgressPage />);

    // Wait for 9 zone bubbles to appear
    const tamraBubble = await screen.findByTestId("zone-bubble-tamra");
    expect(tamraBubble).toBeInTheDocument();
    expect(screen.getByTestId("zone-bubble-vanna")).toBeInTheDocument();
    expect(screen.getByTestId("zone-bubble-arrival")).toBeInTheDocument();
    expect(screen.getByTestId("zone-bubble-genset")).toBeInTheDocument();
    expect(screen.getByTestId("zone-bubble-pressuite")).toBeInTheDocument();
    expect(screen.getByTestId("zone-bubble-royal villa")).toBeInTheDocument();
    expect(screen.getByTestId("zone-bubble-site plan")).toBeInTheDocument();
    expect(screen.getByTestId("zone-bubble-wellness")).toBeInTheDocument();
    expect(screen.getByTestId("zone-bubble-elevator")).toBeInTheDocument();

    // Open Tamra detail drawer
    fireEvent.click(tamraBubble);
    expect(await screen.findByTestId("drawer-progress-percent")).toHaveTextContent("0%");
    expect(screen.getByText("PEKERJAAN GAS")).toBeInTheDocument();

    // Boost +10% progress
    fireEvent.click(screen.getByTestId("btn-boost-progress"));
    expect(screen.getByTestId("drawer-progress-percent")).toHaveTextContent("10%");

    // Set 100% progress
    fireEvent.click(screen.getByTestId("btn-complete-zone"));
    expect(screen.getByTestId("drawer-progress-percent")).toHaveTextContent("100%");

    // Switch to BQ Item list tab and verify real item is shown
    fireEvent.click(screen.getByRole("tab", { name: /Daftar Item BQ/i }));
    expect(await screen.findByText("Tabung LPG 50 kg")).toBeInTheDocument();

    // Rename zone inline
    const nameInput = screen.getByTestId("drawer-zone-name-input");
    fireEvent.change(nameInput, { target: { value: "Tamra Tower" } });
    expect(screen.getByTestId("zone-bubble-tamra")).toHaveTextContent("Tamra Tower");

    // Open Final Account Modal
    fireEvent.click(screen.getByTestId("final-account-button"));
    const modalHeading = await screen.findByText("Ringkasan Final Account Proyek");
    expect(modalHeading).toBeInTheDocument();

    const faList = screen.getByTestId("fa-zone-list");
    expect(within(faList).getByText("Tamra Tower")).toBeInTheDocument();
    expect(within(faList).getByText("Arrival")).toBeInTheDocument();

    // Close modal & Reset progress
    fireEvent.click(screen.getByRole("button", { name: /Tutup Ringkasan/i }));
    fireEvent.click(screen.getByTestId("btn-reset-progress"));

    await waitFor(() => {
      expect(screen.getByTestId("zone-bubble-tamra")).toHaveTextContent("Tamra");
      expect(screen.getByTestId("zone-bubble-tamra")).toHaveTextContent("0%");
    });

    // Randomize progress updates zone percentages
    fireEvent.click(screen.getByTestId("btn-randomize-progress"));
    await waitFor(() => {
      expect(screen.getByTestId("zone-bubble-tamra")).not.toHaveTextContent(
        /(^|\D)0%/,
      );
    });

    // Click a zone inside Final Account modal to jump directly into its drawer
    fireEvent.click(screen.getByTestId("final-account-button"));
    const modalZoneList = await screen.findByTestId("fa-zone-list");
    fireEvent.click(within(modalZoneList).getByText("Arrival"));
    expect(await screen.findByText("PEKERJAAN KOLAM POND")).toBeInTheDocument();
  });

  it("displays an HTTP status error view when fetching progress_pekerjaan fails without leaking internal error details", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    fakeDb.errors.progress_pekerjaan = { message: "Koneksi gagal" };
    setStoredUser({
      id: "su-1",
      email: "super@admin.com",
      name: "Super User",
      role: "superuser",
    });

    renderWithProviders(<WorkProgressPage />);

    const errorView = await screen.findByTestId("http-error-view");
    expect(errorView).toHaveAttribute("data-http-status", "500");
    expect(screen.getByText("HTTP 500")).toBeInTheDocument();
    expect(screen.queryByText("Koneksi gagal")).not.toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
