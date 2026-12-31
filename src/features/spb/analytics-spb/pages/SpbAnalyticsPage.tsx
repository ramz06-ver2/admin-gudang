import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGetIdentity } from "@refinedev/core";
import {
  Button,
  Card,
  Col,
  Empty,
  Row,
  Space,
  Spin,
  Tag,
  Typography,
  theme,
} from "antd";
import {
  ArrowLeftOutlined,
  BarChartOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  LineChartOutlined,
  ReloadOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons";
import {
  AUTH_CHANGED_EVENT,
  getStoredUser,
} from "../../../../app/providers/authProvider";
import { canAccessSpbAnalytics } from "../../../../app/providers/accessControlProvider";
import { HttpErrorView } from "../../../../shared/components/HttpErrorView";
import { formatNumber } from "../../../../shared/lib/format";
import type { UserRole } from "../../../../shared/types";
import { invalidateSpbStatusCache } from "../../shared/spbStatusCache";
import { useSpbAnalytics } from "../useSpbAnalytics";
import { SpbBarChart } from "../components/SpbbarChart";
import { SpbTimelineChart } from "../components/SpbTimelineChart";

const { Title, Text } = Typography;

interface KpiItem {
  key: string;
  label: string;
  value: number;
  sublabel: string;
  accent: string;
  bgTint: string;
  icon: JSX.Element;
}

export default function SpbAnalyticsPage() {
  const navigate = useNavigate();
  const { token } = theme.useToken();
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

  const { data, isLoading, isFetching, error, refetch } = useSpbAnalytics({
    enabled: hasAccess,
  });

  if (!hasAccess) {
    return (
      <HttpErrorView
        status={403}
        context="SpbAnalyticsPage:AccessDenied"
        onBack={() => navigate("/monitoring-spb")}
      />
    );
  }

  if (isLoading) {
    return (
      <div style={{ textAlign: "center", padding: 72 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <HttpErrorView
        error={error}
        context="SpbAnalyticsPage"
        onBack={() => navigate("/monitoring-spb")}
      />
    );
  }

  if (!data) return null;

  const totalPo = data.itemsWithPoNotArrived + data.itemsArrived;
  const pct = (part: number) =>
    data.totalItems > 0 ? `${((part / data.totalItems) * 100).toFixed(1)}%` : "0.0%";

  const handleRefresh = () => {
    invalidateSpbStatusCache();
    void refetch();
  };

  const kpiItems: KpiItem[] = [
    {
      key: "diajukan",
      label: "Barang Diajukan",
      value: data.itemsNotPo,
      sublabel: `${pct(data.itemsNotPo)} belum PO`,
      accent: "#f59e0b",
      bgTint: "rgba(245, 158, 11, 0.14)",
      icon: <ClockCircleOutlined />,
    },
    {
      key: "po",
      label: "Total Sudah PO",
      value: totalPo,
      sublabel: `${pct(totalPo)} dari total SPB`,
      accent: "#3b82f6",
      bgTint: "rgba(59, 130, 246, 0.14)",
      icon: <ShoppingCartOutlined />,
    },
    {
      key: "datang",
      label: "Sudah Datang",
      value: data.itemsArrived,
      sublabel: `${pct(data.itemsArrived)} telah diterima`,
      accent: "#22c55e",
      bgTint: "rgba(34, 197, 94, 0.14)",
      icon: <CheckCircleOutlined />,
    },
    {
      key: "total",
      label: "Total Barang SPB",
      value: data.totalItems,
      sublabel: `${data.arrivalShipmentCount} Surat Jalan tercatat`,
      accent: "#8b5cf6",
      bgTint: "rgba(139, 92, 246, 0.14)",
      icon: <FileTextOutlined />,
    },
  ];

  const cardShellStyle: React.CSSProperties = {
    borderRadius: 16,
    background: token.colorBgContainer,
    border: `1px solid ${token.colorBorderSecondary}`,
    boxShadow: token.boxShadowTertiary,
  };

  return (
    <div style={{ maxWidth: 1180, margin: "0 auto", paddingBottom: 48 }}>
      {/* Hero Header Banner */}
      <div
        style={{
          marginBottom: 20,
          padding: "20px 24px",
          borderRadius: 18,
          background: token.colorBgContainer,
          border: `1px solid ${token.colorBorderSecondary}`,
          boxShadow: token.boxShadowTertiary,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Button
            type="text"
            size="large"
            aria-label="Kembali ke Monitoring SPB"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/monitoring-spb")}
            style={{ borderRadius: 10 }}
          />
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 14,
              background: "linear-gradient(135deg, #38bdf8 0%, #2563eb 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              fontSize: 22,
              boxShadow: "0 8px 20px rgba(37, 99, 235, 0.28)",
              flexShrink: 0,
            }}
          >
            <BarChartOutlined />
          </div>
          <div>
            <Title level={3} style={{ margin: 0, lineHeight: 1.25 }}>
              Analitik Monitoring SPB
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Ringkasan status pengajuan, PO, dan riwayat kedatangan Surat Jalan
            </Text>
          </div>
        </div>

        <Space size={8} wrap>
          <Tag
            color="blue"
            className="font-mono-num"
            style={{ margin: 0, padding: "4px 10px", borderRadius: 999, fontWeight: 600 }}
          >
            PO {pct(totalPo)}
          </Tag>
          <Tag
            color="green"
            className="font-mono-num"
            style={{ margin: 0, padding: "4px 10px", borderRadius: 999, fontWeight: 600 }}
          >
            Datang {pct(data.itemsArrived)}
          </Tag>
          <Button
            icon={<ReloadOutlined />}
            loading={isFetching}
            onClick={handleRefresh}
            style={{ borderRadius: 10 }}
          >
            Refresh
          </Button>
        </Space>
      </div>

      {/* 4 Modern KPI Stat Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 22 }}>
        {kpiItems.map((item) => (
          <Col xs={12} md={6} key={item.key}>
            <div
              className="spb-analytics-kpi-card"
              style={{
                ...cardShellStyle,
                padding: "18px 20px",
                borderTop: `3px solid ${item.accent}`,
                height: "100%",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 12,
                }}
              >
                <Text
                  type="secondary"
                  style={{ fontSize: 12.5, fontWeight: 600 }}
                >
                  {item.label}
                </Text>
                <span
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 10,
                    background: item.bgTint,
                    color: item.accent,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 16,
                  }}
                >
                  {item.icon}
                </span>
              </div>
              <div
                className="font-mono-num"
                style={{
                  fontSize: 28,
                  fontWeight: 800,
                  lineHeight: 1.15,
                  color: item.accent,
                  marginBottom: 6,
                }}
              >
                {formatNumber(item.value)}
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {item.sublabel}
              </Text>
            </div>
          </Col>
        ))}
      </Row>

      {/* DIAGRAM BATANG */}
      <Card
        variant="borderless"
        style={{ ...cardShellStyle, marginBottom: 22 }}
        styles={{
          header: {
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            padding: "14px 20px",
          },
          body: { padding: 16 },
        }}
        title={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <Space size={10}>
              <BarChartOutlined style={{ color: "#f59e0b", fontSize: 17 }} />
              <span style={{ fontWeight: 700 }}>Distribusi Barang SPB</span>
            </Space>
            <Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}>
              Perbandingan jumlah item pada tahap Diajukan, Sudah PO, dan Sudah Datang
            </Text>
          </div>
        }
      >
        {data.totalItems === 0 ? (
          <Empty description="Belum ada data SPB" />
        ) : (
          <SpbBarChart data={data.barData} height={340} />
        )}
      </Card>

      {/* GRAFIK GARIS TIMELINE */}
      <Card
        variant="borderless"
        style={cardShellStyle}
        styles={{
          header: {
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
            padding: "14px 20px",
          },
          body: { padding: 16 },
        }}
        title={
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 8,
            }}
          >
            <Space size={10}>
              <LineChartOutlined style={{ color: "#38bdf8", fontSize: 17 }} />
              <span style={{ fontWeight: 700 }}>
                Timeline SPB Terkirim &amp; Barang Datang
              </span>
              {data.arrivalShipmentCount > 0 && (
                <Tag
                  color="magenta"
                  className="font-mono-num"
                  style={{ margin: 0, borderRadius: 999, fontSize: 11.5 }}
                >
                  {data.arrivalShipmentCount} Surat Jalan
                </Tag>
              )}
            </Space>
            <Text type="secondary" style={{ fontSize: 12, fontWeight: 400 }}>
              Kedatangan dihitung tepat berdasarkan tanggal Surat Jalan aktual
            </Text>
          </div>
        }
      >
        {data.lineData.length === 0 ? (
          <Empty description="Belum ada data timeline" />
        ) : (
          <SpbTimelineChart data={data.lineData} height={430} />
        )}
      </Card>
    </div>
  );
}
