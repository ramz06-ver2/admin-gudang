// tests/unit/spb/strict-spb-matching.test.ts
import React, { type ReactNode } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { App as AntdApp, ConfigProvider } from "antd";

import {
  fetchDetailBySpb,
  filterSpbRowsByTitle,
  validateStrictSpbRows,
} from "@/features/spb/spb-monitoring/api";
import { groupMonitoringData } from "@/features/spb/spb-monitoring/utils/groupMonitoringData";
import { MonitoringSPBDetailPage } from "@/features/spb/spb-monitoring/pages/MonitoringSPBDetailPage";
import { AppHttpError } from "@/shared/lib/httpError";
import {
  loadCjsPo,
  loadCjsSpb,
  loadCjsSuratJalan,
} from "../../utils/loadCjsData";

const tabelSpb = loadCjsSpb();
const tabelPo = loadCjsPo();
const tabelSuratJalan = loadCjsSuratJalan();

const mockSelect = vi.fn();

vi.mock("@/shared/lib/supabaseClient", () => ({
  supabaseClient: {
    from: vi.fn(() => ({
      select: mockSelect,
    })),
  },
}));

function createTestWrapper(route: string) {
  return function TestWrapper({ children }: { children: ReactNode }) {
    const qc = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    return React.createElement(
      ConfigProvider,
      null,
      React.createElement(
        AntdApp,
        null,
        React.createElement(
          QueryClientProvider,
          { client: qc },
          React.createElement(
            MemoryRouter,
            { initialEntries: [route] },
            React.createElement(
              Routes,
              null,
              React.createElement(Route, {
                path: "/monitoring-spb/detail",
                element: children,
              }),
            ),
          ),
        ),
      ),
    );
  };
}

