import { Card, Empty, Skeleton, Space, Tag, Typography, theme } from "antd";
import {
  ClockCircleOutlined,
  SendOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { formatDate, formatNumber } from "../../../shared/lib/format";
import type { StockExit } from "../../../shared/types";

const { Text } = Typography;

interface Props {
  exits: StockExit[];
  loading?: boolean;
  title?: string;
  emptyText?: string;
  showDate?: boolean;
}

export const StockExitList = ({
  exits,
  loading,
  title = "Barang Keluar Hari Ini",
  emptyText = "Belum ada barang keluar hari ini",
  showDate = false,
}: Props) => {
  const { token } = theme.useToken();

  const cardTitle = (
    <Space size={8}>
      <SendOutlined style={{ color: token.colorError }} />
      <span>{title}</span>
      <Tag
        color={exits.length > 0 ? "volcano" : "default"}
        style={{ margin: 0, borderRadius: 6, fontWeight: 600 }}
      >
        {exits.length}
      </Tag>
    </Space>
  );

  if (loading) {
    return (
      <Card
        title={cardTitle}
        variant="borderless"
        style={{
          borderRadius: 16,
          background: token.colorBgContainer,
          border: `1px solid ${token.colorBorderSecondary}`,
          boxShadow: token.boxShadowTertiary,
          height: "100%",
        }}
      >
        <Skeleton active paragraph={{ rows: 6 }} />
      </Card>
    );
  }

  return (
    <Card
      title={cardTitle}
      variant="borderless"
      style={{
        borderRadius: 16,
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowTertiary,
        height: "100%",
      }}
      styles={{
        body: {
          padding: exits.length ? 12 : 28,
          maxHeight: 520,
          overflowY: "auto",
        },
      }}
    >
      {exits.length === 0 ? (
        <Empty
          description={emptyText}
          image={Empty.PRESENTED_IMAGE_SIMPLE}
        />
      ) : (
        <Space direction="vertical" size={10} style={{ width: "100%" }}>
          {exits.map((exit) => (
            <Card
              key={exit.id}
              size="small"
              style={{
                borderRadius: 12,
                background: token.colorFillAlter,
                border: `1px solid ${token.colorBorderSecondary}`,
              }}
              styles={{ body: { padding: "10px 12px" } }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 4,
                  gap: 8,
                }}
              >
                <Space size={5}>
                  <ClockCircleOutlined
                    style={{ fontSize: 12, color: token.colorPrimary }}
                  />
                  <Text
                    strong
                    className="font-mono-num"
                    style={{ fontSize: 13, color: token.colorPrimary }}
                  >
                    {showDate && exit.date
                      ? `${formatDate(exit.date)} · ${exit.time}`
                      : exit.time}
                  </Text>
                </Space>
                <Tag
                  color="blue"
                  style={{ margin: 0, fontSize: 11, borderRadius: 6 }}
                >
                  <UserOutlined /> {exit.person}
                </Tag>
              </div>

              {exit.destination && (
                <div
                  style={{
                    fontSize: 12,
                    color: token.colorTextSecondary,
                    marginBottom: 6,
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <SendOutlined style={{ fontSize: 11 }} />
                  <span>{exit.destination}</span>
                </div>
              )}

              <div
                style={{
                  borderTop: `1px dashed ${token.colorBorderSecondary}`,
                  paddingTop: 6,
                }}
              >
                {exit.items.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 12,
                      padding: "2px 0",
                      gap: 8,
                    }}
                  >
                    <Text style={{ fontSize: 12 }} ellipsis>
                      • {item.itemName}
                      {item.size && (
                        <Text type="secondary" style={{ fontSize: 11 }}>
                          {" "}
                          ({item.size})
                        </Text>
                      )}
                    </Text>
                    <Text
                      strong
                      className="font-mono-num"
                      style={{
                        fontSize: 12,
                        color: token.colorError,
                        flexShrink: 0,
                      }}
                    >
                      {formatNumber(item.quantity)} {item.unit}
                    </Text>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </Space>
      )}
    </Card>
  );
};
