// src/features/spb/analytics-spb/pages/SpbAreaBqSpbDetailPage.tsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useGetIdentity } from "@refinedev/core";
import { useQuery } from "@tanstack/react-query";
import {
  Button,
  Card,
  Col,
  Empty,
  Grid,
  Row,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
  theme,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  InfoCircleOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import {
  AUTH_CHANGED_EVENT,
  getStoredUser,
} from "../../../../app/providers/authProvider";
import { canAccessSpbAnalytics } from "../../../../app/providers/accessControlProvider";
import { HttpErrorView } from "../../../../shared/components/HttpErrorView";
import { formatDate, formatNumber } from "../../../../shared/lib/format";
import { useTheme } from "../../../../shared/theme/ThemeContext";
import type { UserRole } from "../../../../shared/types";
import { CANONICAL_BUILDINGS } from "../../../work-progress/constants";
import { MonitoringDetailHeader } from "../../spb-monitoring/components/MonitoringDetailHeader";
import type {
  MonitoringDetailItem,
  UniquePoInfo,
  UniqueSuratJalanInfo,
} from "../../spb-monitoring/types";
import { useMonitoringSPBDetail } from "../../spb-monitoring/useMonitoringSPBDetail";
import { getDetailStatusColor } from "../../spb-monitoring/utils/statusHelpers";
import { fetchBqRows } from "../cache/bqCoverageCache";
import { useBqCoverage } from "../useBqCoverage";
import {
  classifySpbDocumentItems,
  type ClassifiedSpbItem,
  type MatchedBqItemDetail,
  type RawSpbForBqRow,
  type SpbItemBqCategory,
} from "../utils/spbBqMatcher";

const { Text } = Typography;

type DetailTab = "spb" | "bq";
type CategoryFilter = "all" | SpbItemBqCategory;

const normalizeDisplayStatus = (status: string | null | undefined): string => {
  const s = String(status ?? "").trim();
  if (!s || s === "Belum PO") return "Belum PO";
  if (s === "Sudah PO") return "Material PO";
  if (s === "Datang") return "Material On Site";
  return s;
};

const formatBqPathLines = (ref: {
  zoneName?: string;
  sectionName: string;
  subBagianPekerjaan?: string | null;
  jenisPekerjaan?: string | null;
  subJenisPekerjaan?: string | null;
  lantai?: string | null;
}): string[] => {
  const lines: string[] = [];
  const head = ref.zoneName ? `${ref.zoneName} · ${ref.sectionName}` : ref.sectionName;
  lines.push(head);
  const mid = [ref.subBagianPekerjaan, ref.jenisPekerjaan, ref.subJenisPekerjaan]
    .filter((v): v is string => Boolean(v && v.trim()))
    .join(" · ");
  if (mid) lines.push(mid);
  if (ref.lantai && ref.lantai.trim()) lines.push(ref.lantai.trim());
  return lines;
};

interface EnrichedMonitoringRow extends MonitoringDetailItem {
  bqInfo: ClassifiedSpbItem | null;
  bqCategory: SpbItemBqCategory;
}

interface BqComparisonGroup {
  key: string;
  bagian: string;
  subLine: string;
  lantai: string;
  items: MatchedBqItemDetail[];
}

const resolveBqColumnTag = (item: MatchedBqItemDetail) => {
  if (item.status !== "sudah_spb") {
    return null;
  }
  const bqQty = Number(item.qty ?? 0);
  const spbQty = Number(item.matchedQtyReq ?? 0);
  if (bqQty > 0 && spbQty > 0) {
    if (spbQty >= bqQty) {
      return { label: "CUKUP", color: "green" };
    }
    return { label: "KURANG", color: "warning" };
  }
  return { label: "SUDAH SPB", color: "blue" };
};

export default function SpbAreaBqSpbDetailPage() {
  const { zoneKey: rawZoneKey, noSpb: rawNoSpb } = useParams<{
    zoneKey: string;
    noSpb: string;
  }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const { isDark } = useTheme();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const zoneKey = decodeURIComponent(rawZoneKey ?? "").trim().toLowerCase();
  const noSpb = decodeURIComponent(rawNoSpb ?? "").trim();
  const judulFilter = searchParams.get("judul");
  const sectionFilter = searchParams.get("section");

  const { data: identity } = useGetIdentity<{ role: UserRole }>();
  const [stored, setStored] = useState(() => getStoredUser());
  const [activeTab, setActiveTab] = useState<DetailTab>("spb");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");

  useEffect(() => {
    const syncAuth = () => setStored(getStoredUser());
    window.addEventListener(AUTH_CHANGED_EVENT, syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  const effectiveRole: UserRole = identity?.role ?? stored?.role ?? "user";
  const hasAccess = canAccessSpbAnalytics(effectiveRole);

  // Gunakan hook yang sama persis dengan Monitoring SPB Detail (header, PO/SJ file links, tabel item)
  const {
    items: detailItems,
    isLoading: isDetailLoading,
    error: detailError,
  } = useMonitoringSPBDetail(noSpb || null, null, null, judulFilter);

  const {
    data: bqRows,
    isLoading: isBqLoading,
    error: bqError,
  } = useQuery({
    queryKey: ["spb-area-bq-rows-for-detail"],
    enabled: hasAccess && Boolean(noSpb),
    staleTime: 5 * 60 * 1000,
    queryFn: ({ signal }) => fetchBqRows(signal),
  });

  // Gunakan cache 2-tier yang sama untuk tab BQ (tanpa query tambahan)
  const { snapshot: bqSnapshot } = useBqCoverage({
    enabled: hasAccess && Boolean(noSpb),
  });

  const spbTitle =
    detailItems.length > 0 ? detailItems[0].judul_spb : judulFilter;
  const spbSourceFile =
    detailItems.length > 0 ? detailItems[0].spbSourceFile : null;

  const uniquePos = useMemo<UniquePoInfo[]>(() => {
    const map = new Map<string, string | null | undefined>();
    detailItems.forEach((item) => {
      if (item.no_po && item.no_po !== "-") {
        if (!map.has(item.no_po) || !map.get(item.no_po)) {
          map.set(item.no_po, item.poSourceFile);
        }
      }
    });
    return Array.from(map.entries()).map(([no, file]) => ({ no, file }));
  }, [detailItems]);

  const uniqueSjs = useMemo<UniqueSuratJalanInfo[]>(() => {
    const map = new Map<string, string | null | undefined>();
    detailItems.forEach((item) => {
      const sjNumber =
        item.no_surat_jalan !== undefined && item.no_surat_jalan !== null
          ? String(item.no_surat_jalan).trim()
          : "";
      if (sjNumber && sjNumber !== "-") {
        if (!map.has(sjNumber) || !map.get(sjNumber)) {
          map.set(sjNumber, item.sjSourceFile);
        }
      }
    });
    return Array.from(map.entries())
      .sort(([a], [b]) =>
        a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }),
      )
      .map(([no, file]) => ({ no, file }));
  }, [detailItems]);

  // Klasifikasikan seluruh baris SPB ini ke 3 warna (Area Ini / Area Lain / Tidak Ada di BQ)
  const { enrichedRows, counts } = useMemo(() => {
    if (!detailItems.length || !bqRows) {
      return {
        enrichedRows: [] as EnrichedMonitoringRow[],
        counts: { current: 0, other: 0, none: 0 },
      };
    }

    const rawSpbRows: RawSpbForBqRow[] = detailItems.map((it) => ({
      id: it.id,
      no_spb: it.no_spb,
      judul_spb: it.judul_spb,
      tgl_spb: it.tanggal_spb,
      nama_barang_spb: it.nama_barang,
      ukuran: it.ukuran,
      spesifikasi_teknis: it.spesifikasi_teknis,
      qty_permintaan: it.jumlah_permintaan,
      material_datang_qty: it.qty_datang,
      material_datang_tgl: it.tanggal_datang,
      status: it.status,
      po: it.no_po && it.no_po !== "-" ? { no_po: it.no_po } : null,
    }));

    const breakdown = classifySpbDocumentItems({
      spbRows: rawSpbRows,
      bqRows,
      zoneKey,
      sectionName: sectionFilter,
    });

    const lookup = new Map<string, ClassifiedSpbItem>();
    [
      ...breakdown.inCurrentBq,
      ...breakdown.inOtherBq,
      ...breakdown.notInBq,
    ].forEach((c) => lookup.set(String(c.spbId), c));

    const rows: EnrichedMonitoringRow[] = detailItems.map((item) => {
      const info = lookup.get(String(item.id)) ?? null;
      return {
        ...item,
        bqInfo: info,
        bqCategory: info?.category ?? "not_in_bq",
      };
    });

    return {
      enrichedRows: rows,
      counts: {
        current: breakdown.inCurrentBq.length,
        other: breakdown.inOtherBq.length,
        none: breakdown.notInBq.length,
      },
    };
  }, [bqRows, detailItems, sectionFilter, zoneKey]);

  // Data tab BQ: kelompokkan per hierarki BQ (Bagian, Sub/Jenis, Lantai) dengan kolom BQ | ACCTUAL (kosong) | SUMBER SPB
  const bqGroups = useMemo<BqComparisonGroup[]>(() => {
    const zone = bqSnapshot?.zones.find((z) => z.zoneKey === zoneKey);
    if (!zone) return [];

    const targetSections = sectionFilter
      ? zone.sections.filter(
          (s) => s.sectionName.toUpperCase() === sectionFilter.toUpperCase(),
        )
      : zone.sections;

    const map = new Map<string, BqComparisonGroup>();
    for (const sec of targetSections) {
      for (const item of sec.items) {
        const bagian = (item.bagianPekerjaan || sec.sectionName || "-").trim();
        const subLine = [
          item.subBagianPekerjaan,
          item.jenisPekerjaan,
          item.subJenisPekerjaan,
        ]
          .filter((v): v is string => Boolean(v && v.trim()))
          .join(" · ");
        const lantai = (item.lantai ?? "").trim();
        const key = `${bagian}||${subLine}||${lantai}`;

        const existing = map.get(key);
        if (existing) {
          existing.items.push(item);
        } else {
          map.set(key, { key, bagian, subLine, lantai, items: [item] });
        }
      }
    }

    return Array.from(map.values()).map((g) => ({
      ...g,
      items: [...g.items].sort((a, b) =>
        a.namaPekerjaan.localeCompare(b.namaPekerjaan),
      ),
    }));
  }, [bqSnapshot, sectionFilter, zoneKey]);

  const visibleRows = useMemo(() => {
    if (categoryFilter === "all") return enrichedRows;
    return enrichedRows.filter((r) => r.bqCategory === categoryFilter);
  }, [categoryFilter, enrichedRows]);

  if (!hasAccess) {
    return (
      <HttpErrorView
        status={403}
        context="SpbAreaBqSpbDetailPage:AccessDenied"
        onBack={() => navigate("/monitoring-spb")}
      />
    );
  }

  if (isDetailLoading || isBqLoading) {
    return (
      <div style={{ textAlign: "center", padding: 72 }}>
        <Spin size="large" />
      </div>
    );
  }

  const anyError = detailError ?? bqError;
  if (anyError) {
    return (
      <HttpErrorView
        error={anyError}
        context="SpbAreaBqSpbDetailPage"
        onBack={() =>
          navigate(`/monitoring-spb/analytics/area/${encodeURIComponent(zoneKey)}`)
        }
      />
    );
  }

  if (detailItems.length === 0) {
    return (
      <HttpErrorView
        status={404}
        context={`SpbAreaBqSpbDetailPage:NotFound:${zoneKey}:${noSpb}`}
        onBack={() =>
          navigate(`/monitoring-spb/analytics/area/${encodeURIComponent(zoneKey)}`)
        }
      />
    );
  }

  const zoneCfg = CANONICAL_BUILDINGS.find((b) => b.key === zoneKey);
  const zoneName =
    zoneCfg?.defaultName ?? zoneKey.replace(/\b\w/g, (ch) => ch.toUpperCase());

  const categoryColors = {
    in_current_bq: {
      accent: isDark ? "#4ade80" : "#16a34a",
      bg: isDark ? "rgba(34, 197, 94, 0.12)" : "rgba(34, 197, 94, 0.09)",
      border: isDark ? "rgba(74, 222, 128, 0.4)" : "rgba(22, 163, 74, 0.35)",
      rowClass: "spb-bq-row-current",
    },
    in_other_bq: {
      accent: isDark ? "#fbbf24" : "#d97706",
      bg: isDark ? "rgba(245, 158, 11, 0.12)" : "rgba(245, 158, 11, 0.1)",
      border: isDark ? "rgba(251, 191, 36, 0.4)" : "rgba(217, 119, 6, 0.35)",
      rowClass: "spb-bq-row-other",
    },
    not_in_bq: {
      accent: isDark ? "#fb7185" : "#e11d48",
      bg: isDark ? "rgba(244, 63, 94, 0.11)" : "rgba(244, 63, 94, 0.08)",
      border: isDark ? "rgba(251, 113, 133, 0.4)" : "rgba(225, 29, 72, 0.32)",
      rowClass: "spb-bq-row-none",
    },
  };

  const renderNamaBarang = (r: EnrichedMonitoringRow) => {
    const nameWithSize = r.ukuran ? `${r.nama_barang} - ${r.ukuran}` : r.nama_barang;
    return (
      <Space direction="vertical" size={1} style={{ width: "100%" }}>
        <Text strong style={{ fontSize: 13, wordBreak: "break-word" }}>
          {nameWithSize}
        </Text>
        {r.spesifikasi_teknis && r.spesifikasi_teknis !== "-" && (
          <Text type="secondary" style={{ fontSize: 11, lineHeight: 1.2 }}>
            • {r.spesifikasi_teknis}
          </Text>
        )}
      </Space>
    );
  };

  const renderBqColumn = (r: EnrichedMonitoringRow) => {
    if (r.bqCategory === "in_current_bq" && r.bqInfo?.currentBqMatch) {
      const lines = formatBqPathLines(r.bqInfo.currentBqMatch);
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Tag
            icon={<CheckCircleOutlined />}
            color="green"
            style={{ margin: 0, width: "fit-content", fontSize: 10.5 }}
          >
            Ada di BQ Area Ini
          </Tag>
          {lines.map((line, i) => (
            <Text
              key={`${line}-${i}`}
              style={{
                fontSize: i === 0 ? 11.5 : 11,
                fontWeight: i === 0 ? 600 : 400,
                color:
                  i === 0
                    ? categoryColors.in_current_bq.accent
                    : token.colorTextSecondary,
                lineHeight: 1.25,
              }}
            >
              {line}
            </Text>
          ))}
        </div>
      );
    }

    if (r.bqCategory === "in_other_bq" && r.bqInfo) {
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          <Tag
            icon={<SwapOutlined />}
            color="gold"
            style={{ margin: 0, width: "fit-content", fontSize: 10.5 }}
          >
            Area / Pekerjaan Lain
          </Tag>
          <Space size={[4, 4]} wrap>
            {r.bqInfo.otherBqMatches.slice(0, 4).map((m) => (
              <Tag
                key={`${m.zoneKey}-${m.sectionName}-${m.bqId}`}
                style={{ margin: 0, fontSize: 10.5, borderRadius: 5 }}
              >
                {m.zoneName} · {m.sectionName}
                {m.lantai ? ` · ${m.lantai}` : ""}
              </Tag>
            ))}
          </Space>
        </div>
      );
    }

    return (
      <Tag
        icon={<CloseCircleOutlined />}
        color="red"
        style={{ margin: 0, width: "fit-content", fontSize: 10.5 }}
      >
        Tidak Ada di BQ
      </Tag>
    );
  };

  const columns: ColumnsType<EnrichedMonitoringRow> = isMobile
    ? [
        {
          title: "No",
          key: "no",
          width: 36,
          align: "center",
          render: (_: unknown, __: EnrichedMonitoringRow, i: number) => i + 1,
        },
        {
          title: "Nama Barang",
          key: "nama_barang",
          render: (_: unknown, r: EnrichedMonitoringRow) => (
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {renderNamaBarang(r)}
              {renderBqColumn(r)}
            </div>
          ),
        },
        {
          title: "Status",
          key: "status",
          width: 96,
          align: "center",
          render: (_: unknown, r: EnrichedMonitoringRow) => (
            <Tag
              color={getDetailStatusColor(r.status)}
              style={{
                margin: 0,
                fontSize: 10.5,
                whiteSpace: "normal",
                textAlign: "center",
              }}
            >
              {normalizeDisplayStatus(r.status)}
            </Tag>
          ),
        },
      ]
    : [
        {
          title: "No",
          key: "no",
          width: 46,
          align: "center",
          render: (_: unknown, __: EnrichedMonitoringRow, i: number) => i + 1,
        },
        {
          title: "Nama Barang",
          key: "nama_barang",
          render: (_: unknown, r: EnrichedMonitoringRow) => renderNamaBarang(r),
        },
        {
          title: "Jumlah",
          key: "jumlah",
          width: 90,
          align: "right",
          render: (_: unknown, r: EnrichedMonitoringRow) => (
            <Text style={{ fontSize: 13 }}>
              {r.jumlah_permintaan ?? "-"}{" "}
              <Text type="secondary" style={{ fontSize: 12 }}>
                {r.jumlah_permintaan != null ? (r.satuan ?? "") : ""}
              </Text>
            </Text>
          ),
        },
        {
          title: "No PO",
          dataIndex: "no_po",
          key: "no_po",
          width: 92,
          render: (v: string | null) => v || "-",
        },
        {
          title: "Tanggal Datang",
          dataIndex: "tanggal_datang",
          key: "tanggal_datang",
          width: 112,
          render: (v: string | null) => (v ? formatDate(v) : "-"),
        },
        {
          title: "Jumlah Datang",
          dataIndex: "qty_datang",
          key: "jumlah_datang",
          width: 104,
          align: "right",
          render: (v: number | null, r: EnrichedMonitoringRow) =>
            `${v ?? 0} ${r.satuan ?? ""}`.trim(),
        },
        {
          title: "Status",
          key: "status",
          width: 118,
          align: "center",
          render: (_: unknown, r: EnrichedMonitoringRow) => (
            <Tag color={getDetailStatusColor(r.status)} style={{ margin: 0 }}>
              {normalizeDisplayStatus(r.status)}
            </Tag>
          ),
        },
        {
          title: "Cakupan & Area BQ",
          key: "bq_info",
          width: 245,
          render: (_: unknown, r: EnrichedMonitoringRow) => renderBqColumn(r),
        },
        {
          title: "Detail",
          key: "detail",
          width: 82,
          align: "center",
          render: (_: unknown, r: EnrichedMonitoringRow) => (
            <Button
              type="primary"
              size="small"
              icon={<InfoCircleOutlined />}
              onClick={() =>
                navigate(`/monitoring-spb/item/${r.id}?type=${r.sumber}`)
              }
            >
              Detail
            </Button>
          ),
        },
      ];

  const renderTabButton = (key: DetailTab, label: string) => {
    const active = activeTab === key;
    return (
      <button
        type="button"
        data-testid={`detail-tab-${key}`}
        onClick={() => setActiveTab(key)}
        style={{
          width: "100%",
          padding: "11px 16px",
          borderRadius: 12,
          cursor: "pointer",
          textAlign: "center",
          fontWeight: active ? 700 : 500,
          fontSize: 14,
          letterSpacing: "0.02em",
          background: active ? token.colorSuccessBg : token.colorFillAlter,
          border: `1.5px solid ${
            active ? token.colorSuccessBorder : token.colorBorderSecondary
          }`,
          color: active ? token.colorSuccess : token.colorTextTertiary,
          transition: "all 0.16s ease",
        }}
      >
        {label}
      </button>
    );
  };

  return (
    <div style={{ maxWidth: 1220, margin: "0 auto", paddingBottom: 40 }}>
      {/* Header identik dengan Monitoring SPB Detail (termasuk link file biru SPB, PO, SJ) */}
      <MonitoringDetailHeader
        spbNo={noSpb}
        spbTitle={spbTitle}
        spbSourceFile={spbSourceFile}
        uniquePos={uniquePos}
        uniqueSjs={uniqueSjs}
        sjNo={null}
        onBack={() =>
          navigate(`/monitoring-spb/analytics/area/${encodeURIComponent(zoneKey)}`)
        }
      />

      {/* Tombol pengganti Belum PO / Material PO -> SPB dan BQ */}
      <Row gutter={[12, 12]} style={{ marginBottom: 14 }}>
        <Col xs={12}>{renderTabButton("spb", "SPB")}</Col>
        <Col xs={12}>{renderTabButton("bq", "BQ")}</Col>
      </Row>

      {activeTab === "spb" ? (
        <>
          {/* Legenda & Filter Warna dalam 1 tabel utuh */}
          <Row gutter={[10, 10]} style={{ marginBottom: 14 }}>
            <Col xs={12} md={6}>
              <button
                type="button"
                onClick={() => setCategoryFilter("all")}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 12,
                  cursor: "pointer",
                  textAlign: "left",
                  background:
                    categoryFilter === "all"
                      ? token.colorPrimaryBg
                      : token.colorBgContainer,
                  border: `1.5px solid ${
                    categoryFilter === "all"
                      ? token.colorPrimary
                      : token.colorBorderSecondary
                  }`,
                }}
              >
                <Text type="secondary" style={{ fontSize: 11.5, display: "block" }}>
                  Semua Barang SPB
                </Text>
                <Text strong className="font-mono-num" style={{ fontSize: 16 }}>
                  {enrichedRows.length} item
                </Text>
              </button>
            </Col>

            <Col xs={12} md={6}>
              <button
                type="button"
                data-testid="detail-count-current"
                onClick={() => setCategoryFilter("in_current_bq")}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 12,
                  cursor: "pointer",
                  textAlign: "left",
                  background: categoryColors.in_current_bq.bg,
                  border: `1.5px solid ${
                    categoryFilter === "in_current_bq"
                      ? categoryColors.in_current_bq.accent
                      : categoryColors.in_current_bq.border
                  }`,
                  borderLeft: `5px solid ${categoryColors.in_current_bq.accent}`,
                }}
              >
                <Text style={{ fontSize: 11.5, display: "block", color: token.colorText }}>
                  Ada di BQ ({zoneName}
                  {sectionFilter ? ` · ${sectionFilter}` : ""})
                </Text>
                <Text
                  strong
                  className="font-mono-num"
                  style={{ fontSize: 16, color: categoryColors.in_current_bq.accent }}
                >
                  {counts.current} item
                </Text>
              </button>
            </Col>

            <Col xs={12} md={6}>
              <button
                type="button"
                data-testid="detail-count-other"
                onClick={() => setCategoryFilter("in_other_bq")}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 12,
                  cursor: "pointer",
                  textAlign: "left",
                  background: categoryColors.in_other_bq.bg,
                  border: `1.5px solid ${
                    categoryFilter === "in_other_bq"
                      ? categoryColors.in_other_bq.accent
                      : categoryColors.in_other_bq.border
                  }`,
                  borderLeft: `5px solid ${categoryColors.in_other_bq.accent}`,
                }}
              >
                <Text style={{ fontSize: 11.5, display: "block", color: token.colorText }}>
                  Ada di BQ Area / Pekerjaan Lain
                </Text>
                <Text
                  strong
                  className="font-mono-num"
                  style={{ fontSize: 16, color: categoryColors.in_other_bq.accent }}
                >
                  {counts.other} item
                </Text>
              </button>
            </Col>

            <Col xs={12} md={6}>
              <button
                type="button"
                data-testid="detail-count-none"
                onClick={() => setCategoryFilter("not_in_bq")}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: 12,
                  cursor: "pointer",
                  textAlign: "left",
                  background: categoryColors.not_in_bq.bg,
                  border: `1.5px solid ${
                    categoryFilter === "not_in_bq"
                      ? categoryColors.not_in_bq.accent
                      : categoryColors.not_in_bq.border
                  }`,
                  borderLeft: `5px solid ${categoryColors.not_in_bq.accent}`,
                }}
              >
                <Text style={{ fontSize: 11.5, display: "block", color: token.colorText }}>
                  Tidak Ada di BQ
                </Text>
                <Text
                  strong
                  className="font-mono-num"
                  style={{ fontSize: 16, color: categoryColors.not_in_bq.accent }}
                >
                  {counts.none} item
                </Text>
              </button>
            </Col>
          </Row>

          {/* SATU tabel utuh seperti Monitoring SPB Detail, dengan warna baris berbeda per kategori BQ */}
          <Card
            data-testid="detail-unified-table"
            title={`Daftar Barang (${visibleRows.length})`}
            variant="borderless"
            style={{
              borderRadius: 14,
              border: `1px solid ${token.colorBorderSecondary}`,
              overflow: "hidden",
            }}
            styles={{ body: { padding: 0 } }}
          >
            {visibleRows.length === 0 ? (
              <div style={{ padding: 32 }}>
                <Empty description="Tidak ada barang pada kategori filter ini." />
              </div>
            ) : (
              <Table<EnrichedMonitoringRow>
                dataSource={visibleRows}
                columns={columns}
                rowKey="key"
                size="small"
                pagination={{ pageSize: 25, size: "small" }}
                scroll={{ x: isMobile ? undefined : 980 }}
                rowClassName={(record) => categoryColors[record.bqCategory].rowClass}
              />
            )}
          </Card>
        </>
      ) : (
        /* TAB BQ: Format terkelompok seperti lampiran dengan kolom BQ | ACCTUAL (kosong) | SUMBER SPB */
        <Card
          data-testid="detail-bq-comparison-view"
          variant="borderless"
          style={{
            borderRadius: 14,
            border: `1px solid ${token.colorBorderSecondary}`,
            overflow: "hidden",
          }}
          styles={{ body: { padding: 0 } }}
        >
          {bqGroups.length === 0 ? (
            <div style={{ padding: 32 }}>
              <Empty description="Data BQ untuk area ini belum tersedia." />
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: 720,
                }}
              >
                <thead>
                  <tr
                    style={{
                      background: token.colorFillAlter,
                      borderBottom: `1px solid ${token.colorBorderSecondary}`,
                    }}
                  >
                    <th
                      style={{
                        textAlign: "left",
                        padding: "12px 18px",
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: token.colorTextSecondary,
                      }}
                    >
                      URAIAN PEKERJAAN (BQ)
                    </th>
                    <th
                      style={{
                        width: 140,
                        textAlign: "center",
                        padding: "12px 12px",
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: token.colorTextSecondary,
                      }}
                    >
                      BQ
                    </th>
                    <th
                      style={{
                        width: 140,
                        textAlign: "center",
                        padding: "12px 12px",
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: token.colorTextSecondary,
                      }}
                    >
                      ACCTUAL
                    </th>
                    <th
                      style={{
                        width: 150,
                        textAlign: "center",
                        padding: "12px 14px",
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: token.colorTextSecondary,
                      }}
                    >
                      SUMBER SPB
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {bqGroups.map((group) => (
                    <FragmentGroup
                      key={group.key}
                      group={group}
                      currentNoSpb={noSpb}
                      zoneKey={zoneKey}
                      sectionFilter={sectionFilter}
                      token={token}
                      isCurrentHighlightBg={categoryColors.in_current_bq.bg}
                      isCurrentAccent={categoryColors.in_current_bq.accent}
                      onOpenSpb={(targetNoSpb, targetTitle) => {
                        const params = new URLSearchParams();
                        if (targetTitle) params.set("judul", targetTitle);
                        if (sectionFilter) params.set("section", sectionFilter);
                        const qs = params.toString();
                        navigate(
                          `/monitoring-spb/analytics/area/${encodeURIComponent(zoneKey)}/spb/${encodeURIComponent(targetNoSpb)}${qs ? `?${qs}` : ""}`,
                        );
                      }}
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function FragmentGroup({
  group,
  currentNoSpb,
  token,
  isCurrentHighlightBg,
  isCurrentAccent,
  onOpenSpb,
}: {
  group: BqComparisonGroup;
  currentNoSpb: string;
  zoneKey: string;
  sectionFilter: string | null;
  token: ReturnType<typeof theme.useToken>["token"];
  isCurrentHighlightBg: string;
  isCurrentAccent: string;
  onOpenSpb: (noSpb: string, judulSpb: string | null) => void;
}) {
  return (
    <>
      {/* Baris Header Grup BQ — tampil 1x di atas item-itemnya */}
      <tr
        style={{
          background: token.colorFillQuaternary,
          borderTop: `1.5px solid ${token.colorBorderSecondary}`,
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <td colSpan={4} style={{ padding: "12px 18px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <Text strong style={{ fontSize: 13, color: token.colorPrimary }}>
              {group.bagian.toUpperCase()}
            </Text>
            {group.subLine && (
              <Text style={{ fontSize: 12.5, fontWeight: 600, color: token.colorText }}>
                {group.subLine.toUpperCase()}
              </Text>
            )}
            {group.lantai && (
              <Text type="secondary" style={{ fontSize: 12, fontWeight: 500 }}>
                {group.lantai.toUpperCase()}
              </Text>
            )}
          </div>
        </td>
      </tr>

      {/* Item-item BQ di bawah header grup */}
      {group.items.map((item) => {
        const isMatchedThisSpb = item.matchedSpbNo === currentNoSpb;
        const bqTag = resolveBqColumnTag(item);

        return (
          <tr
            key={item.bqId}
            data-testid={`bq-compare-row-${item.bqId}`}
            style={{
              background: isMatchedThisSpb ? isCurrentHighlightBg : undefined,
              borderBottom: `1px solid ${token.colorBorderSecondary}`,
              boxShadow: isMatchedThisSpb
                ? `inset 4px 0 0 ${isCurrentAccent}`
                : undefined,
            }}
          >
            <td style={{ padding: "10px 18px", verticalAlign: "middle" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <Text style={{ fontSize: 13.5 }}>{item.namaPekerjaan}</Text>
                {item.qty !== null && (
                  <Text
                    type="secondary"
                    className="font-mono-num"
                    style={{ fontSize: 11.5 }}
                  >
                    Qty BQ: {formatNumber(item.qty)} {item.satuan ?? ""}
                  </Text>
                )}
              </div>
            </td>

            {/* Kolom BQ */}
            <td
              style={{
                padding: "10px 12px",
                textAlign: "center",
                verticalAlign: "middle",
              }}
            >
              {bqTag ? (
                <Tag
                  color={bqTag.color}
                  style={{ margin: 0, fontWeight: 700, borderRadius: 6 }}
                >
                  {bqTag.label}
                </Tag>
              ) : null}
            </td>

            {/* Kolom ACCTUAL — sengaja dikosongkan dulu sesuai permintaan */}
            <td
              data-testid={`bq-actual-cell-${item.bqId}`}
              style={{
                padding: "10px 12px",
                textAlign: "center",
                verticalAlign: "middle",
              }}
            />

            {/* Kolom SUMBER SPB */}
            <td
              style={{
                padding: "10px 14px",
                textAlign: "center",
                verticalAlign: "middle",
              }}
            >
              {item.matchedSpbNo ? (
                isMatchedThisSpb ? (
                  <Tag
                    color="green"
                    className="font-mono-num"
                    style={{ margin: 0, fontWeight: 700, borderRadius: 6 }}
                  >
                    SPB {item.matchedSpbNo}
                  </Tag>
                ) : (
                  <Button
                    type="link"
                    size="small"
                    className="font-mono-num"
                    style={{ padding: 0, height: "auto", fontWeight: 700 }}
                    onClick={() =>
                      onOpenSpb(item.matchedSpbNo!, item.matchedSpbTitle)
                    }
                  >
                    SPB {item.matchedSpbNo}
                  </Button>
                )
              ) : null}
            </td>
          </tr>
        );
      })}
    </>
  );
}