describe("SPB Matching, Multi-Judul SPB (SPB 95), & Validasi Sumber Data", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Hanya mengembalikan data dari tabel spb jika nomor SPB dan judul SAMA PERSIS", async () => {
    mockSelect.mockReturnValueOnce({
      eq: vi.fn().mockResolvedValueOnce({
        data: [
          {
            id: 501,
            no_spb: "37",
            judul_spb: "AC&Alat kerja",
            nama_barang_spb: "Analizer",
            status: "sudah di proses",
          },
          {
            id: 517,
            no_spb: "37",
            judul_spb: "AC&Alat kerja",
            nama_barang_spb: "Kawat Las Perak",
            status: "sudah di proses",
          },
        ],
        error: null,
      }),
    });

    mockSelect.mockReturnValueOnce({
      in: vi.fn().mockResolvedValueOnce({
        data: [
          { id: 344, no_po: "59R1", id_spb: 501 },
          { id: 357, no_po: "64", id_spb: 517 },
        ],
        error: null,
      }),
    });

    const result = await fetchDetailBySpb("37", "AC&Alat kerja", true);

    expect(result).toHaveLength(2);
    expect(result.every((item) => item.sumber === "spb")).toBe(true);
    expect(result.every((item) => item.no_spb === "37")).toBe(true);
    expect(result.every((item) => item.judul_spb === "AC&Alat kerja")).toBe(
      true,
    );
    expect(result[result.length - 1].nama_barang).toBe("Kawat Las Perak");
  });

  it("SPB 37 pada data nyata hanya menampilkan seluruh barang SPB 37 sampai 'Kawat Las Perak' tanpa duplikat dari surat_jalan maupun SPB 38", async () => {
    const cards = groupMonitoringData({
      allSpbData: tabelSpb,
      poData: tabelPo,
      sjData: tabelSuratJalan,
      canViewRestricted: true,
      overrides: {},
    });

    const spb37Rows = tabelSpb.filter((r) => String(r.no_spb).trim() === "37");
    expect(spb37Rows.length).toBeGreaterThan(0);

    const cardSpb37 = cards.find(
      (c) => c.spbNo === "37" && c.spbTitle === "AC&Alat kerja",
    );
    expect(cardSpb37).toBeDefined();
    expect(cardSpb37!.itemsCount).toBe(spb37Rows.length);
    expect(cardSpb37!.itemNames).not.toContain("Tang Skun Manual");

    const spb37Ids = new Set(spb37Rows.map((r) => Number(r.id)));
    const poFor37 = tabelPo.filter((p) => spb37Ids.has(Number(p.id_spb)));

    mockSelect.mockReturnValueOnce({
      eq: vi.fn().mockResolvedValueOnce({
        data: spb37Rows,
        error: null,
      }),
    });
    mockSelect.mockReturnValueOnce({
      in: vi.fn().mockResolvedValueOnce({
        data: poFor37,
        error: null,
      }),
    });

    const detailItems = await fetchDetailBySpb("37", "AC&Alat kerja", true);

    expect(detailItems).toHaveLength(spb37Rows.length);
    expect(detailItems[0].nama_barang).toBe("Analizer");
    expect(detailItems[detailItems.length - 1].nama_barang).toBe(
      "Kawat Las Perak",
    );
    expect(detailItems.every((item) => item.sumber === "spb")).toBe(true);
    expect(detailItems.every((item) => item.no_spb === "37")).toBe(true);
    expect(
      detailItems.every((item) => item.judul_spb === "AC&Alat kerja"),
    ).toBe(true);
  });

  it("SPB 95 dengan 2 judul berbeda menghasilkan 2 card terpisah dan masing-masing detailnya berjalan normal tanpa error", async () => {
    const cards = groupMonitoringData({
      allSpbData: tabelSpb,
      poData: tabelPo,
      sjData: tabelSuratJalan,
      canViewRestricted: true,
      overrides: {},
    });

    const spb95Cards = cards.filter((c) => c.spbNo === "95");
    expect(spb95Cards).toHaveLength(2);

    const cardBesi = spb95Cards.find(
      (c) => c.spbTitle === "Besi Siku & UNP",
    );
    const cardPipa = spb95Cards.find(
      (c) => c.spbTitle === "Pipa Refrigent Single Split",
    );
    expect(cardBesi).toBeDefined();
    expect(cardPipa).toBeDefined();
    expect(cardBesi!.itemsCount).toBe(9);
    expect(cardPipa!.itemsCount).toBe(13);

    const spb95Rows = tabelSpb.filter((r) => String(r.no_spb).trim() === "95");
    expect(spb95Rows).toHaveLength(22);

    // 1. Buka detail SPB 95 - Besi Siku & UNP
    mockSelect.mockReturnValueOnce({
      eq: vi.fn().mockResolvedValueOnce({ data: spb95Rows, error: null }),
    });
    mockSelect.mockReturnValueOnce({
      in: vi.fn().mockResolvedValueOnce({ data: [], error: null }),
    });

    const detailBesi = await fetchDetailBySpb("95", "Besi Siku & UNP", true);
    expect(detailBesi).toHaveLength(9);
    expect(detailBesi.every((i) => i.judul_spb === "Besi Siku & UNP")).toBe(
      true,
    );

    // 2. Buka detail SPB 95 - Pipa Refrigent Single Split
    mockSelect.mockReturnValueOnce({
      eq: vi.fn().mockResolvedValueOnce({ data: spb95Rows, error: null }),
    });
    mockSelect.mockReturnValueOnce({
      in: vi.fn().mockResolvedValueOnce({ data: [], error: null }),
    });

    const detailPipa = await fetchDetailBySpb(
      "95",
      "Pipa Refrigent Single Split",
      true,
    );
    expect(detailPipa).toHaveLength(13);
    expect(
      detailPipa.every((i) => i.judul_spb === "Pipa Refrigent Single Split"),
    ).toBe(true);

    // 3. Buka detail SPB 95 tanpa parameter judul -> tampilkan seluruh 22 baris tanpa error
    mockSelect.mockReturnValueOnce({
      eq: vi.fn().mockResolvedValueOnce({ data: spb95Rows, error: null }),
    });
    mockSelect.mockReturnValueOnce({
      in: vi.fn().mockResolvedValueOnce({ data: [], error: null }),
    });

    const detailAll95 = await fetchDetailBySpb("95", null, true);
    expect(detailAll95).toHaveLength(22);
  });

  it("MonitoringSPBDetailPage berhasil menampilkan detail SPB 95 untuk masing-masing judul tanpa error", async () => {
    const spb95Rows = tabelSpb.filter((r) => String(r.no_spb).trim() === "95");

    mockSelect.mockReturnValueOnce({
      eq: vi.fn().mockResolvedValueOnce({ data: spb95Rows, error: null }),
    });
    mockSelect.mockReturnValueOnce({
      in: vi.fn().mockResolvedValueOnce({ data: [], error: null }),
    });

    render(React.createElement(MonitoringSPBDetailPage), {
      wrapper: createTestWrapper(
        "/monitoring-spb/detail?spb=95&judul=Besi+Siku+%26+UNP",
      ),
    });

    expect(
      await screen.findByText(/SPB: 95 - Besi Siku & UNP/i),
    ).toBeInTheDocument();
    expect(
      await screen.findByText(/Daftar Barang \(9\)/i),
    ).toBeInTheDocument();
    expect(screen.queryByTestId("http-error-view")).not.toBeInTheDocument();
  });

  it("filterSpbRowsByTitle mengembalikan array kosong jika judul yang diminta tidak ditemukan pada SPB tersebut", () => {
    const rows = [
      { id: 1, no_spb: "95", judul_spb: "Besi Siku & UNP" },
      { id: 2, no_spb: "95", judul_spb: "Pipa Refrigent Single Split" },
    ];
    expect(filterSpbRowsByTitle(rows, "Judul Tidak Ada")).toEqual([]);
  });

  it("MELEMPAR AppHttpError(409) jika ada data dari NOMOR SPB LAIN tetapi JUDULNYA SAMA", async () => {
    mockSelect.mockReturnValueOnce({
      eq: vi.fn().mockResolvedValueOnce({
        data: [
          {
            id: 517,
            no_spb: "37",
            judul_spb: "AC&Alat kerja",
            nama_barang_spb: "Kawat Las Perak",
          },
          {
            id: 518,
            no_spb: "38",
            judul_spb: "AC&Alat kerja",
            nama_barang_spb: "Tang Skun Manual",
          },
        ],
        error: null,
      }),
    });

    await expect(fetchDetailBySpb("37", "AC&Alat kerja")).rejects.toThrow(
      AppHttpError,
    );
  });

  it("validateStrictSpbRows menolak baris yang bukan berasal dari tabel spb (mis. sumber: 'sj')", () => {
    expect(() =>
      validateStrictSpbRows(
        [
          {
            id: 313,
            sumber: "sj",
            no_spb: "37",
            judul_spb: "AC&Alat kerja",
            nama_barang: "Analizer",
          },
        ],
        "37",
        "AC&Alat kerja",
      ),
    ).toThrow(/bukan dari tabel SPB/i);
  });

  it("MonitoringSPBDetailPage hanya menampilkan status HTTP (409) di UI saat konflik data dan mencatat detail ke console", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    mockSelect.mockReturnValueOnce({
      eq: vi.fn().mockResolvedValueOnce({
        data: [
          {
            id: 517,
            no_spb: "37",
            judul_spb: "AC&Alat kerja",
            nama_barang_spb: "Kawat Las Perak",
          },
          {
            id: 518,
            no_spb: "38",
            judul_spb: "AC&Alat kerja",
            nama_barang_spb: "Tang Skun Manual",
          },
        ],
        error: null,
      }),
    });

    render(React.createElement(MonitoringSPBDetailPage), {
      wrapper: createTestWrapper(
        "/monitoring-spb/detail?spb=37&judul=AC%26Alat+kerja",
      ),
    });

    const errorView = await screen.findByTestId("http-error-view");
    expect(errorView).toHaveAttribute("data-http-status", "409");
    expect(screen.getByText("HTTP 409")).toBeInTheDocument();
    expect(screen.getByText("Conflict")).toBeInTheDocument();
    // Detail teknis internal TIDAK boleh muncul di tampilan web
    expect(
      screen.queryByText(/nomor SPB lain/i),
    ).not.toBeInTheDocument();
    // Detail teknis dicatat di console/server
    expect(errorSpy).toHaveBeenCalled();

    errorSpy.mockRestore();
  });
});
