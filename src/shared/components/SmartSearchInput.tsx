// src/shared/components/SmartSearchInput.tsx
import { useMemo, type CSSProperties } from "react";
import { AutoComplete, Input, Tag, Typography, theme } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import type { SmartSuggestionItem } from "../lib/smartSearch";

const { Text } = Typography;

export interface SmartSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  suggestions: SmartSuggestionItem[];
  placeholder?: string;
  size?: "small" | "middle" | "large";
  style?: CSSProperties;
  popupMatchSelectWidth?: boolean | number;
  ariaLabel?: string;
  allowClear?: boolean;
}

export const SmartSearchInput = ({
  value,
  onChange,
  suggestions,
  placeholder = "Cari barang, ukuran, tipe...",
  size = "middle",
  style,
  popupMatchSelectWidth = 340,
  ariaLabel,
  allowClear = true,
}: SmartSearchInputProps) => {
  const { token } = theme.useToken();

  const options = useMemo(
    () =>
      suggestions.map((item) => ({
        key: item.key,
        value: item.value,
        label: (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 10,
              padding: "3px 2px",
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  flexWrap: "wrap",
                }}
              >
                <Text
                  strong
                  style={{
                    fontSize: 13,
                    color: token.colorText,
                  }}
                >
                  {item.title}
                </Text>
                {item.size && (
                  <Tag
                    style={{
                      margin: 0,
                      fontSize: 11,
                      lineHeight: "18px",
                      padding: "0 6px",
                      borderRadius: 5,
                      background: token.colorFillTertiary,
                      borderColor: token.colorBorderSecondary,
                      color: token.colorTextSecondary,
                    }}
                  >
                    {item.size}
                  </Tag>
                )}
              </div>
              {item.subtitle && (
                <Text
                  type="secondary"
                  ellipsis
                  style={{ fontSize: 11, display: "block", marginTop: 1 }}
                >
                  {item.subtitle}
                </Text>
              )}
            </div>

            {item.badge && (
              <Tag
                color={item.badgeColor ?? "blue"}
                style={{
                  margin: 0,
                  fontSize: 11,
                  fontWeight: 600,
                  borderRadius: 6,
                  flexShrink: 0,
                }}
              >
                {item.badge}
              </Tag>
            )}
          </div>
        ),
      })),
    [suggestions, token],
  );

  return (
    <AutoComplete
      value={value}
      options={options}
      onChange={(nextValue) => onChange(nextValue)}
      onSelect={(selectedValue) => onChange(selectedValue)}
      style={style}
      popupMatchSelectWidth={popupMatchSelectWidth}
      notFoundContent={null}
    >
      <Input
        size={size}
        allowClear={allowClear}
        placeholder={placeholder}
        aria-label={ariaLabel}
        prefix={<SearchOutlined style={{ color: token.colorTextTertiary }} />}
      />
    </AutoComplete>
  );
};
