import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { App as AntdApp, ConfigProvider } from "antd";
import type { ReactNode } from "react";

// Mock Supabase per tabel
const mockSpbSingle = vi.fn();
const mockPoSingle = vi.fn();
const mockSjSingle = vi.fn();
const mockSjList = vi.fn();

vi.mock("@/shared/lib/supabaseClient", () => ({
  supabaseClient: {
    from: vi.fn((table: string) => ({
      select: vi.fn(() => ({
        eq: vi.fn((col: string) => {
          if (table === "surat_jalan") {
            if (col === "id") {
              return { single: mockSjSingle };
            }
            return mockSjList();
          }
          if (table === "po") {
            return { single: mockPoSingle };
          }
          return { single: mockSpbSingle };
        }),
      })),
    })),
  },
}));

import { MonitoringSPBItemDetailPage } from "@/features/spb/spb-monitoring/pages/MonitoringSPBItemDetailPage";

function Wrapper({ children, route }: { children: ReactNode; route: string }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <ConfigProvider>
      <AntdApp>
        <QueryClientProvider client={qc}>
          <MemoryRouter initialEntries={[route]}>
            <Routes>
              <Route path="/monitoring-spb/item/:id" element={children} />
            </Routes>
          </MemoryRouter>
        </QueryClientProvider>
      </AntdApp>
    </ConfigProvider>
  );
}

