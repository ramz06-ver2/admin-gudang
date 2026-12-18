import { Card, Statistic, Typography, theme } from "antd";
import type { ReactNode } from "react";

const { Text } = Typography;

export interface StatCardProps {
  title: string;
  value: number;
  icon?: ReactNode;
  color?: string;
  suffix?: string;
  prefix?: ReactNode;
  loading?: boolean;
}

export const StatCard = ({
  title,
  value,
  icon,
  color = "#1677ff",
  suffix,
  prefix,
  loading = false,
}: StatCardProps) => {
  const { token } = theme.useToken();

  return (
    <Card
      variant="borderless"
      className="spb-doc-card"
      style={{
        height: "100%",
        borderRadius: 16,
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowTertiary,
      }}
      styles={{ body: { padding: "18px 18px 16px" } }}
    >
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          background: color,
        }}
      />
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {icon && (
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 12,
              background: `${color}1a`,
              border: `1px solid ${color}33`,
              color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              flexShrink: 0,
            }}
          >
            {icon}
          </div>
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <Text
            type="secondary"
            style={{ fontSize: 12, fontWeight: 500, display: "block" }}
          >
            {title}
          </Text>
          <Statistic
            value={loading ? 0 : value}
            prefix={prefix}
            suffix={suffix}
            valueStyle={{
              color: token.colorText,
              fontWeight: 700,
              fontSize: 24,
              lineHeight: 1.25,
            }}
            className="font-mono-num"
            loading={loading}
          />
        </div>
      </div>
    </Card>
  );
};
