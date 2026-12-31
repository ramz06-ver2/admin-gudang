import { describe, it, expect, vi, beforeEach } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { Route, Routes } from "react-router-dom";
import { Grid } from "antd";

vi.mock("@/shared/lib/supabaseClient", async () => {
  const m = await import("../../utils/fakeSupabase");
  return { supabaseClient: m.fakeSupabaseClient };
});

import { fakeDb } from "../../utils/fakeSupabase";
import { renderWithProviders } from "../../utils/render";
import { setStoredUser } from "@/app/providers/authProvider";
import {
  classifySpbDocumentItems,
  computeBqCoverageSnapshot,
} from "@/features/spb/analytics-spb/utils/spbBqMatcher";
import {
  getBqCoverageSnapshot,
  invalidateBqCoverageCache,
} from "@/features/spb/analytics-spb/cache/bqCoverageCache";
import { AreaAnalyticsMenuButton } from "@/features/spb/analytics-spb/components/AreaAnalyticsMenuButton";
import SpbAreaBqAnalyticsPage from "@/features/spb/analytics-spb/pages/SpbAreaBqAnalyticsPage";
import SpbAreaBqSpbDetailPage from "@/features/spb/analytics-spb/pages/SpbAreaBqSpbDetailPage";

describe("SPB <-> BQ Coverage, 2-Tier Metadata Cache, Tombol Area, & Halaman Detail", () => {
  beforeEach(() => {
    fakeDb.reset();
    localStorage.clear();
    setStoredUser(null);
    invalidateBqCoverageCache();
  });

  it("computeBqCoverageSnapshot mencocokkan zona, pekerjaan, dan diameter inci <-> mm dengan akurat", () => {
    const snapshot = computeBqCoverageSnapshot({
      scope: "restricted",
      bqRows: [
        {
          id: 1,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN PEMADAM KEBAKARAN",
          jenis_pekerjaan: "PEMIPAAN",
          nama_pekerjaan: "Pipa Header BSP sch 40 diameter 150 mm",
          satuan: "btg",
          qty: 10,
        },
        {
          id: 2,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN PEMADAM KEBAKARAN",
          jenis_pekerjaan: "PERALATAN UTAMA",
          nama_pekerjaan: "Jockey Pump vertical multi stage 10 gpm",
          satuan: "set",
          qty: 1,
        },
        {
          id: 3,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
          jenis_pekerjaan: "KABEL",
          nama_pekerjaan: "Kabel NYA 1x1.5mm2 warna hitam",
          satuan: "roll",
          qty: 10,
        },
      ],
      spbRows: [
        {
          id: 101,
          no_spb: "74",
          judul_spb: "Material Pemadam Kebakaran",
          lokasi_pemasangan: "Tamra",
          nama_barang_spb: "Pipa BS SCH 40",
          ukuran: '6"',
          qty_permintaan: 10,
          material_datang_qty: 10,
          id_po: 801,
          material_datang_tgl: "2026-12-01",
        },
        {
          id: 102,
          no_spb: "54",
          judul_spb: "Instalasi kabel elektrikal",
          lokasi_pemasangan: "All Unit",
          nama_barang_spb: "Kabel NYA",
          ukuran: "1x1.5mm2",
          id_po: 913,
        },
        {
          id: 103,
          no_spb: "2",
          judul_spb: "Material Office & Gudang Proyek",
          nama_barang_spb: "Printer",
          ukuran: null,
        },
      ],
    });

    expect(snapshot.totalBqItems).toBe(3);
    expect(snapshot.totalSpbItems).toBe(2); // Material Office diabaikan
    expect(snapshot.totalSpbCovered).toBe(2);
    expect(snapshot.aiAccuracyPercent).toBeGreaterThan(70);
    expect(snapshot.aiAccuracyPercent).toBeLessThanOrEqual(99);

    const tamra = snapshot.zones.find((z) => z.zoneKey === "tamra")!;
    expect(tamra.coveragePercent).toBe(66.7);

    const pk = tamra.sections.find(
      (s) => s.sectionName === "PEKERJAAN PEMADAM KEBAKARAN",
    )!;
    expect(pk.spbCoveredItems).toBe(1);
    expect(pk.totalBqItems).toBe(2);
    expect(pk.coveragePercent).toBe(50);
    expect(pk.poCoveredItems).toBe(1);
    expect(pk.arrivedItems).toBe(1);
    expect(pk.items[0].matchedStatus).toBe("Datang Sesuai");
    expect(pk.items[1].matchedStatus).toBe("Belum SPB");

    const el = tamra.sections.find(
      (s) => s.sectionName === "PEKERJAAN ELEKTRIKAL",
    )!;
    expect(el.spbCoveredItems).toBe(1);
    expect(el.coveragePercent).toBe(100);
    expect(el.items[0].matchedSharedArea).toBe(true);
    expect(el.items[0].matchedStatus).toBe("Material PO");
    expect(el.spbGroups).toHaveLength(1);
    expect(el.spbGroups[0].noSpb).toBe("54");
    expect(el.spbGroups[0].materialPoCount).toBe(1);
  });

  it("classifySpbDocumentItems memisahkan item ke 3 kategori: Ada di BQ (Area Ini), Ada di BQ (Area/Pekerjaan Lain), dan Tidak Ada di BQ", () => {
    const breakdown = classifySpbDocumentItems({
      zoneKey: "tamra",
      sectionName: "PEKERJAAN ELEKTRIKAL",
      bqRows: [
        {
          id: 1,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
          nama_pekerjaan: "Kabel NYA 1x1.5mm2",
        },
        {
          id: 2,
          bangunan: "vanna",
          bagian_pekerjaan: "PEKERJAAN MVAC",
          nama_pekerjaan: "Pipa Refrigent Tembaga 9.5mm",
        },
      ],
      spbRows: [
        {
          id: 10,
          no_spb: "1A",
          judul_spb: "Campuran Elektrikal & MVAC",
          lokasi_pemasangan: "Tamra",
          nama_barang_spb: "Kabel NYA",
          ukuran: "1x1.5mm2",
          id_po: 501,
        },
        {
          id: 11,
          no_spb: "1A",
          judul_spb: "Campuran Elektrikal & MVAC",
          lokasi_pemasangan: "Vanna",
          nama_barang_spb: "Pipa Refrigent Tembaga",
          ukuran: "9.5mm",
          material_datang_tgl: "2026-12-03",
        },
        {
          id: 12,
          no_spb: "1A",
          judul_spb: "Campuran Elektrikal & MVAC",
          nama_barang_spb: "Helm Safety Proyek",
          ukuran: "All Size",
        },
      ],
    });

    expect(breakdown.totalItems).toBe(3);
    expect(breakdown.inCurrentBq.map((i) => i.namaBarang)).toEqual(["Kabel NYA"]);
    expect(breakdown.inCurrentBq[0].detailStatus).toBe("Material PO");

    expect(breakdown.inOtherBq.map((i) => i.namaBarang)).toEqual([
      "Pipa Refrigent Tembaga",
    ]);
    expect(breakdown.inOtherBq[0].detailStatus).toBe("Material On Site");
    expect(breakdown.inOtherBq[0].otherBqMatches[0].zoneName).toBe("Vanna");

    expect(breakdown.notInBq.map((i) => i.namaBarang)).toEqual([
      "Helm Safety Proyek",
    ]);
  });

  it("computeBqCoverageSnapshot mengurutkan item berdasarkan nomor SPB secara natural dan membedakan Datang Sesuai / Lebih / Kurang", () => {
    const snapshot = computeBqCoverageSnapshot({
      scope: "restricted",
      bqRows: [
        {
          id: 1,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
          nama_pekerjaan: "Kabel NYA 1x1.5mm2",
        },
        {
          id: 2,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
          nama_pekerjaan: "Pipa Conduit 20mm",
        },
        {
          id: 3,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
          nama_pekerjaan: "Kabel NYM 3x2.5mm2",
        },
        {
          id: 4,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
          nama_pekerjaan: "Panel PUTR Utama 2000A",
        },
      ],
      spbRows: [
        {
          id: 201,
          no_spb: "54",
          judul_spb: "Instalasi kabel elektrikal",
          lokasi_pemasangan: "Tamra",
          nama_barang_spb: "Kabel NYA",
          ukuran: "1x1.5mm2",
          qty_permintaan: 10,
          material_datang_qty: 12,
          material_datang_tgl: "2026-12-03",
        },
        {
          id: 202,
          no_spb: "10",
          judul_spb: "Instalasi conduit elektrikal",
          lokasi_pemasangan: "Tamra",
          nama_barang_spb: "Pipa Conduit",
          ukuran: "20mm",
          qty_permintaan: 50,
          material_datang_qty: 30,
          material_datang_tgl: "2026-10-24",
        },
        {
          id: 203,
          no_spb: "2",
          judul_spb: "Instalasi kabel elektrikal",
          lokasi_pemasangan: "Tamra",
          nama_barang_spb: "Kabel NYM",
          ukuran: "3x2.5mm2",
          qty_permintaan: 20,
          material_datang_qty: 20,
          material_datang_tgl: "2026-09-05",
        },
      ],
    });

    const el = snapshot.zones[0].sections[0];
    // Harus terurut berdasarkan nomor SPB ascending: SPB 2 -> SPB 10 -> SPB 54 -> Belum SPB
    expect(el.items.map((it) => it.matchedSpbNo)).toEqual(["2", "10", "54", null]);
    expect(el.items.map((it) => it.matchedStatus)).toEqual([
      "Datang Sesuai",
      "Datang Kurang",
      "Datang Lebih",
      "Belum SPB",
    ]);
  });

  it("tetap mencocokkan Kabel UTP / ITC pada SPB campuran ('Alat kerja, UTP & ITC') ke PEKERJAAN ICT sambil membuang item alat kerjanya", () => {
    const snapshot = computeBqCoverageSnapshot({
      scope: "restricted",
      bqRows: [
        {
          id: 10,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN ICT",
          jenis_pekerjaan: "KABEL INSTALASI",
          nama_pekerjaan: "UTP Cat 6 + conduit untuk instalasi camera",
          satuan: "titik",
          qty: 5,
        },
        {
          id: 11,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN ICT",
          jenis_pekerjaan: "KABEL INSTALASI",
          nama_pekerjaan: "UTP Cat 6 + conduit untuk instalasi data dan access point",
          satuan: "titik",
          qty: 9,
        },
        {
          id: 12,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN ICT",
          jenis_pekerjaan: "PERALATAN UTAMA",
          nama_pekerjaan: "Peralatan utama IPTV c/w rak dan accessories lain nya",
          satuan: "set",
          qty: 1,
        },
      ],
      spbRows: [
        {
          id: 464,
          no_spb: "32",
          judul_spb: "Alat kerja, UTP & ITC",
          nama_barang_spb: "Cramping tool",
          ukuran: "Cat 6",
          merk: "Belden",
          material_datang_tgl: "2026-10-24",
        },
        {
          id: 481,
          no_spb: "34",
          judul_spb: "Alat kerja, UTP & ITC",
          lokasi_pemasangan: "all unit",
          nama_barang_spb: "Kabel ITC",
          ukuran: "Cat 6",
          merk: "Supreme",
          material_datang_tgl: "2026-10-24",
        },
        {
          id: 482,
          no_spb: "34",
          judul_spb: "Alat kerja, UTP & ITC",
          nama_barang_spb: "Kabel UTP",
          ukuran: null,
          merk: "Ls",
          spesifikasi_teknis: "@305m",
          material_datang_tgl: "2026-10-24",
        },
      ],
    });

    // Cramping tool (alat kerja) diabaikan, Kabel ITC & Kabel UTP tetap dihitung
    expect(snapshot.totalSpbItems).toBe(2);

    const tamra = snapshot.zones.find((z) => z.zoneKey === "tamra")!;
    const ict = tamra.sections.find((s) => s.sectionName === "PEKERJAAN ICT")!;
    expect(ict.spbCoveredItems).toBe(2);
    expect(ict.arrivedItems).toBe(2);
    expect(ict.coveragePercent).toBe(66.7);
    expect(ict.items[0].matchedSpbNo).toBe("34");
  });

  it("bqCoverageCache memakai L1 memory cache pada panggilan berulang dan segar kembali setelah invalidate", async () => {
    fakeDb.tables.progress_pekerjaan = [
      {
        id: 1,
        bangunan: "tamra",
        bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
        nama_pekerjaan: "Kabel NYA 1x1.5mm2",
      },
    ];
    fakeDb.tables.spb = [
      {
        id: 1,
        no_spb: "54",
        judul_spb: "Instalasi kabel elektrikal",
        nama_barang_spb: "Kabel NYA",
        ukuran: "1x1.5mm2",
        status: "sudah di proses",
      },
    ];

    const first = await getBqCoverageSnapshot({ canViewRestricted: true });
    expect(first.source).toBe("network");
    const queriesAfterFirst = fakeDb.queriesTo("progress_pekerjaan");

    const second = await getBqCoverageSnapshot({ canViewRestricted: true });
    expect(second.source).toBe("memory");
    expect(fakeDb.queriesTo("progress_pekerjaan")).toBe(queriesAfterFirst);

    invalidateBqCoverageCache();
    const third = await getBqCoverageSnapshot({ canViewRestricted: true });
    expect(third.source).toBe("network");
    expect(fakeDb.queriesTo("progress_pekerjaan")).toBe(queriesAfterFirst + 1);
  });

  it("AreaAnalyticsMenuButton bisa diklik, beranimasi saat masuk/keluar, tertutup saat klik di luar kotak, DAN bisa digeser (drag)", async () => {
    renderWithProviders(
      <div>
        <div data-testid="outside-area">Area Luar</div>
        <AreaAnalyticsMenuButton
          zones={[
            {
              zoneKey: "tamra",
              zoneName: "Tamra",
              totalBqItems: 10,
              spbCoveredItems: 5,
              poCoveredItems: 3,
              arrivedItems: 1,
              coveragePercent: 50,
              sections: [],
            },
          ]}
        />
      </div>,
    );

    expect(screen.queryByTestId("area-analytics-menu")).not.toBeInTheDocument();

    const toggleBtn = screen.getByTestId("area-analytics-toggle-button");
    const wrapper = screen.getByTestId("area-analytics-floating-wrapper");

    // 1. Klik singkat (pointerDown + pointerUp di titik sama) membuka menu
    fireEvent.pointerDown(toggleBtn, { pointerId: 1, clientX: 900, clientY: 500, button: 0 });
    fireEvent.pointerUp(toggleBtn, { pointerId: 1, clientX: 900, clientY: 500, button: 0 });

    expect(screen.getByTestId("area-analytics-menu")).toHaveAttribute("data-state", "open");
    expect(screen.getByTestId("area-menu-item-tamra")).toHaveTextContent("Tamra");
    expect(screen.getByTestId("area-menu-item-tamra")).toHaveTextContent("50.0%");
    expect(screen.getByTestId("area-menu-item-vanna")).toBeInTheDocument();
    expect(screen.getByTestId("area-menu-item-royal villa")).toBeInTheDocument();
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true");

    // 2. Klik di luar kotak memicu animasi keluar lalu menutup menu
    fireEvent.mouseDown(screen.getByTestId("outside-area"));
    expect(screen.getByTestId("area-analytics-menu")).toHaveAttribute("data-state", "closing");
    await waitFor(
      () => {
        expect(screen.queryByTestId("area-analytics-menu")).not.toBeInTheDocument();
      },
      { timeout: 1000 },
    );

    // 3. Buka lagi lalu klik tombol silang -> animasi keluar -> tertutup
    fireEvent.pointerDown(toggleBtn, { pointerId: 2, clientX: 900, clientY: 500, button: 0 });
    fireEvent.pointerUp(toggleBtn, { pointerId: 2, clientX: 900, clientY: 500, button: 0 });
    expect(screen.getByTestId("area-analytics-menu")).toHaveAttribute("data-state", "open");

    fireEvent.pointerDown(toggleBtn, { pointerId: 3, clientX: 900, clientY: 500, button: 0 });
    fireEvent.pointerUp(toggleBtn, { pointerId: 3, clientX: 900, clientY: 500, button: 0 });
    expect(screen.getByTestId("area-analytics-menu")).toHaveAttribute("data-state", "closing");
    await waitFor(
      () => {
        expect(screen.queryByTestId("area-analytics-menu")).not.toBeInTheDocument();
      },
      { timeout: 1000 },
    );

    // 4. Geser (drag > 6px) memindahkan posisi tombol tanpa membuka menu
    const beforeLeft = wrapper.style.left;
    const pointerDownEvt = new MouseEvent("pointerdown", {
      bubbles: true,
      clientX: 900,
      clientY: 500,
      button: 0,
    });
    const pointerMoveEvt = new MouseEvent("pointermove", {
      bubbles: true,
      clientX: 700,
      clientY: 380,
      button: 0,
    });
    const pointerUpEvt = new MouseEvent("pointerup", {
      bubbles: true,
      clientX: 700,
      clientY: 380,
      button: 0,
    });
    Object.assign(pointerDownEvt, { pointerId: 4, pointerType: "mouse" });
    Object.assign(pointerMoveEvt, { pointerId: 4, pointerType: "mouse" });
    Object.assign(pointerUpEvt, { pointerId: 4, pointerType: "mouse" });

    fireEvent(toggleBtn, pointerDownEvt);
    fireEvent(toggleBtn, pointerMoveEvt);
    fireEvent(toggleBtn, pointerUpEvt);

    expect(wrapper.style.left).not.toBe(beforeLeft);
    expect(screen.queryByTestId("area-analytics-menu")).not.toBeInTheDocument();
    expect(localStorage.getItem("spb-area-menu-position-v1")).toBeTruthy();
  });

  it("SpbAreaBqAnalyticsPage mengembalikan HTTP 403 saat zona valid tetapi data BQ 0 baris (RLS), dan HTTP 404 untuk zona tak dikenal", async () => {
    setStoredUser({
      id: "su-1",
      email: "super@admin.com",
      name: "Super User",
      role: "superuser",
    });
    fakeDb.tables.progress_pekerjaan = [];
    fakeDb.tables.spb = [];

    const validEmpty = renderWithProviders(
      <Routes>
        <Route
          path="/monitoring-spb/analytics/area/:zoneKey"
          element={<SpbAreaBqAnalyticsPage />}
        />
      </Routes>,
      { initialRoute: "/monitoring-spb/analytics/area/pressuite" },
    );

    expect(await screen.findByTestId("http-error-view")).toHaveAttribute(
      "data-http-status",
      "403",
    );
    validEmpty.unmount();

    renderWithProviders(
      <Routes>
        <Route
          path="/monitoring-spb/analytics/area/:zoneKey"
          element={<SpbAreaBqAnalyticsPage />}
        />
      </Routes>,
      { initialRoute: "/monitoring-spb/analytics/area/zona-tidak-ada" },
    );

    expect(await screen.findByTestId("http-error-view")).toHaveAttribute(
      "data-http-status",
      "404",
    );
  });

  it("SpbAreaBqAnalyticsPage menampilkan satu halaman area (tanpa tombol pindah area), label Material PO / Material On Site, List SPB, dan membuka halaman detail baru", async () => {
    const bpSpy = vi
      .spyOn(Grid, "useBreakpoint")
      .mockReturnValue({ xs: true, sm: true, md: true, lg: true, xl: true, xxl: false });
    try {
    fakeDb.tables.progress_pekerjaan = [
      {
        id: 1,
        bangunan: "tamra",
        bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
        nama_pekerjaan: "Kabel NYA 1x1.5mm2",
        qty: 10,
        satuan: "roll",
      },
      {
        id: 2,
        bangunan: "tamra",
        bagian_pekerjaan: "PEKERJAAN PEMADAM KEBAKARAN",
        nama_pekerjaan: "Jockey Pump 10 gpm",
        qty: 1,
        satuan: "set",
      },
      {
        id: 3,
        bangunan: "vanna",
        bagian_pekerjaan: "PEKERJAAN MVAC",
        nama_pekerjaan: "Pipa Refrigent Tembaga 9.5mm",
        qty: 5,
        satuan: "roll",
      },
    ];
    fakeDb.tables.spb = [
      {
        id: 1,
        no_spb: "54",
        judul_spb: "Instalasi kabel elektrikal",
        lokasi_pemasangan: "Tamra",
        nama_barang_spb: "Kabel NYA",
        ukuran: "1x1.5mm2",
        satuan: "meter",
        qty_permintaan: 35,
        id_po: 700,
        status: "sudah di proses",
        kategori: "INSTALASI",
      },
      {
        id: 2,
        no_spb: "54",
        judul_spb: "Instalasi kabel elektrikal",
        lokasi_pemasangan: "Vanna",
        nama_barang_spb: "Pipa Refrigent Tembaga",
        ukuran: "9.5mm",
        material_datang_tgl: "2026-12-03",
        status: "sudah di proses",
      },
      {
        id: 3,
        no_spb: "54",
        judul_spb: "Instalasi kabel elektrikal",
        nama_barang_spb: "Helm Safety Proyek",
        status: "sudah di proses",
      },
    ];

    // 1. Non-superuser ditolak HTTP 403
    const denied = renderWithProviders(
      <Routes>
        <Route
          path="/monitoring-spb/analytics/area/:zoneKey"
          element={<SpbAreaBqAnalyticsPage />}
        />
      </Routes>,
      { initialRoute: "/monitoring-spb/analytics/area/tamra" },
    );
    expect(screen.getByTestId("http-error-view")).toHaveAttribute(
      "data-http-status",
      "403",
    );
    denied.unmount();

    // 2. Superuser melihat halaman khusus Tamra (tanpa tombol pindah ke Vanna)
    setStoredUser({
      id: "su-1",
      email: "super@admin.com",
      name: "Super User",
      role: "superuser",
    });

    renderWithProviders(
      <Routes>
        <Route
          path="/monitoring-spb/analytics/area/:zoneKey"
          element={<SpbAreaBqAnalyticsPage />}
        />
        <Route
          path="/monitoring-spb/analytics/area/:zoneKey/spb/:noSpb"
          element={<SpbAreaBqSpbDetailPage />}
        />
      </Routes>,
      { initialRoute: "/monitoring-spb/analytics/area/tamra" },
    );

    expect(
      await screen.findByRole("heading", { name: "Tamra" }),
    ).toBeInTheDocument();

    // Tidak ada bar tombol pindah area (Vanna tidak muncul di halaman Tamra)
    expect(screen.queryByRole("button", { name: /Vanna/i })).not.toBeInTheDocument();

    // Label baru: Material PO & Material On Site
    expect(screen.getByText("Material PO")).toBeInTheDocument();
    expect(screen.getByText("Material On Site")).toBeInTheDocument();

    // Akurasi AI tetap tampil ringkas di header atas
    expect(screen.getByTestId("ai-accuracy-banner")).toBeInTheDocument();
    expect(screen.getByTestId("ai-accuracy-value")).toHaveTextContent(/%$/);

    // Tidak ada tombol lingkaran mengambang di halaman area
    expect(
      screen.queryByTestId("area-analytics-toggle-button"),
    ).not.toBeInTheDocument();

    const elBtn = screen.getByTestId("work-section-btn-PEKERJAAN ELEKTRIKAL");
    const pkBtn = screen.getByTestId(
      "work-section-btn-PEKERJAAN PEMADAM KEBAKARAN",
    );
    expect(elBtn).toHaveTextContent("100.0%");
    expect(pkBtn).toHaveTextContent("0.0%");

    // Segmented menampilkan jumlah item terhadap BQ (bukan jumlah dokumen SPB): Semua (1), Sudah SPB (1), Belum SPB (0)
    expect(screen.getByRole("radio", { name: /Semua \(1\)/i })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Sudah SPB \(1\)/i })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Belum SPB \(0\)/i })).toBeInTheDocument();

    // Tabel terkelompok tampil tanpa warna hijau baris dengan kolom STATUS | STATUS JUMLAH | BQ (Qty BQ) | ACCTUAL | KATEGORI
    const areaBqView = screen.getByTestId("area-bq-comparison-view");
    expect(areaBqView).toHaveTextContent("URAIAN PEKERJAAN (BQ)");
    expect(areaBqView).toHaveTextContent("STATUS");
    expect(areaBqView).toHaveTextContent("STATUS JUMLAH");
    expect(areaBqView).toHaveTextContent("BQ");
    expect(areaBqView).toHaveTextContent("ACCTUAL");
    expect(areaBqView).toHaveTextContent("KATEGORI");
    expect(areaBqView).toHaveTextContent("Kabel NYA 1x1.5mm2");
    expect(screen.getByTestId("bq-compare-row-1")).toHaveTextContent(
      "BELUM DATANG",
    );
    expect(screen.getByTestId("bq-status-jumlah-cell-1")).toHaveTextContent(
      "35 meter sudah po",
    );
    // STATUS JUMLAH harus jadi kolom terakhir
    const headerTexts = Array.from(areaBqView.querySelectorAll("thead th")).map(
      (th) => th.textContent?.trim(),
    );
    expect(headerTexts).toEqual([
      "URAIAN PEKERJAAN (BQ)",
      "STATUS",
      "BQ",
      "ACCTUAL",
      "KATEGORI",
      "STATUS JUMLAH",
    ]);
    expect(screen.getByTestId("bq-qty-cell-1")).toHaveTextContent("10 roll");
    expect(screen.getByTestId("bq-actual-cell-1")).toHaveTextContent("");
    expect(screen.getByTestId("bq-kategori-cell-1")).toHaveTextContent("INSTALASI");
    expect(areaBqView).not.toHaveTextContent("SUMBER SPB");
    expect(screen.getByTestId("bq-compare-row-1").style.boxShadow).toBe("");
    expect(screen.getByTestId("bq-compare-row-1").style.background).toBe("");
    } finally {
      bpSpy.mockRestore();
    }
  });

  it("tab Belum SPB menampilkan struktur hierarki terkelompok (header 1x per grup sesuai BQ)", async () => {
    const bpSpy = vi
      .spyOn(Grid, "useBreakpoint")
      .mockReturnValue({ xs: true, sm: true, md: true, lg: true, xl: true, xxl: false });
    try {
    setStoredUser({
      id: "su-1",
      email: "super@admin.com",
      name: "Super User",
      role: "superuser",
    });

    fakeDb.tables.progress_pekerjaan = [
      {
        id: 99,
        bangunan: "tamra",
        bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
        sub_bagian_pekerjaan: "PEKERJAAN UTAMA",
        jenis_pekerjaan: "PANEL LISTRIK",
        lantai: "Lantai GF",
        nama_pekerjaan: "Panel PUTR 2000A c/w ACB",
        qty: 1,
        satuan: "unit",
      },
      {
        id: 100,
        bangunan: "tamra",
        bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
        sub_bagian_pekerjaan: "PEKERJAAN UTAMA",
        jenis_pekerjaan: "PANEL LISTRIK",
        lantai: "Lantai GF",
        nama_pekerjaan: "Panel SDP Lantai 1",
        qty: 2,
        satuan: "unit",
      },
    ];
    fakeDb.tables.spb = [];

    renderWithProviders(
      <Routes>
        <Route
          path="/monitoring-spb"
          element={<div data-testid="monitoring-spb-home">Halaman Monitoring SPB</div>}
        />
        <Route
          path="/monitoring-spb/analytics/area/:zoneKey"
          element={<SpbAreaBqAnalyticsPage />}
        />
      </Routes>,
      { initialRoute: "/monitoring-spb/analytics/area/tamra" },
    );

    expect(
      await screen.findByRole("heading", { name: "Tamra" }),
    ).toBeInTheDocument();

    expect(screen.getByRole("radio", { name: /Semua \(2\)/i })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Sudah SPB \(0\)/i })).toBeInTheDocument();
    const belumTab = screen.getByRole("radio", { name: /Belum SPB \(2\)/i });
    fireEvent.click(belumTab);

    // 2 item dalam hierarki yang sama hanya menghasilkan 1 grup header
    const groups = await screen.findAllByTestId("bq-section-group");
    expect(groups).toHaveLength(1);
    expect(groups[0]).toHaveTextContent("PEKERJAAN ELEKTRIKAL");
    expect(groups[0]).toHaveTextContent("PEKERJAAN UTAMA");
    expect(groups[0]).toHaveTextContent("PANEL LISTRIK");
    expect(groups[0]).toHaveTextContent("LANTAI GF");
    expect(screen.getByTestId("bq-compare-row-99")).toHaveTextContent(
      "Panel PUTR 2000A c/w ACB",
    );
    expect(screen.getByTestId("bq-kategori-cell-99")).toHaveTextContent(
      "MATERIAL UTAMA",
    );
    expect(screen.getByTestId("bq-compare-row-100")).toHaveTextContent(
      "Panel SDP Lantai 1",
    );

    // Filter Sudah SPB menampilkan empty state karena belum ada yang di-SPB
    fireEvent.click(screen.getByRole("radio", { name: /Sudah SPB \(0\)/i }));
    expect(
      await screen.findByText(/Tidak ada item BQ yang cocok dengan filter ini/i),
    ).toBeInTheDocument();

    // Tombol kembali dari halaman area mengarah ke /monitoring-spb
    fireEvent.click(screen.getByRole("button", { name: /Kembali ke Monitoring SPB/i }));
    expect(await screen.findByTestId("monitoring-spb-home")).toBeInTheDocument();
    } finally {
      bpSpy.mockRestore();
    }
  });

  it("tampilan mobile menampilkan tiap baris BQ sebagai dropdown yang membuka kolom lainnya menjadi baris terpisah", async () => {
    const bpSpy = vi
      .spyOn(Grid, "useBreakpoint")
      .mockReturnValue({ xs: true, sm: false, md: false, lg: false, xl: false, xxl: false });

    try {
      setStoredUser({
        id: "su-1",
        email: "super@admin.com",
        name: "Super User",
        role: "superuser",
      });

      fakeDb.tables.progress_pekerjaan = [
        {
          id: 501,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
          nama_pekerjaan: "Saklar Tunggal 10A",
          qty: 4,
          satuan: "pcs",
        },
        {
          id: 502,
          bangunan: "tamra",
          bagian_pekerjaan: "PEKERJAAN ELEKTRIKAL",
          nama_pekerjaan: "Stop Kontak 16A",
          qty: 23,
          satuan: "buah",
        },
      ];
      fakeDb.tables.spb = [
        {
          id: 1,
          no_spb: "10",
          judul_spb: "Instalasi elektrikal",
          lokasi_pemasangan: "Tamra",
          nama_barang_spb: "Saklar Tunggal",
          ukuran: "10A",
          satuan: "pcs",
          qty_permintaan: 4,
          material_datang_qty: 4,
          material_datang_tgl: "2026-12-01",
          kategori: "ARMATURE",
          status: "sudah di proses",
        },
        {
          id: 2,
          no_spb: "11",
          judul_spb: "Instalasi elektrikal",
          lokasi_pemasangan: "Tamra",
          nama_barang_spb: "Stop Kontak",
          ukuran: "16A",
          satuan: "buah",
          qty_permintaan: 23,
          kategori: "ARMATURE",
          status: "sudah di proses",
        },
      ];

      renderWithProviders(
        <Routes>
          <Route
            path="/monitoring-spb/analytics/area/:zoneKey"
            element={<SpbAreaBqAnalyticsPage />}
          />
        </Routes>,
        { initialRoute: "/monitoring-spb/analytics/area/tamra" },
      );

      expect(await screen.findByTestId("area-bq-mobile-list")).toBeInTheDocument();
      expect(screen.queryByTestId("bq-mobile-details-501")).not.toBeInTheDocument();

      // Status tampil langsung di baris mobile (sebelum dibuka)
      expect(screen.getByTestId("bq-mobile-status-501")).toHaveTextContent("CUKUP");
      expect(screen.getByTestId("bq-mobile-status-502")).toHaveTextContent("BELUM PO");

      // Klik baris pertama -> dropdown terbuka menampilkan 4 baris detail sisanya (Status Jumlah paling bawah)
      const toggle1 = screen.getByTestId("bq-mobile-toggle-501");
      fireEvent.click(toggle1);
      const details1 = screen.getByTestId("bq-mobile-details-501");
      expect(toggle1).toHaveAttribute("aria-expanded", "true");
      expect(details1).toHaveTextContent("BQ");
      expect(details1).toHaveTextContent("4 pcs");
      expect(details1).toHaveTextContent("Acctual");
      expect(details1).toHaveTextContent("Kategori");
      expect(details1).toHaveTextContent("ARMATURE");
      expect(details1).toHaveTextContent("Status Jumlah");
      expect(details1).toHaveTextContent("4 pcs sudah datang");

      // Klik baris kedua -> tampilkan "23 buah sudah spb"
      fireEvent.click(screen.getByTestId("bq-mobile-toggle-502"));
      expect(screen.getByTestId("bq-mobile-details-502")).toHaveTextContent(
        "23 buah sudah spb",
      );

      // Klik lagi baris pertama -> dropdown tertutup
      fireEvent.click(toggle1);
      expect(screen.queryByTestId("bq-mobile-details-501")).not.toBeInTheDocument();
    } finally {
      bpSpy.mockRestore();
    }
  });
});