describe("MonitoringSPBItemDetailPage - Render Rincian (21 Baris + No Surat Jalan & File Biru)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSjSingle.mockResolvedValue({ data: null, error: null });
    mockSjList.mockResolvedValue({ data: [], error: null });
  });

  it("harus menampilkan 21 baris rincian termasuk No Surat Jalan & ikon file biru saat membuka item dari SPB (type=spb)", async () => {
    mockSpbSingle.mockResolvedValueOnce({
      data: {
        id: 911,
        no_spb: "76",
        tgl_spb: "2026-10-23",
        nama_barang_spb: "Gate valve",
        ukuran: "Ø100(4\")",
        qty_permintaan: 2,
        satuan: "bh",
        merk: "Strike Fire",
        spesifikasi_teknis: "PN16",
        lokasi_pemasangan: "Site Plant",
        rencana_pemasangan: "Instalasi Pemadam",
        id_surat_jalan: 555,
        source_file: "https://drive.google.com/file/d/spb76/view",
        po: {
          id: 864,
          no_po: "98",
          tanggal_po: "2026-10-25",
          nama_supplier: "CV. Samudra Raya",
          source_file: "https://drive.google.com/file/d/po98/view",
        },
        material_datang_tgl: "2026-10-28",
        material_datang_qty: 2,
        material_datang_satuan: "bh",
        keterangan: "Sesuai pesanan",
      },
      error: null,
    });

    mockSjSingle.mockResolvedValueOnce({
      data: {
        id: 555,
        no_surat_jalan: 5,
        source_file: "https://drive.google.com/file/d/sj5/view",
      },
      error: null,
    });

    const { container } = render(<MonitoringSPBItemDetailPage />, {
      wrapper: ({ children }) => (
        <Wrapper route="/monitoring-spb/item/911?type=spb">{children}</Wrapper>
      ),
    });

    await waitFor(() => {
      expect(screen.getAllByText("Gate valve").length).toBeGreaterThan(0);
      expect(screen.getAllByText("98").length).toBeGreaterThan(0);
      expect(screen.getAllByText("CV. Samudra Raya").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Datang Sesuai").length).toBeGreaterThan(0);
    });

    // Pastikan tepat 21 baris rincian informasi ditampilkan
    const bodyRows = container.querySelectorAll(".ant-table-tbody tr.ant-table-row");
    expect(bodyRows).toHaveLength(21);

    // Pastikan No Surat Jalan tampil beserta ikon file biru di tabel & hero header
    const sjRow = screen.getByText("No Surat Jalan").closest("tr");
    expect(sjRow).toHaveTextContent("5");
    expect(screen.getByTestId("item-source-file-sj")).toHaveAttribute(
      "href",
      "https://drive.google.com/file/d/sj5/view",
    );
    expect(screen.getByTestId("hero-source-file-sj")).toHaveAttribute(
      "href",
      "https://drive.google.com/file/d/sj5/view",
    );
    expect(screen.getByTestId("item-source-file-spb")).toHaveAttribute(
      "href",
      "https://drive.google.com/file/d/spb76/view",
    );
    expect(screen.getByTestId("item-source-file-po")).toHaveAttribute(
      "href",
      "https://drive.google.com/file/d/po98/view",
    );

    const expectedLabels = [
      "No SPB",
      "Tanggal SPB",
      "Nama Barang",
      "Ukuran",
      "Jumlah Permintaan",
      "Satuan",
      "No PO",
      "Tanggal PO",
      "No Surat Jalan",
      "Supplier",
      "Merk",
      "Spesifikasi Teknis",
      "Lokasi Pemasangan",
      "Rencana Pemasangan",
      "Tanggal Datang",
      "Qty Datang",
      "Satuan (Datang)",
      "Lama Proses",
      "Kurang/Lebih",
      "Keterangan",
      "Status",
    ];
    const tableBody = container.querySelector(".ant-table-tbody") as HTMLElement;
    for (const label of expectedLabels) {
      expect(within(tableBody).getByText(label)).toBeInTheDocument();
    }
  });

  it("harus menampilkan data dengan benar saat membuka item dari PO tanpa SPB (type=po)", async () => {
    mockPoSingle.mockResolvedValueOnce({
      data: {
        id: 152,
        no_po: "10 REV",
        tanggal_po: "2026-07-21",
        nama_barang_po: "Stang las karbit",
        material_datang_qty: 5,
        material_datang_satuan: "bh",
        material_datang_tgl: "2026-08-01",
        nama_supplier: "PT ABC",
      },
      error: null,
    });

    const { container } = render(<MonitoringSPBItemDetailPage />, {
      wrapper: ({ children }) => (
        <Wrapper route="/monitoring-spb/item/152?type=po">{children}</Wrapper>
      ),
    });

    await waitFor(() => {
      expect(screen.getAllByText("Stang las karbit").length).toBeGreaterThan(0);
      expect(screen.getAllByText("10 REV").length).toBeGreaterThan(0);
      const spbRow = screen.getByText("No SPB").closest("tr");
      expect(spbRow).toHaveTextContent("-");
    });

    const bodyRows = container.querySelectorAll(".ant-table-tbody tr.ant-table-row");
    expect(bodyRows).toHaveLength(21);
  });

  it("harus menampilkan data dengan benar saat membuka item Surat Jalan (type=sj)", async () => {
    mockSjSingle.mockResolvedValueOnce({
      data: {
        id: 4,
        no_surat_jalan: "4",
        nama_barang: "Lampu LED 15 Watt",
        material_datang_qty: 10,
        material_datang_tgl: "2026-10-20",
        source_file: "https://drive.google.com/file/d/sj4/view",
        spb: null,
        po: null,
      },
      error: null,
    });

    const { container } = render(<MonitoringSPBItemDetailPage />, {
      wrapper: ({ children }) => (
        <Wrapper route="/monitoring-spb/item/4?type=sj">{children}</Wrapper>
      ),
    });

    await waitFor(() => {
      expect(screen.getAllByText("Lampu LED 15 Watt").length).toBeGreaterThan(0);
      expect(screen.getAllByText("Datang").length).toBeGreaterThan(0);
      const sjRow = screen.getByText("No Surat Jalan").closest("tr");
      expect(sjRow).toHaveTextContent("4");
      expect(screen.getByTestId("item-source-file-sj")).toHaveAttribute(
        "href",
        "https://drive.google.com/file/d/sj4/view",
      );
      expect(screen.getByText("No SPB").closest("tr")).toHaveTextContent("-");
      expect(screen.getByText("No PO").closest("tr")).toHaveTextContent("-");
    });

    const bodyRows = container.querySelectorAll(".ant-table-tbody tr.ant-table-row");
    expect(bodyRows).toHaveLength(21);
  });
});
