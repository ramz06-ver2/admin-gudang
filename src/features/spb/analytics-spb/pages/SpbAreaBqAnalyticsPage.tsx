// src/features/spb/analytics-spb/pages/SpbAreaBqAnalyticsPage.tsx
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useGetIdentity } from "@refinedev/core";
import dayjs from "dayjs";
import {
  Button,
  Card,
  Col,
  Empty,
  Grid,
  Input,
  Progress,
  Row,
  Segmented,
  Space,
  Spin,
  Tag,
  Typography,
  theme,
} from "antd";
import {
  ArrowLeftOutlined,
  DatabaseOutlined,
  DownOutlined,
  ReloadOutlined,
  RobotOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  AUTH_CHANGED_EVENT,
  getStoredUser,
} from "../../../../app/providers/authProvider";
import { canAccessSpbAnalytics } from "../../../../app/providers/accessControlProvider";
import { HttpErrorView } from "../../../../shared/components/HttpErrorView";
import { AppHttpError } from "../../../../shared/lib/httpError";
import { formatNumber } from "../../../../shared/lib/format";
import { matchesSmartQuery } from "../../../../shared/lib/smartSearch";
import type { UserRole } from "../../../../shared/types";
import {
  CANONICAL_BUILDINGS,
  FALLBACK_ZONE_THEME,
} from "../../../work-progress/constants";
import { useBqCoverage } from "../useBqCoverage";
import type {
  MatchedBqItemDetail,
  WorkSectionCoverage,
} from "../utils/spbBqMatcher";

const { Title, Text } = Typography;

type SectionViewMode = "semua" | "sudah_spb" | "belum_spb";

const CACHE_SOURCE_LABEL: Record<string, string> = {
  memory: "Cache L1",
  indexeddb: "Cache L2",
  network: "Live DB",
};

interface BqComparisonGroup {
  key: string;
  bagian: string;
  subBagian: string;
  jenis: string;
  subJenis: string;
  lantai: string;
  items: MatchedBqItemDetail[];
}

const resolveCategoryColor = (category: string): string => {
  const norm = category.trim().toUpperCase();
  if (norm === "INSTALASI") return "blue";
  if (norm === "ARMATURE") return "purple";
  if (norm === "MATERIAL UTAMA") return "cyan";
  if (norm === "MATERIAL BANTU") return "gold";
  if (norm === "ALAT KERJA") return "orange";
  if (norm === "OFFICE") return "geekblue";
  return "default";
};

const resolveStatusColumnTag = (item: MatchedBqItemDetail) => {
  if (item.status !== "sudah_spb") {
    return null;
  }
  if (item.matchedArrived) {
    const bqQty = Number(item.qty ?? 0);
    const arrQty = Number(item.matchedQtyArr ?? item.matchedQtyReq ?? 0);
    if (bqQty > 0 && arrQty > 0) {
      if (arrQty >= bqQty) {
        return { label: "CUKUP", color: "green" };
      }
      return { label: "KURANG", color: "warning" };
    }
    return { label: "SUDAH DATANG", color: "green" };
  }
  if (item.matchedHasPo) {
    return { label: "BELUM DATANG", color: "processing" };
  }
  return { label: "BELUM PO", color: "warning" };
};

const resolveStatusJumlahText = (item: MatchedBqItemDetail): string => {
  if (item.status !== "sudah_spb") return "-";

  const statusLabel = item.matchedArrived
    ? "sudah datang"
    : item.matchedHasPo
      ? "sudah po"
      : "sudah spb";

  const rawQty = item.matchedArrived
    ? (item.matchedQtyArr ?? item.matchedQtyReq)
    : item.matchedQtyReq;
  const qty = rawQty !== null && rawQty !== undefined ? Number(rawQty) : null;
  const unit = (item.matchedSpbUnit || item.satuan || "").trim();

  if (qty !== null && Number.isFinite(qty) && qty > 0) {
    return `${formatNumber(qty)}${unit ? ` ${unit}` : ""} ${statusLabel}`;
  }
  return statusLabel;
};

