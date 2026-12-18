import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useGetIdentity } from "@refinedev/core";
import { Button, Card, Col, Empty, Row, Space, Spin, Statistic, Typography } from "antd";
import { ArrowLeftOutlined, BarChartOutlined, LineChartOutlined } from "@ant-design/icons";
import {
  AUTH_CHANGED_EVENT,
  getStoredUser,
} from "../../../../app/providers/authProvider";
import { canAccessSpbAnalytics } from "../../../../app/providers/accessControlProvider";
import { HttpErrorView } from "../../../../shared/components/HttpErrorView";
import type { UserRole } from "../../../../shared/types";
import { useSpbAnalytics } from "../useSpbAnalytics";
import { SpbBarChart } from "../components/SpbbarChart";
import { SpbTimelineChart } from "../components/SpbTimelineChart";

const { Title, Text } = Typography;

const DARK_CARD = {
  borderRadius: 12,
  background: "#031326",
  border: "1px solid #0e2a4a",
} as const;

export default function SpbAnalyticsPage() {
  const navigate = useNavigate();
  const { data: identity } = useGetIdentity<{ role: UserRole }>();
  const [stored, setStored] = useState(() => getStoredUser());

  useEffect(() => {
    const syncAuth = () => setStored(getStoredUser());
    window.addEventListener(AUTH_CHANGED_EVENT, syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  const effectiveRole: UserRole = identity?.role ?? stored?.role ?? "user";
  const hasAccess = canAccessSpbAnalytics(effectiveRole);

  const { data, isLoading, error } = useSpbAnalytics({ enabled: hasAccess });

  if (!hasAccess) {
    return (
      <HttpErrorView
        status={403}
        context="SpbAnalyticsPage:AccessDenied"
        onBack={() => navigate("/monitoring-spb")}
      />
    );
  }

  if (isLoading) {
    return (
      <div style={{ textAlign: "center", padding: 60 }}>
        <Spin size="large" />
      </div>
    );
  }

  if (error) {
    return (
      <HttpErrorView
        error={error}
        context="SpbAnalyticsPage"
        onBack={() => navigate("/monitoring-spb")}
      />
    );
  }

  if (!data) return null;

  const totalPo = data.itemsWithPoNotArrived + data.itemsArrived;

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", paddingBottom: 32 }}>
      <Space align="center" style={{ marginBottom: 16 }}>
        <Button
          type="text"
          size="large"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate("/monitoring-spb")}
        />
        <div>
          <Title level={3} style={{ margin: 0 }}>
            Analitik Monitoring SPB
          </Title>
          <Text type="secondary">
            Statistik pengajuan, PO, dan kedatangan barang
          </Text>
        </div>
      </Space>

      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={12} md={6}>
          <Card variant="borderless" style={{ borderRadius: 12 }}>
            <Statistic
              title="Barang Diajukan"
              value={data.itemsNotPo}
              valueStyle={{ color: "#faad14" }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card variant="borderless" style={{ borderRadius: 12 }}>
            <Statistic
              title="Total Sudah PO"
              value={totalPo}
              valueStyle={{ color: "#1677ff" }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card variant="borderless" style={{ borderRadius: 12 }}>
            <Statistic
              title="Sudah Datang"
              value={data.itemsArrived}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={12} md={6}>
          <Card variant="borderless" style={{ borderRadius: 12 }}>
            <Statistic
              title="Total Barang SPB"
              value={data.totalItems}
              valueStyle={{ color: "#722ed1" }}
            />
          </Card>
        </Col>
      </Row>

      {/* DIAGRAM BATANG: 3 batang, 3 warna gradasi, tema gelap */}
      <Card
        variant="borderless"
        title={
          <Space>
            <BarChartOutlined style={{ color: "#faad14" }} />
            <span style={{ color: "#fff" }}>Distribusi Barang SPB</span>
          </Space>
        }
        style={{ ...DARK_CARD, marginBottom: 24 }}
        styles={{
          header: { borderBottom: "1px solid #0e2a4a", color: "#fff" },
          body: { padding: 12 },
        }}
      >
        {data.totalItems === 0 ? (
          <Empty
            description={
              <span style={{ color: "#64748b" }}>Belum ada data SPB</span>
            }
          />
        ) : (
          <SpbBarChart data={data.barData} height={360} />
        )}
      </Card>

      {/* GRAFIK GARIS: biru = SPB terkirim, merah = barang datang (dalam 1 grafik) */}
      <Card
        variant="borderless"
        title={
          <Space>
            <LineChartOutlined style={{ color: "#1fb6ff" }} />
            <span style={{ color: "#fff" }}>
              Timeline SPB Terkirim & Barang Datang
            </span>
          </Space>
        }
        style={DARK_CARD}
        styles={{
          header: { borderBottom: "1px solid #0e2a4a", color: "#fff" },
          body: { padding: 12 },
        }}
      >
        {data.lineData.length === 0 ? (
          <Empty
            description={
              <span style={{ color: "#64748b" }}>Belum ada data timeline</span>
            }
          />
        ) : (
          <SpbTimelineChart data={data.lineData} height={440} />
        )}
      </Card>
    </div>
  );
}
