import { Button, Modal, Progress, Space, Tag, Typography, theme } from "antd";
import { DownloadOutlined, FileDoneOutlined } from "@ant-design/icons";
import { formatRupiah } from "../../../shared/lib/format";
import { exportFinalAccountWorkbook } from "../api";
import type { BuildingZone, FinalAccountSummary } from "../types";
import { getZoneStatus } from "../utils/workProgressCalculations";

const { Text, Title } = Typography;

interface FinalAccountModalProps {
  open: boolean;
  zones: BuildingZone[];
  summary: FinalAccountSummary;
  onClose: () => void;
  onSelectZone: (zoneKey: string) => void;
}

export const FinalAccountModal = ({
  open,
  zones,
  summary,
  onClose,
  onSelectZone,
}: FinalAccountModalProps) => {
  const { token } = theme.useToken();
  const sortedZones = [...zones].sort((a, b) => b.progress - a.progress);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      width={780}
      centered
      title={
        <Space size={12}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 10,
              background: "rgba(37, 99, 235, 0.2)",
              border: "1px solid rgba(59, 130, 246, 0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#38bdf8",
            }}
          >
            <FileDoneOutlined style={{ fontSize: 18 }} />
          </div>
          <div>
            <Title level={5} style={{ margin: 0 }}>
              Ringkasan Final Account Proyek
            </Title>
            <Text type="secondary" className="font-mono-num" style={{ fontSize: 12 }}>
              {summary.totalZones} Zona Aktif · {summary.totalItems.toLocaleString("id-ID")} Item BQ
            </Text>
          </div>
        </Space>
      }
      footer={
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <Text type="secondary" style={{ fontSize: 12 }}>
            Klik kartu zona untuk langsung membuka detail & edit progress.
          </Text>
          <Space>
            <Button
              icon={<DownloadOutlined />}
              data-testid="btn-export-final-account"
              onClick={() => exportFinalAccountWorkbook(zones, summary)}
            >
              Export Excel
            </Button>
            <Button type="primary" onClick={onClose}>
              Tutup Ringkasan
            </Button>
          </Space>
        </div>
      }
    >
      <Space direction="vertical" size={16} style={{ width: "100%", marginTop: 8 }}>
        {/* Summary KPI Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: 10,
          }}
        >
          <div
            style={{
              padding: "12px 14px",
              borderRadius: 12,
              background: token.colorFillAlter,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Text type="secondary" style={{ fontSize: 11, display: "block" }}>
              Progress Tertimbang (BQ)
            </Text>
            <div
              data-testid="fa-weighted-progress"
              className="font-mono-num"
              style={{ fontSize: 22, fontWeight: 800, color: "#38bdf8" }}
            >
              {summary.weightedProgress}%
            </div>
            <Text type="secondary" style={{ fontSize: 11 }}>
              Rata-rata zona: {summary.averageProgress}%
            </Text>
          </div>

          <div
            style={{
              padding: "12px 14px",
              borderRadius: 12,
              background: token.colorFillAlter,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Text type="secondary" style={{ fontSize: 11, display: "block" }}>
              Total Nilai Kontrak BQ
            </Text>
            <div
              className="font-mono-num"
              style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}
            >
              {formatRupiah(summary.totalBudget)}
            </div>
          </div>

          <div
            style={{
              padding: "12px 14px",
              borderRadius: 12,
              background: token.colorFillAlter,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Text type="secondary" style={{ fontSize: 11, display: "block" }}>
              Estimasi Nilai Realisasi
            </Text>
            <div
              className="font-mono-num"
              style={{
                fontSize: 15,
                fontWeight: 700,
                marginTop: 4,
                color: "#34d399",
              }}
            >
              {formatRupiah(summary.totalRealized)}
            </div>
          </div>

          <div
            style={{
              padding: "12px 14px",
              borderRadius: 12,
              background: token.colorFillAlter,
              border: `1px solid ${token.colorBorderSecondary}`,
            }}
          >
            <Text type="secondary" style={{ fontSize: 11, display: "block" }}>
              Sisa Nilai Pekerjaan
            </Text>
            <div
              className="font-mono-num"
              style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}
            >
              {formatRupiah(summary.remainingBudget)}
            </div>
          </div>
        </div>

        {/* Sorted Zones Grid */}
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <Text
              strong
              style={{
                fontSize: 11,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                color: token.colorTextSecondary,
              }}
            >
              Daftar Progress per Zona Pekerjaan
            </Text>
            <Text type="secondary" style={{ fontSize: 11 }}>
              Diurutkan dari progress tertinggi
            </Text>
          </div>

          <div
            data-testid="fa-zone-list"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 10,
              maxHeight: 340,
              overflowY: "auto",
              paddingRight: 2,
            }}
          >
            {sortedZones.map((zone) => {
              const status = getZoneStatus(zone.progress);
              return (
                <button
                  key={zone.key}
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectZone(zone.key);
                  }}
                  style={{
                    textAlign: "left",
                    cursor: "pointer",
                    padding: "12px 14px",
                    borderRadius: 12,
                    background: token.colorFillAlter,
                    border: `1px solid ${token.colorBorderSecondary}`,
                    transition: "border-color 0.2s ease",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 4,
                    }}
                  >
                    <Text strong style={{ fontSize: 13 }}>
                      {zone.name}
                    </Text>
                    <Text
                      strong
                      className="font-mono-num"
                      style={{ fontSize: 13, color: zone.theme.accent }}
                    >
                      {zone.progress}%
                    </Text>
                  </div>
                  <Progress
                    percent={zone.progress}
                    showInfo={false}
                    strokeColor={zone.theme.accent}
                    size="small"
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginTop: 6,
                      fontSize: 11,
                      color: token.colorTextSecondary,
                    }}
                  >
                    <span className="font-mono-num">
                      {zone.itemCount} item · {formatRupiah(zone.totalBudget)}
                    </span>
                    <Tag color={status.tagColor} style={{ margin: 0, fontSize: 10 }}>
                      {status.label}
                    </Tag>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </Space>
    </Modal>
  );
};
