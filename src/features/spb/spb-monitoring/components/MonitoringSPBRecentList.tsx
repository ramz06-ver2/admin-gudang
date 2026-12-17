// src/features/spb/spb-monitoring/components/MonitoringSPBRecentList.tsx
import { Card, Grid, Typography, theme } from "antd";
import { ClockCircleOutlined } from "@ant-design/icons";
import type { SPBDocumentGroup } from "../../../../shared/types";
import { formatDate } from "../../../../shared/lib/format";
import { getCardStatusAccent } from "../utils/statusHelpers";

const { Text } = Typography;

export interface MonitoringSPBRecentListProps {
  items: SPBDocumentGroup[];
  onCardClick: (item: SPBDocumentGroup) => void;
}

export const MonitoringSPBRecentList = ({
  items,
  onCardClick,
}: MonitoringSPBRecentListProps) => {
  const screens = Grid.useBreakpoint();
  const { token } = theme.useToken();

  if (items.length === 0) return null;

  return (
    <div style={{ marginBottom: 24 }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 12,
        }}
      >
        <ClockCircleOutlined style={{ color: token.colorPrimary }} />
        <Text strong style={{ fontSize: 15 }}>
          Baru ditambahkan
        </Text>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: screens.lg
            ? "repeat(5, minmax(0, 1fr))"
            : screens.md
              ? "repeat(4, minmax(0, 1fr))"
              : "repeat(2, minmax(0, 1fr))",
          gap: 10,
        }}
      >
        {items.map((item) => {
          const hasSPB = item.spbNo && item.spbNo !== "NO_SPB";
          const hasPO =
            item.poNo && item.poNo !== "NO_PO" && item.poNo !== "-";
          const accent = getCardStatusAccent(item.status);
          const subtitle = item.spbTitle || item.poTitle || null;

          return (
            <Card
              key={item.id}
              className="spb-recent-card"
              size="small"
              hoverable
              onClick={() => onCardClick(item)}
              style={{
                borderRadius: 12,
                background: token.colorBgContainer,
                border: `1px solid ${token.colorBorderSecondary}`,
                cursor: "pointer",
              }}
              styles={{ body: { padding: "10px 12px" } }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span
                  aria-hidden="true"
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: accent,
                    flexShrink: 0,
                  }}
                />
                <Text
                  strong
                  style={{ fontSize: 13, display: "block", minWidth: 0 }}
                  ellipsis
                >
                  {hasSPB && hasPO
                    ? `SPB: ${item.spbNo} · PO: ${item.poNo}`
                    : hasSPB
                      ? `SPB: ${item.spbNo}`
                      : hasPO
                        ? `PO: ${item.poNo}`
                        : `SJ: ${item.suratJalanNo}`}
                </Text>
              </div>
              {subtitle && (
                <Text
                  type="secondary"
                  style={{
                    fontSize: 11,
                    display: "block",
                    marginTop: 2,
                  }}
                  ellipsis
                >
                  {subtitle}
                </Text>
              )}
              <Text
                type="secondary"
                style={{ fontSize: 11, display: "block", marginTop: 4 }}
              >
                {item.date !== "-" ? formatDate(item.date) : "-"}
              </Text>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
