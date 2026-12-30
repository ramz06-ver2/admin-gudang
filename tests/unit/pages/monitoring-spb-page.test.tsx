import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { App as AntdApp, ConfigProvider } from "antd";
import type { ReactNode } from "react";

vi.mock("@/features/spb/spb-monitoring/useMonitoringSPB", () => ({
  useMonitoringSPB: vi.fn(),
  updateDocumentTitle: vi.fn().mockResolvedValue(undefined),
}));

import { useMonitoringSPB, updateDocumentTitle } from "@/features/spb/spb-monitoring/useMonitoringSPB";
import MonitoringSPBPage from "@/features/spb/spb-monitoring/pages/MonitoringSPBPage";

const mockUseMonitoringSPB = vi.mocked(useMonitoringSPB);
const mockUpdateDocumentTitle = vi.mocked(updateDocumentTitle);

function Wrapper({ children }: { children: ReactNode }) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <ConfigProvider>
      <AntdApp>
        <QueryClientProvider client={qc}>
          <MemoryRouter>{children}</MemoryRouter>
        </QueryClientProvider>
      </AntdApp>
    </ConfigProvider>
  );
}

const mockData = [
  {
    id: "SPB_1",
    spbNo: "SPB-01",
    spbTitle: "Proyek A",
    poNo: null,
    poTitle: null,
    suratJalanNo: null,
    date: "2026-10-20",
    itemsCount: 5,
    sortNumber: 1,
    status: "Belum PO",
    itemNames: ["Semen", "Pasir"],
  },
  {
    id: "SPB_1A",
    spbNo: "1A",
    spbTitle: "Material Office & Gudang Proyek",
    poNo: null,
    poTitle: null,
    suratJalanNo: null,
    date: "2026-08-01",
    itemsCount: 18,
    sortNumber: 1,
    status: "Datang",
    itemNames: ["Printer"],
  },
  {
    id: "SPB_29",
    spbNo: "29",
    spbTitle: "Drain AC Wellnes & Vanna",
    poNo: null,
    poTitle: null,
    suratJalanNo: null,
    date: "2026-10-12",
    itemsCount: 3,
    sortNumber: 29,
    status: "Selesai",
    itemNames: ["Pipa Drain"],
  },
  {
    id: "PO_2",
    spbNo: null,
    spbTitle: null,
    poNo: "PO-02",
    poTitle: "Besi Utama",
    suratJalanNo: null,
    date: "2026-10-21",
    itemsCount: 3,
    sortNumber: 2,
    status: "Sudah PO",
    itemNames: ["Besi"],
  },
  {
    id: "SJ_3",
    spbNo: null,
    spbTitle: null,
    poNo: null,
    poTitle: null,
    suratJalanNo: 3 as any,
    date: "2026-10-22",
    itemsCount: 1,
    sortNumber: 3,
    status: "Selesai",
    itemNames: ["Cat"],
  },
];

