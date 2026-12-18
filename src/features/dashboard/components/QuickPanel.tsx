import { Button, Input, Space, Tag, Typography, theme } from "antd";
import { SearchOutlined, ThunderboltOutlined } from "@ant-design/icons";

const { Text } = Typography;

interface Props {
  onTriggerStart: () => void;
}

export const QuickEntryPanel = ({ onTriggerStart }: Props) => {
  const { token } = theme.useToken();

  return (
    <div
      style={{
        borderRadius: 16,
        marginBottom: 20,
        padding: "14px 16px",
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowTertiary,
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 12,
      }}
    >
      <Input
        size="large"
        prefix={<SearchOutlined style={{ fontSize: 17, color: token.colorPrimary }} />}
        placeholder="Klik di sini atau tekan Alt+M untuk memulai sesi pengeluaran barang..."
        readOnly
        onClick={onTriggerStart}
        style={{
          flex: "1 1 280px",
          fontSize: 14,
          height: 44,
          cursor: "pointer",
          background: token.colorFillAlter,
          borderRadius: 10,
        }}
      />

      <Space size={8} wrap>
        <Tag
          color="blue"
          style={{
            margin: 0,
            padding: "4px 10px",
            borderRadius: 8,
            fontWeight: 600,
          }}
        >
          Alt + M
        </Tag>
        <Button
          type="primary"
          icon={<ThunderboltOutlined />}
          onClick={onTriggerStart}
          style={{ borderRadius: 10, height: 36, fontWeight: 600 }}
        >
          Mulai Pengeluaran
        </Button>
      </Space>
      <Text type="secondary" style={{ display: "none" }}>
        Pintasan cepat pengeluaran
      </Text>
    </div>
  );
};
