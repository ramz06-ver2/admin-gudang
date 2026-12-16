import { useEffect, useState } from "react";
import { useGetIdentity } from "@refinedev/core";
import {
  Alert,
  Button,
  Result,
  Space,
  Spin,
  Tag,
  Tooltip,
  Typography,
  message,
} from "antd";
import {
  FundProjectionScreenOutlined,
  ReloadOutlined,
  SwapOutlined,
  UndoOutlined,
} from "@ant-design/icons";
import {
  AUTH_CHANGED_EVENT,
  getStoredUser,
} from "../../../app/providers/authProvider";
import { canAccessWorkProgress } from "../../../app/providers/accessControlProvider";
import { formatRupiah } from "../../../shared/lib/format";
import type { UserRole } from "../../../shared/types";
import { useWorkProgress } from "../useWorkProgress";
import { BubbleStage } from "../components/BubbleStage";
import { ZoneDetailDrawer } from "../components/ZoneDetailDrawer";
import { FinalAccountModal } from "../components/FinalAccountModal";

const { Title, Text } = Typography;

interface IdentityUser {
  id: string;
  name: string;
  email?: string;
  role: UserRole;
}

export const WorkProgressPage = () => {
  const { data: identity } = useGetIdentity<IdentityUser>();
  const [storedUser, setStoredUser] = useState(() => getStoredUser());

  useEffect(() => {
    const syncAuth = () => setStoredUser(getStoredUser());
    window.addEventListener(AUTH_CHANGED_EVENT, syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  const effectiveRole: UserRole = identity?.role ?? storedUser?.role ?? "user";
  const hasAccess = canAccessWorkProgress(effectiveRole);

  const [selectedZoneKey, setSelectedZoneKey] = useState<string | null>(null);
  const [finalAccountOpen, setFinalAccountOpen] = useState(false);

  const {
    zones,
    summary,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
    updateZoneProgress,
    updateDivisionProgress,
    renameZone,
    boostZoneProgress,
    completeZone,
    randomizeAllProgress,
    resetAllProgress,
  } = useWorkProgress({ enabled: hasAccess });

  if (!hasAccess) {
    return (
      <Result
        status="403"
        title="Akses Ditolak"
        subTitle="Hanya Super User yang dapat mengakses halaman Progress Pekerjaan."
      />
    );
  }

  const selectedZone =
    zones.find((zone) => zone.key === selectedZoneKey) ?? null;

  const handleSafeAction = (action: () => void, successFeedback?: string) => {
    try {
      action();
      if (successFeedback) message.success(successFeedback);
    } catch (err) {
      message.error((err as Error)?.message ?? "Gagal memperbarui progress");
    }
  };

  return (
    <div className="wp-page-shell" data-testid="work-progress-page">
      {/* Ambient Decorative Orbs */}
      <div
        className="wp-ambient-orb"
        style={{
          top: -120,
          left: 140,
          width: 340,
          height: 340,
          background: "rgba(99, 102, 241, 0.16)",
        }}
      />
      <div
        className="wp-ambient-orb"
        style={{
          bottom: -120,
          right: -80,
          width: 340,
          height: 340,
          background: "rgba(59, 130, 246, 0.12)",
        }}
      />

      {/* Top Header Bar */}
      <header
        style={{
          position: "relative",
          zIndex: 10,
          padding: "14px 20px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          borderBottom: "1px solid var(--app-border)",
          background: "var(--wp-glass-header)",
          backdropFilter: "blur(12px)",
        }}
      >
        <Space size={12} align="center">
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 11,
              background: "linear-gradient(135deg, #0ea5e9, #4f46e5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#ffffff",
              boxShadow: "0 8px 20px rgba(14, 165, 233, 0.28)",
            }}
          >
            <FundProjectionScreenOutlined style={{ fontSize: 18 }} />
          </div>
          <div>
            <Space size={8} wrap>
              <Title level={5} style={{ margin: 0 }}>
                Progress Pekerjaan Proyek
              </Title>
              <Tag color="success" style={{ margin: 0, borderRadius: 999 }}>
                {summary.totalZones} Zona Aktif
              </Tag>
              <Tag
                color="processing"
                className="font-mono-num"
                style={{ margin: 0, borderRadius: 999 }}
              >
                Total: {summary.weightedProgress}%
              </Tag>
            </Space>
            <Text type="secondary" style={{ fontSize: 12, display: "block" }}>
              Ukuran lingkaran menyesuaikan persentase progress masing-masing zona ·
              Nilai BQ:{" "}
              <span className="font-mono-num">{formatRupiah(summary.totalBudget)}</span>
            </Text>
          </div>
        </Space>

        <Space size={8} wrap>
          <Tooltip title="Muat ulang data dari database">
            <Button
              size="small"
              icon={<ReloadOutlined spin={isFetching} />}
              onClick={() => refetch()}
              data-testid="btn-refresh-progress"
            >
              Muat Ulang
            </Button>
          </Tooltip>
          <Tooltip title="Simulasikan nilai progress secara acak">
            <Button
              size="small"
              icon={<SwapOutlined />}
              onClick={() => handleSafeAction(randomizeAllProgress)}
              data-testid="btn-randomize-progress"
            >
              Acak
            </Button>
          </Tooltip>
          <Tooltip title="Reset semua progress ke nilai awal">
            <Button
              size="small"
              icon={<UndoOutlined />}
              onClick={() =>
                handleSafeAction(
                  resetAllProgress,
                  "Progress seluruh zona direset ke nilai awal",
                )
              }
              data-testid="btn-reset-progress"
            >
              Reset
            </Button>
          </Tooltip>
        </Space>
      </header>

      {/* Error Banner */}
      {isError && (
        <div style={{ padding: "12px 20px 0", position: "relative", zIndex: 10 }}>
          <Alert
            type="error"
            showIcon
            message="Gagal memuat data dari tabel progress_pekerjaan"
            description={error?.message ?? "Terjadi kesalahan saat menghubungi database."}
            action={
              <Button size="small" onClick={() => refetch()}>
                Coba Lagi
              </Button>
            }
          />
        </div>
      )}

      {/* Main Stage */}
      {isLoading ? (
        <div
          style={{
            flex: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 520,
            position: "relative",
            zIndex: 5,
          }}
        >
          <Space direction="vertical" align="center" size={12}>
            <Spin size="large" />
            <Text type="secondary">Memuat data progress pekerjaan...</Text>
          </Space>
        </div>
      ) : (
        <BubbleStage
          zones={zones}
          selectedZoneKey={selectedZoneKey}
          onSelectZone={setSelectedZoneKey}
          onOpenFinalAccount={() => setFinalAccountOpen(true)}
        />
      )}

      {/* Slide-over Zone Detail Drawer */}
      <ZoneDetailDrawer
        zone={selectedZone}
        open={selectedZone !== null}
        onClose={() => setSelectedZoneKey(null)}
        onUpdateProgress={(key, val) =>
          handleSafeAction(() => updateZoneProgress(key, val))
        }
        onUpdateDivisionProgress={(key, div, val) =>
          handleSafeAction(() => updateDivisionProgress(key, div, val))
        }
        onRenameZone={(key, name) =>
          handleSafeAction(() => renameZone(key, name))
        }
        onBoostProgress={(key, delta) =>
          handleSafeAction(() => boostZoneProgress(key, delta))
        }
        onCompleteZone={(key) =>
          handleSafeAction(() => completeZone(key))
        }
      />

      {/* Final Account Summary Modal */}
      <FinalAccountModal
        open={finalAccountOpen}
        zones={zones}
        summary={summary}
        onClose={() => setFinalAccountOpen(false)}
        onSelectZone={(key) => setSelectedZoneKey(key)}
      />
    </div>
  );
};

export default WorkProgressPage;