describe("MonitoringSPBPage - Fitur Pencarian, Filter, Sorting, dan Edit Judul", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUseMonitoringSPB.mockReturnValue({
      data: mockData as any,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });
  });

  it("tidak boleh crash saat mencari suratJalanNo yang bertipe Number", () => {
    render(<MonitoringSPBPage />, { wrapper: Wrapper });
    const searchInput = screen.getByPlaceholderText(/Cari No SPB/i);
    fireEvent.change(searchInput, { target: { value: "3" } });

    expect(screen.getByText("No. Surat Jalan")).toBeInTheDocument();
  });

  it("bisa mencari berdasarkan Nama Barang", () => {
    render(<MonitoringSPBPage />, { wrapper: Wrapper });

    const modeSelect = document.querySelector(
      '.ant-select[aria-label="Mode Pencarian"] .ant-select-selector',
    )!;
    fireEvent.mouseDown(modeSelect);
    fireEvent.click(screen.getByText("Nama Barang"));

    const searchInput = screen.getByPlaceholderText(/Cari Nama Barang/i);
    fireEvent.change(searchInput, { target: { value: "Semen" } });

    const mainGrid = document.querySelector(".ant-row") as HTMLElement;

    expect(within(mainGrid).getByText("SPB-01")).toBeInTheDocument();
    expect(within(mainGrid).queryByText("PO-02")).not.toBeInTheDocument();
  });

  it("bisa memfilter status 'Sudah di PO'", () => {
    render(<MonitoringSPBPage />, { wrapper: Wrapper });

    const segmentedFilter = document.querySelector(".ant-segmented") as HTMLElement;
    const filterOption = within(segmentedFilter).getByText("Sudah di PO");
    fireEvent.click(filterOption);

    const mainGrid = document.querySelector(".ant-row") as HTMLElement;

    expect(within(mainGrid).getByText("PO-02")).toBeInTheDocument();
    expect(within(mainGrid).queryByText("SPB-01")).not.toBeInTheDocument();
  });

  it("PERBAIKAN BUG: filter 'Belum di PO' TIDAK menampilkan card berstatus 'Datang' atau 'Selesai'", () => {
    render(<MonitoringSPBPage />, { wrapper: Wrapper });

    const segmentedFilter = document.querySelector(".ant-segmented") as HTMLElement;
    const filterOption = within(segmentedFilter).getByText("Belum di PO");
    fireEvent.click(filterOption);

    const mainGrid = document.querySelector(".ant-row") as HTMLElement;

    expect(within(mainGrid).getByText("SPB-01")).toBeInTheDocument();
    expect(within(mainGrid).queryByText("1A")).not.toBeInTheDocument();
    expect(within(mainGrid).queryByText("29")).not.toBeInTheDocument();
    expect(within(mainGrid).queryByText("Datang")).not.toBeInTheDocument();
    expect(within(mainGrid).queryByText("Selesai")).not.toBeInTheDocument();
  });

  it("bisa mengurutkan berdasarkan 'Paling Baru'", () => {
    render(<MonitoringSPBPage />, { wrapper: Wrapper });

    const sortSelect = document.querySelector(
      '.ant-select[aria-label="Urutan Data"] .ant-select-selector',
    )!;
    fireEvent.mouseDown(sortSelect);
    fireEvent.click(screen.getByText("Urut: Paling Baru"));

    const bigCards = document.querySelectorAll(".ant-col .ant-card");
    expect(bigCards[0]).toHaveTextContent("No. Surat Jalan");
    expect(bigCards[0]).toHaveTextContent("3");
  });

  it("menampilkan ikon pensil kecil pada card SPB dan PO serta dapat mengedit judulnya", async () => {
    localStorage.setItem(
      "mock-auth-user",
      JSON.stringify({ id: "admin-1", email: "admin@perusahaan.com", name: "Admin", role: "admin" }),
    );
    render(<MonitoringSPBPage />, { wrapper: Wrapper });

    const editSpbBtn = screen.getByTestId("edit-spb-title-SPB-01");
    const editPoBtn = screen.getByTestId("edit-po-title-PO-02");
    expect(editSpbBtn).toBeInTheDocument();
    expect(editPoBtn).toBeInTheDocument();

    fireEvent.click(editSpbBtn);

    const input = await screen.findByLabelText("Input Judul Dokumen");
    expect(input).toHaveValue("Proyek A");

    fireEvent.change(input, { target: { value: "Proyek Renovasi Villa" } });
    fireEvent.click(screen.getByRole("button", { name: /simpan/i }));

    await waitFor(() => {
      // 🔧 PERBAIKAN: Tambahkan argumen ke-4 ("Proyek A") sesuai dengan kode terbaru
      expect(mockUpdateDocumentTitle).toHaveBeenCalledWith(
        "spb",
        "SPB-01",
        "Proyek Renovasi Villa",
        "Proyek A",
      );
      expect(screen.getByText(/- Proyek Renovasi Villa/)).toBeInTheDocument();
    });
  });

  it("menampilkan 2 card terpisah untuk nomor SPB yang sama dengan judul berbeda (SPB 95)", () => {
    mockUseMonitoringSPB.mockReturnValue({
      data: [
        {
          id: "SPB_95::Besi Siku & UNP",
          spbNo: "95",
          spbTitle: "Besi Siku & UNP",
          poNo: null,
          poTitle: null,
          suratJalanNo: null,
          date: "2026-11-07",
          itemsCount: 9,
          sortNumber: 95,
          status: "Belum PO",
          itemNames: ["Besi UNP", "Siku Besi"],
        },
        {
          id: "SPB_95::Pipa Refrigent Single Split",
          spbNo: "95",
          spbTitle: "Pipa Refrigent Single Split",
          poNo: null,
          poTitle: null,
          suratJalanNo: null,
          date: "2026-12-02",
          itemsCount: 13,
          sortNumber: 95,
          status: "Belum PO",
          itemNames: ["Pipa refrigent dia. 19.1mm"],
        },
      ] as any,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });

    render(<MonitoringSPBPage />, { wrapper: Wrapper });

    const mainGrid = document.querySelector(".ant-row") as HTMLElement;
    expect(within(mainGrid).getAllByText("95")).toHaveLength(2);
    expect(within(mainGrid).getByText(/- Besi Siku & UNP/)).toBeInTheDocument();
    expect(
      within(mainGrid).getByText(/- Pipa Refrigent Single Split/),
    ).toBeInTheDocument();
  });

  it("menampilkan HttpErrorView (hanya status HTTP) saat gagal memuat data tanpa membocorkan detail error", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockUseMonitoringSPB.mockReturnValue({
      data: [],
      isLoading: false,
      error: new TypeError("Failed to fetch from internal-db-host:5432"),
      refetch: vi.fn(),
    });

    render(<MonitoringSPBPage />, { wrapper: Wrapper });

    const errorView = screen.getByTestId("http-error-view");
    expect(errorView).toHaveAttribute("data-http-status", "503");
    expect(screen.getByText("HTTP 503")).toBeInTheDocument();
    expect(
      screen.queryByText(/internal-db-host:5432/i),
    ).not.toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalled();

    errorSpy.mockRestore();
  });

  it("pencarian pintar mode Nama Barang mencocokkan nama + ukuran + merk (mis. 'pipa bs 6...' & 'pipa conduit andaru')", async () => {
    mockUseMonitoringSPB.mockReturnValue({
      data: [
        {
          id: "SPB_76::Hydrant",
          spbNo: "76",
          spbTitle: "Material Hydrant",
          poNo: "97",
          poTitle: "Material Hydrant",
          suratJalanNo: null,
          date: "2026-11-15",
          itemsCount: 2,
          sortNumber: 76,
          status: "Sudah PO",
          itemNames: ["Pipa BS SCH 40"],
          itemDetails: [
            { name: "Pipa BS SCH 40", size: '6"', merk: "Spindo", specification: "Black Steel" },
          ],
        },
        {
          id: "SPB_88::Elektrikal",
          spbNo: "88",
          spbTitle: "Material Elektrikal",
          poNo: "110",
          poTitle: "Material Elektrikal",
          suratJalanNo: null,
          date: "2026-11-20",
          itemsCount: 1,
          sortNumber: 88,
          status: "Datang",
          itemNames: ["Pipa Conduit"],
          itemDetails: [
            { name: "Pipa Conduit", size: "20mm", merk: "Andaru", specification: "PVC Conduit" },
          ],
        },
      ] as any,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });

    render(<MonitoringSPBPage />, { wrapper: Wrapper });

    const modeSelect = document.querySelector(
      '.ant-select[aria-label="Mode Pencarian"] .ant-select-selector',
    )!;
    fireEvent.mouseDown(modeSelect);
    fireEvent.click(screen.getByText("Nama Barang"));

    const searchInput = screen.getByPlaceholderText(/Cari Nama Barang/i);

    fireEvent.change(searchInput, { target: { value: "pipa bs 6..." } });
    const mainGrid = document.querySelector(".ant-row") as HTMLElement;
    await waitFor(() => {
      expect(within(mainGrid).getByText("76")).toBeInTheDocument();
      expect(within(mainGrid).queryByText("88")).not.toBeInTheDocument();
    });

    fireEvent.change(searchInput, { target: { value: "pipa conduit andaru" } });
    await waitFor(() => {
      expect(within(mainGrid).getByText("88")).toBeInTheDocument();
      expect(within(mainGrid).queryByText("76")).not.toBeInTheDocument();
    });
  });
});