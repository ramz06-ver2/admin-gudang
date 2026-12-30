import { useMemo, useState } from "react";
import { Col, Row, Space, Tabs, Tag, Typography, theme } from "antd";
import {
  AppstoreOutlined,
  InboxOutlined,
  SendOutlined,
  ToolOutlined,
} from "@ant-design/icons";
import { formatFullDate, formatNumber } from "../../../shared/lib/format";
import { InventoryTable } from "../components/InventoryTable";
import { useProducts } from "../useProducts";
import { useStockExits } from "../../stock-out/useStockExits";

const { Title, Text } = Typography;

enum InventoryTabKey {
  MATERIAL = "material",
  TOOLS = "tools",
  OUTBOUND_BREAKDOWN = "outbound-breakdown",
  OUTBOUND_NON_BREAKDOWN = "outbound-non-breakdown",
}

export const InventoryPage = () => {
  const { token } = theme.useToken();
  const [activeTab, setActiveTab] = useState<string>(InventoryTabKey.MATERIAL);

  const {
    products: materials,
    isLoading: isLoadingMaterials,
    refetch: refetchMaterials,
  } = useProducts("Material");

  const {
    products: tools,
    isLoading: isLoadingTools,
    refetch: refetchTools,
  } = useProducts("Alat Bantu");

  const { exits: breakdownExits, isLoading: isLoadingBreakdown } =
    useStockExits({ breakdown: true });

  const { exits: nonBreakdownExits, isLoading: isLoadingNonBreakdown } =
    useStockExits({ breakdown: false });

  const handleRefetchAll = () => {
    refetchMaterials();
    refetchTools();
  };

  const summary = useMemo(() => {
    const totalMaterialStock = materials.reduce((s, p) => s + (p.stock || 0), 0);
    const totalToolStock = tools.reduce((s, p) => s + (p.stock || 0), 0);
    const totalExits = breakdownExits.length + nonBreakdownExits.length;
    return {
      totalItems: materials.length + tools.length,
      totalMaterialStock,
      totalToolStock,
      totalExits,
    };
  }, [materials, tools, breakdownExits.length, nonBreakdownExits.length]);

  const tabItems = [
    {
      key: InventoryTabKey.MATERIAL,
      label: (
        <Space size={6}>
          <InboxOutlined />
          <span>Stok Material</span>
          <Tag
            color={activeTab === InventoryTabKey.MATERIAL ? "blue" : "default"}
            style={{ margin: 0, borderRadius: 6, fontSize: 11, fontWeight: 600 }}
          >
            {materials.length}
          </Tag>
        </Space>
      ),
      children: (
        <InventoryTable
          type="stock"
          dataSource={materials}
          loading={isLoadingMaterials}
          defaultCategory="Material"
          onRefetch={handleRefetchAll}
        />
      ),
    },
    {
      key: InventoryTabKey.TOOLS,
      label: (
        <Space size={6}>
          <ToolOutlined />
          <span>Stok Alat Bantu</span>
          <Tag
            color={activeTab === InventoryTabKey.TOOLS ? "purple" : "default"}
            style={{ margin: 0, borderRadius: 6, fontSize: 11, fontWeight: 600 }}
          >
            {tools.length}
          </Tag>
        </Space>
      ),
      children: (
        <InventoryTable
          type="stock"
          dataSource={tools}
          loading={isLoadingTools}
          defaultCategory="Alat Bantu"
          onRefetch={handleRefetchAll}
        />
      ),
    },
    {
      key: InventoryTabKey.OUTBOUND_BREAKDOWN,
      label: (
        <Space size={6}>
          <SendOutlined />
          <span>Pengeluaran (Breakdown)</span>
          <Tag
            color={
              activeTab === InventoryTabKey.OUTBOUND_BREAKDOWN
                ? "volcano"
                : "default"
            }
            style={{ margin: 0, borderRadius: 6, fontSize: 11, fontWeight: 600 }}
          >
            {breakdownExits.length}
          </Tag>
        </Space>
      ),
      children: (
        <InventoryTable
          type="outbound"
          dataSource={breakdownExits}
          loading={isLoadingBreakdown}
        />
      ),
    },
    {
      key: InventoryTabKey.OUTBOUND_NON_BREAKDOWN,
      label: (
        <Space size={6}>
          <SendOutlined />
          <span>Diluar Breakdown</span>
          <Tag
            color={
              activeTab === InventoryTabKey.OUTBOUND_NON_BREAKDOWN
                ? "orange"
                : "default"
            }
            style={{ margin: 0, borderRadius: 6, fontSize: 11, fontWeight: 600 }}
          >
            {nonBreakdownExits.length}
          </Tag>
        </Space>
      ),
      children: (
        <InventoryTable
          type="outbound"
          dataSource={nonBreakdownExits}
          loading={isLoadingNonBreakdown}
        />
      ),
    },
  ];

  const statCards = [
    {
      label: "Total Item Material",
      value: `${formatNumber(materials.length)} jenis`,
      sub: `Total stok ${formatNumber(summary.totalMaterialStock)}`,
      accent: token.colorPrimary,
      icon: <InboxOutlined />,
    },
    {
      label: "Total Alat Bantu",
      value: `${formatNumber(tools.length)} jenis`,
      sub: `Total stok ${formatNumber(summary.totalToolStock)}`,
      accent: "#722ed1",
      icon: <ToolOutlined />,
    },
    {
      label: "Pengeluaran Breakdown",
      value: `${formatNumber(breakdownExits.length)} transaksi`,
      sub: "Tercatat sesuai breakdown",
      accent: token.colorWarning,
      icon: <SendOutlined />,
    },
    {
      label: "Diluar Breakdown",
      value: `${formatNumber(nonBreakdownExits.length)} transaksi`,
      sub: `Total keluar ${formatNumber(summary.totalExits)} transaksi`,
      accent: token.colorError,
      icon: <AppstoreOutlined />,
    },
  ];

  return (
    <div style={{ maxWidth: 1280, margin: "0 auto", paddingBottom: 36 }}>
      {/* Hero Header Banner */}
      <div
        style={{
          marginBottom: 18,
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
              background: "linear-gradient(135deg, #1677ff 0%, #722ed1 100%)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 21,
              boxShadow: "0 6px 16px rgba(22, 119, 255, 0.25)",
              flexShrink: 0,
            }}
          >
            <AppstoreOutlined />
          </div>
          <div>
            <Title level={3} style={{ margin: 0, lineHeight: 1.25 }}>
              Manajemen Persediaan & Pengeluaran
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Pantau stok material, alat bantu, dan riwayat pengeluaran ·{" "}
              {formatFullDate(new Date())}
            </Text>
          </div>
        </div>

        <Tag
          color="blue"
          style={{
            margin: 0,
            padding: "5px 12px",
            borderRadius: 10,
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {formatNumber(summary.totalItems)} Total Katalog Barang
        </Tag>
      </div>

      {/* Ringkasan Mini KPI */}
      <Row gutter={[14, 14]} style={{ marginBottom: 18 }}>
        {statCards.map((card) => (
          <Col xs={12} md={6} key={card.label}>
            <div
              style={{
                padding: "14px 16px",
                borderRadius: 14,
                background: token.colorBgContainer,
                border: `1px solid ${token.colorBorderSecondary}`,
                boxShadow: token.boxShadowTertiary,
                height: "100%",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  background: card.accent,
                }}
              />
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 6,
                }}
              >
                <Text type="secondary" style={{ fontSize: 12 }}>
                  {card.label}
                </Text>
                <span style={{ color: card.accent, fontSize: 15 }}>
                  {card.icon}
                </span>
              </div>
              <div
                className="font-mono-num"
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: token.colorText,
                  lineHeight: 1.2,
                }}
              >
                {card.value}
              </div>
              <Text
                type="secondary"
                style={{ fontSize: 11, display: "block", marginTop: 4 }}
              >
                {card.sub}
              </Text>
            </div>
          </Col>
        ))}
      </Row>

      {/* Container Tab Persediaan & Pengeluaran */}
      <div
        style={{
          borderRadius: 16,
          background: token.colorBgContainer,
          border: `1px solid ${token.colorBorderSecondary}`,
          boxShadow: token.boxShadowTertiary,
          padding: "12px 16px 16px",
        }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          size="large"
          items={tabItems}
          destroyOnHidden={false}
          tabBarStyle={{ marginBottom: 16 }}
        />
      </div>
    </div>
  );
};

export default InventoryPage;
