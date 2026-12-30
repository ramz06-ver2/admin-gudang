import { useMemo, useState } from "react";
import { Card, Space, Table, Tag, Typography, theme } from "antd";
import { InboxOutlined } from "@ant-design/icons";
import { formatNumber } from "../../../shared/lib/format";
import {
  buildSmartSuggestions,
  composeSmartSearchValue,
  matchesSmartQuery,
} from "../../../shared/lib/smartSearch";
import { SmartSearchInput } from "../../../shared/components/SmartSearchInput";
import type { Product } from "../../../shared/types";

const { Text } = Typography;

interface Props {
  products: Product[];
  loading?: boolean;
}

export const StockTable = ({ products, loading }: Props) => {
  const { token } = theme.useToken();
  const [search, setSearch] = useState("");

  const filteredProducts = useMemo(() => {
    if (!search.trim()) return products;
    return products.filter((p) =>
      matchesSmartQuery(
        [p.name, p.size, p.specification, p.code, p.category, p.unit],
        search,
      ),
    );
  }, [products, search]);

  const suggestions = useMemo(
    () =>
      buildSmartSuggestions<Product>({
        items: products,
        query: search,
        getFields: (p) => [
          p.name,
          p.size,
          p.specification,
          p.code,
          p.category,
          p.unit,
        ],
        getValue: (p) =>
          composeSmartSearchValue(p.name, p.size, p.specification),
        getTitle: (p) => p.name,
        getSize: (p) => p.size,
        getSubtitle: (p) =>
          [p.specification, p.code].filter(Boolean).join(" · ") || null,
        getBadge: (p) => `${formatNumber(p.stock)} ${p.unit}`,
        getBadgeColor: (p) => (p.stock > 0 ? "blue" : "red"),
        getKey: (p) => String(p.id),
        limit: 10,
      }),
    [products, search],
  );

  return (
    <Card
      title={
        <Space size={8}>
          <InboxOutlined style={{ color: token.colorPrimary }} />
          <span>Stok Persediaan Barang</span>
          <Tag color="blue" style={{ margin: 0, borderRadius: 6, fontWeight: 600 }}>
            {filteredProducts.length}
          </Tag>
        </Space>
      }
      extra={
        <SmartSearchInput
          size="small"
          value={search}
          onChange={setSearch}
          suggestions={suggestions}
          placeholder="Cari barang, ukuran, tipe..."
          ariaLabel="Cari Stok Persediaan Barang"
          style={{ width: 240 }}
          popupMatchSelectWidth={340}
        />
      }
      variant="borderless"
      style={{
        borderRadius: 16,
        background: token.colorBgContainer,
        border: `1px solid ${token.colorBorderSecondary}`,
        boxShadow: token.boxShadowTertiary,
        overflow: "hidden",
        height: "100%",
      }}
      styles={{ body: { padding: 0 } }}
    >
      <Table<Product>
        dataSource={filteredProducts}
        rowKey="id"
        loading={loading}
        pagination={{ pageSize: 8, size: "small", showSizeChanger: false }}
        size="middle"
        scroll={{ x: 500 }}
        columns={[
          {
            dataIndex: "name",
            title: "Nama Barang",
            ellipsis: true,
            render: (v: string, r: Product) => (
              <div style={{ display: "flex", flexDirection: "column" }}>
                <Text strong>{v}</Text>
                {r.specification && (
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    {r.specification}
                  </Text>
                )}
              </div>
            ),
          },
          {
            dataIndex: "size",
            title: "Ukuran",
            width: 170,
            render: (v: string | null) =>
              v ? <Text type="secondary">{v}</Text> : "-",
          },
          {
            dataIndex: "stock",
            title: "Stok",
            width: 130,
            align: "right",
            defaultSortOrder: "descend",
            sorter: (a, b) => a.stock - b.stock,
            render: (v: number, r: Product) => (
              <Tag
                color={v > 0 ? "blue" : "red"}
                className="font-mono-num"
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  padding: "2px 8px",
                  borderRadius: 6,
                  margin: 0,
                }}
              >
                {formatNumber(v)} {r.unit}
              </Tag>
            ),
          },
        ]}
      />
    </Card>
  );
};
