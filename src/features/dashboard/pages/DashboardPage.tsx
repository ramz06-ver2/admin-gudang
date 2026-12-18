import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button, Col, Row, Space, Typography, theme } from "antd";
import {
  AppstoreOutlined,
  ArrowDownOutlined,
  ArrowUpOutlined,
  DashboardOutlined,
  FileTextOutlined,
  InboxOutlined,
} from "@ant-design/icons";
import { SetupWizard } from "../../stock-out/components/SetupWizard";
import { QuickEntryPanel } from "../components/QuickPanel";
import { StatCard } from "../components/StatCard";
import { StockTable } from "../components/StockTable";
import { StockExitList } from "../components/StockExitList";
import { StockInChart } from "../components/StockInChart";
import { useEntryFlow } from "../../stock-out/hooks/useEntryFlow";
import { useProducts } from "../../products/useProducts";
import { useStockExits } from "../../stock-out/useStockExits";
import { useDashboardStats } from "../useDashboardStats";
import { useKeyboardShortcut } from "../../../shared/hooks/useKeyboardShortcut";
import { formatFullDate } from "../../../shared/lib/format";
import { COLORS } from "../../../shared/lib/constants";

const { Title, Text } = Typography;

export default function DashboardPage() {
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const { products, isLoading: isLoadingProducts } = useProducts();
  const { stats, isLoading: isLoadingStats } = useDashboardStats();

  const materialProducts = products.filter((p) => p.category === "Material");
  const { exits, isLoading: isLoadingExits } = useStockExits({ onlyToday: true });
  const flow = useEntryFlow();

  // Pintasan keyboard Alt+M untuk membuka wizard pengeluaran barang
  useKeyboardShortcut({
    key: "m",
    altKey: true,
    ignoreInputs: true,
    enabled: !flow.wizardOpen,
    handler: () => flow.openWizard(),
  });

  useEffect(() => {
    if (flow.isReady && flow.person && flow.workplace) {
      const personName = encodeURIComponent(flow.person.name);
      const workplaceName = encodeURIComponent(flow.workplace.name);
      flow.resetSession();
      navigate(`/entry?person=${personName}&workplace=${workplaceName}`);
    }
  }, [flow, navigate]);

  return (
    <div style={{ maxWidth: 1240, margin: "0 auto", paddingBottom: 36 }}>
      <SetupWizard
        open={flow.wizardOpen}
        step={flow.step === "done" ? "person" : (flow.step as "person" | "workplace")}
        title={flow.currentWizardData?.title ?? ""}
        placeholder={flow.currentWizardData?.placeholder ?? ""}
        options={flow.currentWizardData?.options ?? []}
        onSelect={flow.selectWizardValue}
        onBack={flow.step !== "person" ? flow.backWizard : undefined}
        onClose={() => flow.closeWizard()}
      />

      {/* Hero Header Banner */}
      <div
        style={{
          marginBottom: 20,
          padding: "20px 22px",
          borderRadius: 16,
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
          <div
            style={{
              width: 46,
              height: 46,
              borderRadius: 12,
              background: "linear-gradient(135deg, #1677ff 0%, #0958d9 100%)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 21,
              boxShadow: "0 6px 16px rgba(22, 119, 255, 0.28)",
              flexShrink: 0,
            }}
          >
            <DashboardOutlined />
          </div>
          <div>
            <Title level={3} style={{ margin: 0, lineHeight: 1.25 }}>
              Dashboard
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Ringkasan operasional gudang · {formatFullDate(new Date())}
            </Text>
          </div>
        </div>

        <Space wrap size={8}>
          <Button
            icon={<FileTextOutlined />}
            onClick={() => navigate("/monitoring-spb")}
            style={{ borderRadius: 10 }}
          >
            Monitoring SPB
          </Button>
          <Button
            icon={<AppstoreOutlined />}
            onClick={() => navigate("/inventory")}
            style={{ borderRadius: 10 }}
          >
            Inventory
          </Button>
        </Space>
      </div>

      {/* Quick Entry Action Bar */}
      <QuickEntryPanel onTriggerStart={() => flow.openWizard()} />

      {/* 4 KPI Stat Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Total Barang"
            value={stats.totalProducts}
            icon={<AppstoreOutlined />}
            color={COLORS.primary}
            suffix="item"
            loading={isLoadingStats}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Total Stok"
            value={stats.totalStock}
            icon={<InboxOutlined />}
            color={COLORS.success}
            loading={isLoadingStats}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Masuk Hari Ini"
            value={stats.todayInbound}
            icon={<ArrowDownOutlined />}
            color={COLORS.warning}
            loading={isLoadingStats}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Keluar Hari Ini"
            value={stats.todayOutbound}
            icon={<ArrowUpOutlined />}
            color={COLORS.danger}
            loading={isLoadingStats}
          />
        </Col>
      </Row>

      {/* Main Operational Row: Stok Persediaan + Barang Keluar Hari Ini */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} lg={15}>
          <StockTable products={materialProducts} loading={isLoadingProducts} />
        </Col>
        <Col xs={24} lg={9}>
          <StockExitList exits={exits} loading={isLoadingExits} />
        </Col>
      </Row>

      {/* Full-Width 30-Day Inbound Trend Chart (tanpa bagian Stok Menipis) */}
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <StockInChart />
        </Col>
      </Row>
    </div>
  );
}
