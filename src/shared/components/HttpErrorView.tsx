// src/shared/components/HttpErrorView.tsx
import { useEffect } from "react";
import { Button, Space, Typography, theme } from "antd";
import {
  ArrowLeftOutlined,
  ExclamationCircleOutlined,
  HomeOutlined,
  ReloadOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import {
  getHttpStatusMeta,
  reportErrorToServer,
  resolveHttpStatus,
} from "../lib/httpError";

const { Title, Text } = Typography;

export interface HttpErrorViewProps {
  /** Error objek asli (hanya dicatat ke console/server, TIDAK ditampilkan di UI). */
  error?: unknown;
  /** Override kode status HTTP secara eksplisit (mis. 403, 404, 500). */
  status?: number;
  /** Nama halaman/komponen sebagai konteks log di server/commandline. */
  context?: string;
  /** Callback tombol Coba Lagi. */
  onRetry?: () => void;
  /** Callback tombol Kembali. */
  onBack?: () => void;
  /** Callback tombol ke Dashboard / Beranda. */
  onHome?: () => void;
  /** Tampilkan mode ringkas (mis. untuk banner error dalam halaman). */
  compact?: boolean;
}

/**
 * Tampilan error standar aplikasi yang HANYA menampilkan kode status HTTP
 * dengan desain rapi di mode terang maupun gelap.
 * Seluruh detail error teknis dicatat ke console dan server/commandline.
 */
export const HttpErrorView = ({
  error,
  status,
  context = "WebUI",
  onRetry,
  onBack,
  onHome,
  compact = false,
}: HttpErrorViewProps) => {
  const { token } = theme.useToken();
  const resolvedStatus = status ?? resolveHttpStatus(error);
  const meta = getHttpStatusMeta(resolvedStatus);

  useEffect(() => {
    if (error !== undefined && error !== null) {
      reportErrorToServer(error, context, resolvedStatus);
    }
  }, [error, context, resolvedStatus]);

  const accentColor =
    meta.tone === "error" ? token.colorError : token.colorWarning;
  const accentBg =
    meta.tone === "error" ? token.colorErrorBg : token.colorWarningBg;
  const accentBorder =
    meta.tone === "error" ? token.colorErrorBorder : token.colorWarningBorder;

  if (compact) {
    return (
      <div
        role="alert"
        data-testid="http-error-view"
        data-http-status={meta.status}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          padding: "14px 18px",
          borderRadius: 12,
          background: token.colorBgContainer,
          border: `1px solid ${accentBorder}`,
          boxShadow: token.boxShadowSecondary,
        }}
      >
        <Space size={12} align="center">
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "4px 10px",
              borderRadius: 8,
              background: accentBg,
              border: `1px solid ${accentBorder}`,
              color: accentColor,
              fontWeight: 700,
              fontSize: 13,
            }}
            className="font-mono-num"
          >
            HTTP {meta.status}
          </div>
          <div>
            <Text strong style={{ display: "block", fontSize: 14 }}>
              {meta.title}
            </Text>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {meta.description}
            </Text>
          </div>
        </Space>

        {onRetry && (
          <Button size="small" icon={<ReloadOutlined />} onClick={onRetry}>
            Coba Lagi
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      role="alert"
      data-testid="http-error-view"
      data-http-status={meta.status}
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "40px 16px",
        width: "100%",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          maxWidth: 460,
          borderRadius: 20,
          padding: "36px 32px 32px",
          textAlign: "center",
          background: token.colorBgContainer,
          border: `1px solid ${token.colorBorderSecondary}`,
          boxShadow: token.boxShadowTertiary,
          overflow: "hidden",
        }}
      >
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            background: accentColor,
          }}
        />

        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: 18,
            margin: "0 auto 18px",
            background: accentBg,
            border: `1px solid ${accentBorder}`,
            color: accentColor,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
          }}
        >
          {meta.tone === "error" ? (
            <ExclamationCircleOutlined />
          ) : (
            <WarningOutlined />
          )}
        </div>

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 12px",
            borderRadius: 999,
            background: accentBg,
            border: `1px solid ${accentBorder}`,
            color: accentColor,
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: "0.06em",
            marginBottom: 10,
          }}
          className="font-mono-num"
        >
          HTTP {meta.status}
        </div>

        <Title
          level={1}
          className="font-mono-num"
          style={{
            margin: "0 0 6px",
            fontSize: 52,
            lineHeight: 1.05,
            fontWeight: 800,
            letterSpacing: "-0.03em",
            color: token.colorText,
          }}
        >
          {meta.status}
        </Title>

        <Title
          level={4}
          style={{
            margin: "0 0 8px",
            fontWeight: 600,
            color: token.colorText,
          }}
        >
          {meta.title}
        </Title>

        <Text
          type="secondary"
          style={{
            display: "block",
            fontSize: 14,
            lineHeight: 1.6,
            marginBottom: 24,
          }}
        >
          {meta.description}
        </Text>

        <Space wrap size={10} style={{ justifyContent: "center" }}>
          {onBack && (
            <Button icon={<ArrowLeftOutlined />} onClick={onBack}>
              Kembali
            </Button>
          )}
          {onRetry && (
            <Button type="primary" icon={<ReloadOutlined />} onClick={onRetry}>
              Coba Lagi
            </Button>
          )}
          {onHome && (
            <Button
              type={onRetry ? "default" : "primary"}
              icon={<HomeOutlined />}
              onClick={onHome}
            >
              Ke Dashboard
            </Button>
          )}
        </Space>
      </div>
    </div>
  );
};
