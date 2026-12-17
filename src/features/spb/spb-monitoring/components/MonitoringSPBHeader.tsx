// src/features/spb/spb-monitoring/components/MonitoringSPBHeader.tsx
import { Typography, theme } from "antd";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  InboxOutlined,
  ShoppingCartOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import { formatFullDate } from "../../../../shared/lib/format";

const { Title, Text } = Typography;

export interface MonitoringStatusCounts {
  belumDiproses: number;
  belumPo: number;
  sudahPo: number;
  datang: number;
  selesai: number;
}

export interface MonitoringSPBHeaderProps {
  totalDocuments: number;
  statusCounts?: MonitoringStatusCounts;
  canViewRestricted?: boolean;
}

export const MonitoringSPBHeader = ({
  totalDocuments,
  statusCounts,
  canViewRestricted = false,
}: MonitoringSPBHeaderProps) => {
  const { token } = theme.useToken();

  const summaryItems = statusCounts
    ? [
        ...(canViewRestricted
          ? [
              {
                key: "belum-diproses",
                label: "Antrean Proses",
                value: statusCounts.belumDiproses,
                color: "#722ed1",
                icon: <ClockCircleOutlined />,
              },
            ]
          : []),
        {
          key: "belum-po",
          label: "Menunggu PO",
          value: statusCounts.belumPo,
          color: "#fa8c16",
          icon: <SyncOutlined />,
        },
        {
          key: "sudah-po",
          label: "Dalam PO",
          value: statusCounts.sudahPo,
          color: "#1677ff",
          icon: <ShoppingCartOutlined />,
        },
        {
          key: "datang",
          label: "Datang Parsial",
          value: statusCounts.datang,
          color: "#52c41a",
          icon: <InboxOutlined />,
        },
        {
          key: "selesai",
          label: "Tuntas",
          value: statusCounts.selesai,
          color: "#13c2c2",
          icon: <CheckCircleOutlined />,
        },
      ]
    : [];

  return (
    <div
      style={{
        marginBottom: 24,
        padding: "20px 22px",
        borderRadius: 16,
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowTertiary,
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      <div
        style={{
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
            <FileTextOutlined />
          </div>
          <div>
            <Title level={3} style={{ margin: 0, lineHeight: 1.25 }}>
              Monitoring SPB
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {totalDocuments} Dokumen Terdaftar · Diperbarui{" "}
              {formatFullDate(new Date())}
            </Text>
          </div>
        </div>

        {summaryItems.length > 0 && (
          <div className="spb-stat-grid">
            {summaryItems.map((stat) => (
              <div
                key={stat.key}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 12px",
                  borderRadius: 10,
                  background: token.colorFillAlter,
                  border: `1px solid ${token.colorBorderSecondary}`,
                }}
              >
                <span style={{ color: stat.color, fontSize: 14, display: "flex" }}>
                  {stat.icon}
                </span>
                <span style={{ fontSize: 12, color: token.colorTextSecondary }}>
                  {stat.label}
                </span>
                <span
                  className="font-mono-num"
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: token.colorText,
                  }}
                >
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
