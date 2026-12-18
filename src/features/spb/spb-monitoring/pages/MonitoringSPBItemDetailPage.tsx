// src/features/spb/spb-monitoring/pages/MonitoringSPBItemDetailPage.tsx
import type { ReactNode } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  Button,
  Card,
  Grid,
  Space,
  Spin,
  Table,
  Tag,
  Typography,
  theme,
} from "antd";
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  DiffOutlined,
  FileTextOutlined,
  InboxOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons";
import { HttpErrorView } from "../../../../shared/components/HttpErrorView";
import { buildItemDetailRows } from "../components/ItemDetailRowsBuilder";
import { SourceFileLink } from "../components/SourceFileLink";
import { useSPBItem } from "../hooks/useSPBItem";
import type { DetailRow } from "../types";
import {
  getCardStatusAccent,
  getItemDetailStatusColor,
} from "../utils/statusHelpers";

const { Title, Text } = Typography;

export const MonitoringSPBItemDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type") || "spb";

  const { token } = theme.useToken();
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.md;

  const { data: item, isLoading, error } = useSPBItem(id, type);

  const rows: DetailRow[] = item ? buildItemDetailRows(item, type) : [];

  const columns = [
    {
      title: "Rincian Informasi",
      dataIndex: "field",
      key: "field",
      width: isMobile ? "44%" : "34%",
      render: (v: string) => (
        <Text type="secondary" style={{ fontWeight: 500 }}>
          {v}
        </Text>
      ),
    },
    {
      title: "Detail",
      dataIndex: "value",
      key: "value",
      render: (v: ReactNode) => v,
    },
  ];

  const sjDisplay =
    item?.no_surat_jalan !== null &&
    item?.no_surat_jalan !== undefined &&
    String(item.no_surat_jalan).trim() !== ""
      ? String(item.no_surat_jalan)
      : "-";

  const diffNumber =
    item && typeof item.kurang_lebih === "number" ? item.kurang_lebih : null;
  const diffColor =
    diffNumber === null
      ? token.colorText
      : diffNumber < 0
        ? token.colorError
        : diffNumber > 0
          ? "#722ed1"
          : token.colorSuccess;

  const statusAccent = getCardStatusAccent(
    item?.status === "Datang Sesuai" ||
      item?.status === "Datang Lebih" ||
      item?.status === "Datang Kurang"
      ? "Datang"
      : item?.status,
  );

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", paddingBottom: 40 }}>
      {/* Top Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 16,
        }}
      >
        <Button
          type="default"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(-1)}
          aria-label="Kembali"
          style={{ borderRadius: 10 }}
        >
          Kembali
        </Button>
        <Text type="secondary" style={{ fontSize: 13 }}>
          Monitoring SPB / Rincian Barang
        </Text>
      </div>

      {isLoading && (
        <div style={{ textAlign: "center", padding: 64 }}>
          <Spin size="large" />
        </div>
      )}

      {!isLoading && error && (
        <HttpErrorView
          error={error}
          context={`MonitoringSPBItemDetailPage(${type}:${id ?? "unknown"})`}
          onBack={() => navigate(-1)}
        />
      )}

      {!isLoading && !item && !error && (
        <HttpErrorView
          status={404}
          context={`MonitoringSPBItemDetailPage:NotFound(${type}:${id ?? "unknown"})`}
          onBack={() => navigate(-1)}
        />
      )}

      {!isLoading && item && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Hero Summary Card */}
          <div
            style={{
              position: "relative",
              overflow: "hidden",
              borderRadius: 16,
              padding: isMobile ? "18px 16px" : "22px 24px",
              background: token.colorBgContainer,
              border: `1px solid ${token.colorBorderSecondary}`,
              boxShadow: token.boxShadowTertiary,
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 4,
                background: statusAccent,
              }}
            />

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "flex-start",
                gap: 12,
              }}
            >
              <div style={{ flex: 1, minWidth: 220 }}>
                <Text
                  type="secondary"
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                  }}
                >
                  Rincian Barang
                </Text>
                <Title
                  level={3}
                  style={{
                    margin: "4px 0 6px",
                    lineHeight: 1.25,
                    wordBreak: "break-word",
                  }}
                >
                  {item.nama_barang || "-"}
                </Title>
                <Space wrap size={6}>
                  {item.ukuran && item.ukuran !== "-" && (
                    <Tag style={{ margin: 0, borderRadius: 6 }}>
                      Ukuran: {item.ukuran}
                    </Tag>
                  )}
                  {item.merk && item.merk !== "-" && (
                    <Tag style={{ margin: 0, borderRadius: 6 }}>
                      Merk: {item.merk}
                    </Tag>
                  )}
                  {item.supplier && item.supplier !== "-" && (
                    <Tag color="geekblue" style={{ margin: 0, borderRadius: 6 }}>
                      {item.supplier}
                    </Tag>
                  )}
                </Space>
              </div>

              <Tag
                color={getItemDetailStatusColor(item.status)}
                style={{
                  margin: 0,
                  padding: "4px 12px",
                  fontSize: 13,
                  fontWeight: 600,
                  borderRadius: 8,
                }}
              >
                {item.status || "-"}
              </Tag>
            </div>

            {/* Document Pills: SPB / PO / Surat Jalan + Blue File Icons */}
            <div
              style={{
                marginTop: 16,
                paddingTop: 14,
                borderTop: `1px dashed ${token.colorBorderSecondary}`,
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: 10,
                  background: token.colorFillAlter,
                  border: `1px solid ${token.colorBorderSecondary}`,
                }}
              >
                <Tag color="blue" style={{ margin: 0, fontWeight: 600 }}>
                  SPB
                </Tag>
                <Text strong>{item.no_spb || "-"}</Text>
                <SourceFileLink
                  url={item.spbSourceFile}
                  label={`Buka file asli SPB ${item.no_spb || "-"}`}
                  testId="hero-source-file-spb"
                  fontSize={16}
                  stopPropagation={false}
                />
              </div>

              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: 10,
                  background: token.colorFillAlter,
                  border: `1px solid ${token.colorBorderSecondary}`,
                }}
              >
                <Tag color="geekblue" style={{ margin: 0, fontWeight: 600 }}>
                  PO
                </Tag>
                <Text strong>{item.no_po || "-"}</Text>
                <SourceFileLink
                  url={item.poSourceFile}
                  label={`Buka file asli PO ${item.no_po || "-"}`}
                  testId="hero-source-file-po"
                  fontSize={16}
                  stopPropagation={false}
                />
              </div>

              <div
                data-testid="hero-doc-surat-jalan"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 12px",
                  borderRadius: 10,
                  background: token.colorFillAlter,
                  border: `1px solid ${token.colorBorderSecondary}`,
                }}
              >
                <Tag color="cyan" style={{ margin: 0, fontWeight: 600 }}>
                  SJ
                </Tag>
                <Text strong>{sjDisplay}</Text>
                <SourceFileLink
                  url={item.sjSourceFile}
                  label={`Buka file asli Surat Jalan ${sjDisplay}`}
                  testId="hero-source-file-sj"
                  fontSize={16}
                  stopPropagation={false}
                />
              </div>
            </div>
          </div>

          {/* 4-Tile KPI Summary Strip */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMobile
                ? "repeat(2, minmax(0, 1fr))"
                : "repeat(4, minmax(0, 1fr))",
              gap: 12,
            }}
          >
            {[
              {
                key: "req",
                label: "Permintaan",
                value:
                  item.jumlah_permintaan !== null &&
                  item.jumlah_permintaan !== undefined
                    ? `${item.jumlah_permintaan} ${item.satuan && item.satuan !== "-" ? item.satuan : ""}`.trim()
                    : "-",
                icon: <ShoppingCartOutlined style={{ color: "#1677ff" }} />,
                color: token.colorText,
              },
              {
                key: "arr",
                label: "Qty Datang",
                value: `${item.qty_datang ?? 0} ${item.satuan_datang && item.satuan_datang !== "-" ? item.satuan_datang : ""}`.trim(),
                icon: <CheckCircleOutlined style={{ color: "#52c41a" }} />,
                color: token.colorText,
              },
              {
                key: "diff",
                label: "Selisih",
                value:
                  item.kurang_lebih !== null && item.kurang_lebih !== undefined
                    ? String(item.kurang_lebih)
                    : "-",
                icon: <DiffOutlined style={{ color: diffColor }} />,
                color: diffColor,
              },
              {
                key: "lead",
                label: "Lama Proses",
                value: item.lama_proses ? String(item.lama_proses) : "-",
                icon: <ClockCircleOutlined style={{ color: "#faad14" }} />,
                color: token.colorText,
              },
            ].map((kpi) => (
              <div
                key={kpi.key}
                style={{
                  padding: "14px 16px",
                  borderRadius: 14,
                  background: token.colorBgContainer,
                  border: `1px solid ${token.colorBorderSecondary}`,
                  boxShadow: token.boxShadowTertiary,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    marginBottom: 6,
                  }}
                >
                  {kpi.icon}
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    {kpi.label}
                  </Text>
                </div>
                <div
                  className="font-mono-num"
                  style={{
                    fontSize: 18,
                    fontWeight: 700,
                    color: kpi.color,
                    lineHeight: 1.2,
                  }}
                >
                  {kpi.value}
                </div>
              </div>
            ))}
          </div>

          {/* Full Detail Table Card */}
          <Card
            title={
              <Space size={8}>
                <FileTextOutlined style={{ color: token.colorPrimary }} />
                <span>Informasi Lengkap Barang</span>
              </Space>
            }
            extra={
              <Space size={6}>
                <InboxOutlined style={{ color: token.colorTextTertiary }} />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Sumber: {type.toUpperCase()}
                </Text>
              </Space>
            }
            variant="borderless"
            style={{
              borderRadius: 16,
              background: token.colorBgContainer,
              border: `1px solid ${token.colorBorderSecondary}`,
              boxShadow: token.boxShadowTertiary,
              overflow: "hidden",
            }}
            styles={{ body: { padding: 0 } }}
          >
            <Table<DetailRow>
              dataSource={rows}
              columns={columns}
              pagination={false}
              size="middle"
            />
          </Card>
        </div>
      )}
    </div>
  );
};

export default MonitoringSPBItemDetailPage;
