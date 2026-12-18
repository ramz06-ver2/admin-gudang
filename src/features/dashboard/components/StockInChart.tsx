import { Card, Empty, Skeleton, Space, Tag, theme } from "antd";
import { LineChartOutlined } from "@ant-design/icons";
import { Line } from "@ant-design/plots";
import { useStockInChart } from "../useStockInChart";
import { formatDate, formatNumber } from "../../../shared/lib/format";

export const StockInChart = () => {
  const { items, isLoading } = useStockInChart(30);
  const { token } = theme.useToken();

  const total30Days = items.reduce((sum, item) => sum + (item.total || 0), 0);

  const cardStyle = {
    borderRadius: 16,
    background: token.colorBgContainer,
    border: `1px solid ${token.colorBorderSecondary}`,
    boxShadow: token.boxShadowTertiary,
    height: "100%",
  };

  const titleNode = (
    <Space size={8}>
      <LineChartOutlined style={{ color: token.colorPrimary }} />
      <span>Tren Barang Masuk (30 Hari Terakhir)</span>
    </Space>
  );

  if (isLoading) {
    return (
      <Card title={titleNode} variant="borderless" style={cardStyle}>
        <Skeleton active paragraph={{ rows: 6 }} />
      </Card>
    );
  }

  if (!items.length) {
    return (
      <Card title={titleNode} variant="borderless" style={cardStyle}>
        <Empty description="Belum ada transaksi barang masuk 30 hari terakhir" />
      </Card>
    );
  }

  const data = items.map((i) => ({
    date: formatDate(i.date),
    total: i.total,
  }));

  return (
    <Card
      title={titleNode}
      extra={
        <Tag
          color="blue"
          className="font-mono-num"
          style={{ margin: 0, borderRadius: 6, fontWeight: 600 }}
        >
          Total: {formatNumber(total30Days)}
        </Tag>
      }
      variant="borderless"
      style={cardStyle}
    >
      <Line
        data={data}
        xField="date"
        yField="total"
        height={290}
        smooth
        point={{ size: 4, shape: "circle" }}
        color="#1677ff"
        tooltip={{ showMarkers: false }}
        xAxis={{ label: { autoRotate: false, autoHide: true } }}
        yAxis={{
          label: {
            formatter: (v: string) => Number(v).toLocaleString("id-ID"),
          },
        }}
      />
    </Card>
  );
};
