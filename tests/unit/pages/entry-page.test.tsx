import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import dayjs from "dayjs";

vi.mock("@/shared/lib/supabaseClient", async () => {
  const m = await import("../../utils/fakeSupabase");
  return { supabaseClient: m.fakeSupabaseClient };
});

import { renderWithProviders } from "../../utils/render";
import {
  JOB_TYPES,
  formatIssueDestination,
} from "@/features/stock-out/constants";
import EntryPage from "@/features/stock-out/pages/EntryPage";

describe("EntryPage (Pengeluaran Barang) & Daftar Pekerjaan", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("JOB_TYPES berisi Mechanical, Electrical, HVAC, dan Ducting", () => {
    expect(JOB_TYPES.map((j) => j.name)).toEqual([
      "Mechanical",
      "Electrical",
      "HVAC",
      "Ducting",
    ]);
    expect(formatIssueDestination("Royal Ville", "HVAC")).toBe(
      "Royal Ville (HVAC)",
    );
    expect(formatIssueDestination("Royal Ville", "")).toBe("Royal Ville");
  });

  it("menampilkan tata letak Pengeluaran Barang baru lengkap dengan Pekerja, Pekerjaan, Lokasi, Tanggal, Hari Ini/Kemarin, dan Daftar Pengeluaran", () => {
    renderWithProviders(<EntryPage />, {
      initialRoute: "/entry?person=FEBRI&job=HVAC&workplace=Royal%20Ville",
    });

    expect(screen.getByText("Pengeluaran Barang")).toBeInTheDocument();
    expect(screen.getByText("Breakdown")).toBeInTheDocument();
    expect(screen.getByText("FEBRI")).toBeInTheDocument();
    expect(screen.getByText("HVAC")).toBeInTheDocument();
    expect(screen.getByText("Royal Ville")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hari Ini" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Kemarin" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Ubah Pekerjaan & Lokasi/i }),
    ).toBeInTheDocument();
    expect(screen.getByText("Daftar Pengeluaran")).toBeInTheDocument();
    expect(screen.getByText("0 jenis")).toBeInTheDocument();
    expect(screen.getByText("Simpan")).toBeInTheDocument();
    expect(screen.getByText("Ctrl+Enter")).toBeInTheDocument();
    expect(screen.getByText("Belum ada barang di daftar")).toBeInTheDocument();

    // Toggle status Breakdown -> Non Breakdown
    fireEvent.click(screen.getByRole("switch", { name: /Toggle status Breakdown/i }));
    expect(screen.getByText("Non Breakdown")).toBeInTheDocument();

    // Klik Kemarin lalu Hari Ini memperbarui input tanggal
    const dateInput = screen.getByLabelText("Tanggal Pengeluaran");
    fireEvent.click(screen.getByRole("button", { name: "Kemarin" }));
    expect(dateInput).toHaveValue(dayjs().subtract(1, "day").format("DD/MM/YYYY"));

    fireEvent.click(screen.getByRole("button", { name: "Hari Ini" }));
    expect(dateInput).toHaveValue(dayjs().format("DD/MM/YYYY"));
  });

  it("tombol Ubah Pekerjaan & Lokasi membuka wizard dengan pilihan Mechanical, Electrical, HVAC, Ducting", async () => {
    renderWithProviders(<EntryPage />, {
      initialRoute: "/entry?person=FEBRI&job=HVAC&workplace=Royal%20Ville",
    });

    fireEvent.click(
      screen.getByRole("button", { name: /Ubah Pekerjaan & Lokasi/i }),
    );

    expect(
      await screen.findByText("Pilih Jenis Pekerjaan"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mechanical" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Electrical" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "HVAC" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ducting" })).toBeInTheDocument();

    // Pilih Ducting -> lanjut ke pilih Lokasi
    fireEvent.click(screen.getByRole("button", { name: "Ducting" }));
    expect(
      await screen.findByText("Pilih Lokasi Pekerjaan"),
    ).toBeInTheDocument();

    // Pilih Tamra -> wizard tertutup & badge terupdate
    fireEvent.click(screen.getByRole("button", { name: "Tamra" }));
    await waitFor(() => {
      expect(screen.getByText("Ducting", { selector: "strong" })).toBeInTheDocument();
      expect(screen.getByText("Tamra", { selector: "strong" })).toBeInTheDocument();
    });
  });
});