const getGroupHeaderFlags = (
  group: BqComparisonGroup,
  prevGroup: BqComparisonGroup | null,
) => {
  const showBagian = !prevGroup || prevGroup.bagian !== group.bagian;
  const showSubBagian =
    Boolean(group.subBagian) &&
    (showBagian || prevGroup?.subBagian !== group.subBagian);
  const showJenis =
    Boolean(group.jenis) &&
    (showSubBagian || showBagian || prevGroup?.jenis !== group.jenis);
  const showSubJenis =
    Boolean(group.subJenis) &&
    (showJenis || showSubBagian || showBagian || prevGroup?.subJenis !== group.subJenis);
  const showLantai =
    Boolean(group.lantai) &&
    (showSubJenis ||
      showJenis ||
      showSubBagian ||
      showBagian ||
      prevGroup?.lantai !== group.lantai);

  return { showBagian, showSubBagian, showJenis, showSubJenis, showLantai };
};

export default function SpbAreaBqAnalyticsPage() {
  const { zoneKey: rawZoneKey } = useParams<{ zoneKey: string }>();
  const zoneKey = decodeURIComponent(rawZoneKey ?? "").trim().toLowerCase();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const screens = Grid.useBreakpoint();
  const isMobile = screens.md === false;

  const { data: identity } = useGetIdentity<{ role: UserRole }>();
  const [stored, setStored] = useState(() => getStoredUser());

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

  const {
    snapshot,
    cacheSource,
    isStale,
    isLoading,
    isFetching,
    error,
    forceRefresh,
  } = useBqCoverage({ enabled: hasAccess });

  const [selectedSectionName, setSelectedSectionName] = useState<string>("");
  const [viewMode, setViewMode] = useState<SectionViewMode>("semua");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [expandedBqIds, setExpandedBqIds] = useState<Set<string>>(() => new Set());

  const toggleExpandedBq = (bqId: string | number) => {
    const key = String(bqId);
    setExpandedBqIds((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const activeZone = useMemo(
    () => snapshot?.zones.find((z) => z.zoneKey === zoneKey) ?? null,
    [snapshot, zoneKey],
  );

  const canonicalZoneCfg = useMemo(
    () => CANONICAL_BUILDINGS.find((b) => b.key === zoneKey) ?? null,
    [zoneKey],
  );

  useEffect(() => {
    setViewMode("semua");
    setSearchTerm("");
    setExpandedBqIds(new Set());
  }, [zoneKey]);

  useEffect(() => {
    if (!activeZone || activeZone.sections.length === 0) {
      setSelectedSectionName("");
      return;
    }
    const stillExists = activeZone.sections.some(
      (s) => s.sectionName === selectedSectionName,
    );
    if (!stillExists) {
      setSelectedSectionName(activeZone.sections[0].sectionName);
    }
  }, [activeZone, selectedSectionName]);

  const activeSection: WorkSectionCoverage | null = useMemo(() => {
    if (!activeZone) return null;
    return (
      activeZone.sections.find((s) => s.sectionName === selectedSectionName) ??
      activeZone.sections[0] ??
      null
    );
  }, [activeZone, selectedSectionName]);

  // Kelompokkan item BQ berdasarkan hierarki (Bagian, Sub/Jenis, Lantai) sesuai tampilan detail BQ
  const groupedBqItems = useMemo<BqComparisonGroup[]>(() => {
    if (!activeSection) return [];
    const filtered = activeSection.items.filter((it) => {
      if (viewMode === "sudah_spb" && it.status !== "sudah_spb") return false;
      if (viewMode === "belum_spb" && it.status !== "belum_spb") return false;
      return matchesSmartQuery(
        [
          it.bagianPekerjaan,
          it.subBagianPekerjaan,
          it.jenisPekerjaan,
          it.subJenisPekerjaan,
          it.lantai,
          it.namaPekerjaan,
          it.matchedSpbNo ? `SPB ${it.matchedSpbNo}` : "",
          it.matchedSpbNo ?? "",
          it.matchedSpbTitle ?? "",
          it.matchedSpbCategory ?? "",
          it.bqCategory,
        ],
        searchTerm,
      );
    });

    const map = new Map<string, BqComparisonGroup>();
    for (const item of filtered) {
      const bagian = (item.bagianPekerjaan || activeSection.sectionName || "-").trim();
      const subBagian = (item.subBagianPekerjaan ?? "").trim();
      const jenis = (item.jenisPekerjaan ?? "").trim();
      const subJenis = (item.subJenisPekerjaan ?? "").trim();
      const lantai = (item.lantai ?? "").trim();
      const key = `${bagian}||${subBagian}||${jenis}||${subJenis}||${lantai}`;

      const existing = map.get(key);
      if (existing) {
        existing.items.push(item);
      } else {
        map.set(key, { key, bagian, subBagian, jenis, subJenis, lantai, items: [item] });
      }
    }

    return Array.from(map.values()).map((g) => ({
      ...g,
      items: [...g.items].sort((a, b) =>
        String(a.bqId).localeCompare(String(b.bqId), undefined, {
          numeric: true,
        }),
      ),
    }));
  }, [activeSection, searchTerm, viewMode]);

  if (!hasAccess) {
    return (
      <HttpErrorView
        status={403}
        context="SpbAreaBqAnalyticsPage:AccessDenied"
        onBack={() => navigate("/monitoring-spb")}
      />
    );
  }

  if (isLoading) {
    return (
      <div style={{ textAlign: "center", padding: 64 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <HttpErrorView
        error={error}
        context="SpbAreaBqAnalyticsPage"
        onRetry={() => void forceRefresh()}
        onBack={() => navigate("/monitoring-spb")}
      />
    );
  }

  if (!activeZone) {
    if (!canonicalZoneCfg) {
      return (
        <HttpErrorView
          status={404}
          context={`SpbAreaBqAnalyticsPage:ZoneNotFound:${zoneKey}`}
          onBack={() => navigate("/monitoring-spb")}
        />
      );
    }

    if ((snapshot?.totalBqItems ?? 0) === 0) {
      const rlsHintError = new AppHttpError(
        403,
        "Tabel public.progress_pekerjaan mengembalikan 0 baris untuk sesi ini. Jalankan migrasi supabase/migrations/20261230_allow_progress_pekerjaan_rls.sql di Supabase SQL Editor agar Superuser memiliki izin SELECT.",
        {
          context: `SpbAreaBqAnalyticsPage:EmptyBqRowsOrRls:${zoneKey}`,
          code: "RLS_EMPTY_BQ",
        },
      );
      return (
        <HttpErrorView
          status={403}
          error={rlsHintError}
          context={`SpbAreaBqAnalyticsPage:EmptyBqRowsOrRls:${zoneKey}`}
          onRetry={() => void forceRefresh()}
          onBack={() => navigate("/monitoring-spb")}
        />
      );
    }

    return (
      <HttpErrorView
        status={404}
        context={`SpbAreaBqAnalyticsPage:ZoneNotFound:${zoneKey}`}
        onBack={() => navigate("/monitoring-spb")}
      />
    );
  }

  const zoneCfg = CANONICAL_BUILDINGS.find((b) => b.key === activeZone.zoneKey);
  const zonePalette = zoneCfg?.theme ?? FALLBACK_ZONE_THEME;
  const aiAccuracy = snapshot?.aiAccuracyPercent ?? 0;
  const aiAccuracyColor =
    aiAccuracy >= 85 ? "green" : aiAccuracy >= 75 ? "blue" : "gold";

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", paddingBottom: 40 }}>
      {/* Header tunggal per area */}
      <div
        style={{
          marginBottom: 14,
          padding: "16px 20px",
          borderRadius: 16,
          background: token.colorBgContainer,
          border: `1px solid ${token.colorBorderSecondary}`,
          boxShadow: token.boxShadowTertiary,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Button
            type="text"
            size="large"
            icon={<ArrowLeftOutlined />}
            aria-label="Kembali ke Monitoring SPB"
            onClick={() => navigate("/monitoring-spb")}
            style={{ borderRadius: 10 }}
          />
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: zonePalette.bg,
              border: `1.5px solid ${zonePalette.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: 15,
              color: zonePalette.accent,
              flexShrink: 0,
            }}
          >
            {activeZone.zoneName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <Title level={3} style={{ margin: 0, lineHeight: 1.2 }}>
              {activeZone.zoneName}
            </Title>
            <Text type="secondary" style={{ fontSize: 12.5 }}>
              Cakupan SPB vs BQ — {activeZone.totalBqItems} item BQ ({activeZone.coveragePercent.toFixed(1)}% sudah di-SPB)
            </Text>
          </div>
        </div>

        <Space size={8} wrap>
          <div
            data-testid="ai-accuracy-banner"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "5px 12px",
              borderRadius: 999,
              background: token.colorFillAlter,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <RobotOutlined style={{ color: token.colorPrimary, fontSize: 14 }} />
            <Text style={{ fontSize: 12.5, fontWeight: 600 }}>Akurasi AI</Text>
            <Tag
              color={aiAccuracyColor}
              data-testid="ai-accuracy-value"
              className="font-mono-num"
              style={{
                margin: 0,
                borderRadius: 999,
                fontWeight: 700,
                fontSize: 12,
              }}
            >
              {aiAccuracy.toFixed(1)}%
            </Tag>
          </div>
          {cacheSource && snapshot && (
            <Tag
              icon={<DatabaseOutlined />}
              color={isStale ? "warning" : "cyan"}
              style={{ margin: 0, borderRadius: 8, padding: "3px 9px" }}
            >
              {CACHE_SOURCE_LABEL[cacheSource] ?? cacheSource} ·{" "}
              {dayjs(snapshot.savedAt).format("HH:mm")}
            </Tag>
          )}
          <Button
            size="small"
            icon={<ReloadOutlined />}
            loading={isFetching}
            onClick={() => void forceRefresh()}
            style={{ borderRadius: 8, height: 30 }}
          >
            Refresh
          </Button>
        </Space>
      </div>

      {/* Ringkasan KPI ringkas */}
      <Row gutter={[12, 12]} style={{ marginBottom: 14 }}>
        <Col xs={12} md={6}>
          <div
            style={{
              padding: "13px 16px",
              borderRadius: 12,
              background: token.colorBgContainer,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Text type="secondary" style={{ fontSize: 12 }}>
              Total Item BQ
            </Text>
            <div
              className="font-mono-num"
              style={{ fontSize: 22, fontWeight: 700, color: token.colorText }}
            >
              {formatNumber(activeZone.totalBqItems)}
            </div>
          </div>
        </Col>
        <Col xs={12} md={6}>
          <div
            style={{
              padding: "13px 16px",
              borderRadius: 12,
              background: token.colorBgContainer,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Text type="secondary" style={{ fontSize: 12 }}>
              Sudah di-SPB
            </Text>
            <div
              className="font-mono-num"
              style={{ fontSize: 22, fontWeight: 700, color: token.colorPrimary }}
            >
              {formatNumber(activeZone.spbCoveredItems)}{" "}
              <span style={{ fontSize: 13, fontWeight: 600, opacity: 0.85 }}>
                ({activeZone.coveragePercent.toFixed(1)}%)
              </span>
            </div>
          </div>
        </Col>
        <Col xs={12} md={6}>
          <div
            style={{
              padding: "13px 16px",
              borderRadius: 12,
              background: token.colorBgContainer,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Text type="secondary" style={{ fontSize: 12 }}>
              Material PO
            </Text>
            <div
              className="font-mono-num"
              style={{ fontSize: 22, fontWeight: 700, color: token.colorInfo }}
            >
              {formatNumber(activeZone.poCoveredItems)}
            </div>
          </div>
        </Col>
        <Col xs={12} md={6}>
          <div
            style={{
              padding: "13px 16px",
              borderRadius: 12,
              background: token.colorBgContainer,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Text type="secondary" style={{ fontSize: 12 }}>
              Material On Site
            </Text>
            <div
              className="font-mono-num"
              style={{ fontSize: 22, fontWeight: 700, color: token.colorSuccess }}
            >
              {formatNumber(activeZone.arrivedItems)}
            </div>
          </div>
        </Col>
      </Row>

      {/* Jenis Pekerjaan */}
      <Card
        variant="borderless"
        title="Jenis Pekerjaan"
        styles={{
          header: { padding: "10px 18px", minHeight: 44 },
          body: { padding: 14 },
        }}
        style={{
          borderRadius: 16,
          background: token.colorBgContainer,
          border: `1px solid ${token.colorBorderSecondary}`,
          boxShadow: token.boxShadowTertiary,
          marginBottom: 14,
        }}
      >
        <Row gutter={[10, 10]}>
          {activeZone.sections.map((sec) => {
            const isSelected = activeSection?.sectionName === sec.sectionName;
            return (
              <Col xs={24} sm={12} lg={8} key={sec.sectionName}>
                <button
                  type="button"
                  data-testid={`work-section-btn-${sec.sectionName}`}
                  onClick={() => {
                    setSelectedSectionName(sec.sectionName);
                    setViewMode("semua");
                    setSearchTerm("");
                    setExpandedBqIds(new Set());
                  }}
                  style={{
                    width: "100%",
                    textAlign: "left",
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: isSelected
                      ? token.colorPrimaryBg
                      : token.colorFillAlter,
                    border: `1.5px solid ${
                      isSelected ? token.colorPrimary : token.colorBorderSecondary
                    }`,
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 8,
                      marginBottom: 6,
                    }}
                  >
                    <Text
                      strong
                      style={{
                        fontSize: 12.5,
                        color: isSelected ? token.colorPrimary : token.colorText,
                        lineHeight: 1.3,
                      }}
                    >
                      {sec.sectionName}
                    </Text>
                    <Tag
                      color={
                        sec.coveragePercent >= 70
                          ? "green"
                          : sec.coveragePercent > 0
                            ? "blue"
                            : "default"
                      }
                      className="font-mono-num"
                      style={{ margin: 0, fontWeight: 700, borderRadius: 6 }}
                    >
                      {sec.coveragePercent.toFixed(1)}%
                    </Tag>
                  </div>

                  <Progress
                    percent={sec.coveragePercent}
                    showInfo={false}
                    size="small"
                    strokeColor={
                      sec.coveragePercent >= 70
                        ? token.colorSuccess
                        : token.colorPrimary
                    }
                    style={{ marginBottom: 5 }}
                  />

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 6,
                      fontSize: 11,
                      color: token.colorTextSecondary,
                    }}
                  >
                    <span>
                      {sec.spbCoveredItems}/{sec.totalBqItems} item di-SPB
                    </span>
                    <span>
                      Material PO: {sec.poCoveredItems} · Material On Site:{" "}
                      {sec.arrivedItems}
                    </span>
                  </div>
                </button>
              </Col>
            );
          })}
        </Row>
      </Card>

      {/* Konten Jenis Pekerjaan Terpilih */}
      {activeSection && (
        <Card
          variant="borderless"
          styles={{
            header: { padding: "12px 18px", minHeight: 48 },
            body: { padding: 16 },
          }}
          title={
            <Space wrap>
              <span>{activeSection.sectionName}</span>
              <Tag color="blue" className="font-mono-num" style={{ margin: 0 }}>
                {activeSection.coveragePercent.toFixed(1)}% Sudah di-SPB
              </Tag>
            </Space>
          }
          style={{
            borderRadius: 16,
            background: token.colorBgContainer,
            border: `1px solid ${token.colorBorderSecondary}`,
            boxShadow: token.boxShadowTertiary,
          }}
        >
          <div
            style={{
              marginBottom: 14,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
            }}
          >
            <Input
              allowClear
              prefix={<SearchOutlined style={{ color: token.colorTextTertiary }} />}
              placeholder="Cari item BQ, lantai, atau nomor SPB..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: 290, maxWidth: "100%" }}
            />
            <Segmented<SectionViewMode>
              value={viewMode}
              onChange={(val) => setViewMode(val)}
              options={[
                {
                  label: `Semua (${activeSection.totalBqItems})`,
                  value: "semua",
                },
                {
                  label: `Sudah SPB (${activeSection.spbCoveredItems})`,
                  value: "sudah_spb",
                },
                {
                  label: `Belum SPB (${activeSection.belumSpbItems})`,
                  value: "belum_spb",
                },
              ]}
            />
          </div>

          {/* Tabel Perbandingan BQ Terkelompok (Semua / Sudah SPB / Belum SPB) */}
          <div
            data-testid="area-bq-comparison-view"
            style={{
              borderRadius: 14,
              border: `1px solid ${token.colorBorderSecondary}`,
              overflow: "hidden",
            }}
          >
            {groupedBqItems.length === 0 ? (
              <div style={{ padding: 32 }}>
                <Empty
                  description={
                    viewMode === "belum_spb"
                      ? "Semua item BQ pada filter ini sudah terhubung dengan SPB."
                      : "Tidak ada item BQ yang cocok dengan filter ini."
                  }
                />
              </div>
            ) : isMobile ? (
              <div data-testid="area-bq-mobile-list">
                {groupedBqItems.map((group, idx) => (
                  <MobileBqGroupSection
                    key={group.key}
                    group={group}
                    prevGroup={idx > 0 ? groupedBqItems[idx - 1] : null}
                    expandedIds={expandedBqIds}
                    onToggle={toggleExpandedBq}
                    token={token}
                  />
                ))}
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    minWidth: 820,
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
                          width: 130,
                          textAlign: "center",
                          padding: "12px 12px",
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: token.colorTextSecondary,
                        }}
                      >
                        STATUS
                      </th>
                      <th
                        style={{
                          width: 120,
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
                          width: 110,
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
                          width: 125,
                          textAlign: "center",
                          padding: "12px 12px",
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: token.colorTextSecondary,
                        }}
                      >
                        KATEGORI
                      </th>
                      <th
                        style={{
                          width: 170,
                          textAlign: "center",
                          padding: "12px 14px",
                          fontSize: 12.5,
                          fontWeight: 700,
                          color: token.colorTextSecondary,
                        }}
                      >
                        STATUS JUMLAH
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {groupedBqItems.map((group, idx) => (
                      <BqGroupSection
                        key={group.key}
                        group={group}
                        prevGroup={idx > 0 ? groupedBqItems[idx - 1] : null}
                        token={token}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}

function BqGroupHeaderLines({
  group,
  prevGroup,
  token,
}: {
  group: BqComparisonGroup;
  prevGroup: BqComparisonGroup | null;
  token: ReturnType<typeof theme.useToken>["token"];
}) {
  const { showBagian, showSubBagian, showJenis, showSubJenis, showLantai } =
    getGroupHeaderFlags(group, prevGroup);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {showBagian && (
        <Text strong style={{ fontSize: 13, color: token.colorPrimary }}>
          {group.bagian.toUpperCase()}
        </Text>
      )}
      {showSubBagian && (
        <Text style={{ fontSize: 12.5, fontWeight: 700, color: token.colorText }}>
          {group.subBagian.toUpperCase()}
        </Text>
      )}
      {showJenis && (
        <Text style={{ fontSize: 12.5, fontWeight: 600, color: token.colorText }}>
          {group.jenis.toUpperCase()}
        </Text>
      )}
      {showSubJenis && (
        <Text style={{ fontSize: 12, fontWeight: 600, color: token.colorText }}>
          {group.subJenis.toUpperCase()}
        </Text>
      )}
      {showLantai && (
        <Text type="secondary" style={{ fontSize: 12, fontWeight: 500 }}>
          {group.lantai.toUpperCase()}
        </Text>
      )}
    </div>
  );
}

function MobileBqGroupSection({
  group,
  prevGroup,
  expandedIds,
  onToggle,
  token,
}: {
  group: BqComparisonGroup;
  prevGroup: BqComparisonGroup | null;
  expandedIds: Set<string>;
  onToggle: (bqId: string | number) => void;
  token: ReturnType<typeof theme.useToken>["token"];
}) {
  return (
    <div data-testid="bq-section-group">
      <div
        style={{
          padding: "11px 14px",
          background: token.colorFillQuaternary,
          borderTop: prevGroup ? `1.5px solid ${token.colorBorderSecondary}` : "none",
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <BqGroupHeaderLines group={group} prevGroup={prevGroup} token={token} />
      </div>

      {group.items.map((item) => {
        const isExpanded = expandedIds.has(String(item.bqId));
        const statusTag = resolveStatusColumnTag(item);
        const statusJumlah = resolveStatusJumlahText(item);
        const qtyText =
          item.qty !== null
            ? `${formatNumber(item.qty)} ${item.satuan ?? ""}`.trim()
            : "-";
        const category = item.matchedSpbCategory || item.bqCategory;

        return (
          <div
            key={item.bqId}
            data-testid={`bq-mobile-row-${item.bqId}`}
            style={{
              borderBottom: `1px solid ${token.colorBorderSecondary}`,
              background: token.colorBgContainer,
            }}
          >
            <button
              type="button"
              data-testid={`bq-mobile-toggle-${item.bqId}`}
              aria-expanded={isExpanded}
              onClick={() => onToggle(item.bqId)}
              style={{
                width: "100%",
                border: "none",
                background: "transparent",
                padding: "12px 14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                textAlign: "left",
                cursor: "pointer",
                color: token.colorText,
              }}
            >
              <Text
                style={{
                  fontSize: 13.5,
                  lineHeight: 1.35,
                  wordBreak: "break-word",
                  flex: 1,
                  minWidth: 0,
                }}
              >
                {item.namaPekerjaan}
              </Text>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  flexShrink: 0,
                }}
              >
                {statusTag && (
                  <Tag
                    data-testid={`bq-mobile-status-${item.bqId}`}
                    color={statusTag.color}
                    style={{
                      margin: 0,
                      fontWeight: 700,
                      borderRadius: 6,
                      fontSize: 10.5,
                      lineHeight: "18px",
                    }}
                  >
                    {statusTag.label}
                  </Tag>
                )}
                <DownOutlined
                  style={{
                    fontSize: 12,
                    color: token.colorTextTertiary,
                    transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.16s ease",
                  }}
                />
              </div>
            </button>

            {isExpanded && (
              <div
                data-testid={`bq-mobile-details-${item.bqId}`}
                style={{
                  padding: "10px 14px 12px 14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                  borderTop: `1px dashed ${token.colorBorderSecondary}`,
                  background: token.colorFillAlter,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>BQ</Text>
                  <Text className="font-mono-num" style={{ fontSize: 12.5 }}>
                    {qtyText}
                  </Text>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>Acctual</Text>
                  <Text data-testid={`bq-actual-cell-${item.bqId}`} style={{ fontSize: 12.5 }} />
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>Kategori</Text>
                  <Tag color={resolveCategoryColor(category)} style={{ margin: 0, borderRadius: 6, fontWeight: 600 }}>
                    {category}
                  </Tag>
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                  <Text type="secondary" style={{ fontSize: 12 }}>Status Jumlah</Text>
                  <Text className="font-mono-num" style={{ fontSize: 12.5, textAlign: "right" }}>
                    {statusJumlah}
                  </Text>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function BqGroupSection({
  group,
  prevGroup,
  token,
}: {
  group: BqComparisonGroup;
  prevGroup: BqComparisonGroup | null;
  token: ReturnType<typeof theme.useToken>["token"];
}) {
  return (
    <>
      {/* Baris Header Grup BQ — parent yang sama tidak diulang, sub-level tersusun ke bawah */}
      <tr
        data-testid="bq-section-group"
        style={{
          background: token.colorFillQuaternary,
          borderTop: `1.5px solid ${token.colorBorderSecondary}`,
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
        }}
      >
        <td colSpan={6} style={{ padding: "12px 18px" }}>
          <BqGroupHeaderLines group={group} prevGroup={prevGroup} token={token} />
        </td>
      </tr>

      {/* Item-item BQ di bawah header grup */}
      {group.items.map((item) => {
        const statusTag = resolveStatusColumnTag(item);
        const statusJumlah = resolveStatusJumlahText(item);
        const qtyText =
          item.qty !== null
            ? `${formatNumber(item.qty)} ${item.satuan ?? ""}`.trim()
            : "-";

        return (
          <tr
            key={item.bqId}
            data-testid={`bq-compare-row-${item.bqId}`}
            style={{
              borderBottom: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <td style={{ padding: "10px 18px", verticalAlign: "middle" }}>
              <Text style={{ fontSize: 13.5 }}>{item.namaPekerjaan}</Text>
            </td>

            {/* Kolom STATUS */}
            <td
              style={{
                padding: "10px 12px",
                textAlign: "center",
                verticalAlign: "middle",
              }}
            >
              {statusTag ? (
                <Tag
                  color={statusTag.color}
                  style={{ margin: 0, fontWeight: 700, borderRadius: 6 }}
                >
                  {statusTag.label}
                </Tag>
              ) : null}
            </td>

            {/* Kolom BQ (Qty BQ dipindahkan ke sini) */}
            <td
              data-testid={`bq-qty-cell-${item.bqId}`}
              className="font-mono-num"
              style={{
                padding: "10px 12px",
                textAlign: "center",
                verticalAlign: "middle",
                fontSize: 13,
                color: token.colorText,
              }}
            >
              {qtyText}
            </td>

            {/* Kolom ACCTUAL — sengaja dikosongkan dulu hingga tabel final_account tersedia (ANL-3) */}
            <td
              data-testid={`bq-actual-cell-${item.bqId}`}
              style={{
                padding: "10px 12px",
                textAlign: "center",
                verticalAlign: "middle",
              }}
            />

            {/* Kolom KATEGORI (prioritas public.spb.kategori, fallback klasifikasi item BQ) */}
            <td
              data-testid={`bq-kategori-cell-${item.bqId}`}
              style={{
                padding: "10px 12px",
                textAlign: "center",
                verticalAlign: "middle",
              }}
            >
              {(() => {
                const category = item.matchedSpbCategory || item.bqCategory;
                return (
                  <Tag
                    color={resolveCategoryColor(category)}
                    style={{ margin: 0, borderRadius: 6, fontWeight: 600 }}
                  >
                    {category}
                  </Tag>
                );
              })()}
            </td>

            {/* Kolom STATUS JUMLAH (paling terakhir) */}
            <td
              data-testid={`bq-status-jumlah-cell-${item.bqId}`}
              className="font-mono-num"
              style={{
                padding: "10px 14px",
                textAlign: "center",
                verticalAlign: "middle",
                fontSize: 12.5,
                color: token.colorTextSecondary,
              }}
            >
              {statusJumlah}
            </td>
          </tr>
        );
      })}
    </>
  );
}
