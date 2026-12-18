import { useMemo, useState } from "react";
import { Card, Input, Space, Table, Tag, Typography, theme } from "antd";
import { InboxOutlined, SearchOutlined } from "@ant-design/icons";
import { formatNumber } from "../../../shared/lib/format";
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
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.size ?? "").toLowerCase().includes(q) ||
        (p.code ?? "").toLowerCase().includes(q),
    );
  }, [products, search]);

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
        <Input
          size="small"
          allowClear
          placeholder="Cari barang / ukuran..."
          prefix={<SearchOutlined style={{ color: token.colorTextTertiary }} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 200, borderRadius: 8 }}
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
            render: (v: string) => <Text strong>{v}</Text>,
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
