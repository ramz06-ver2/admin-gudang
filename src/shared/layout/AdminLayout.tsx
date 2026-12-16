// src/shared/layout/AdminLayout.tsx
import { useState, useEffect, type PropsWithChildren } from "react";
import { ThemedLayoutV2, ThemedSiderV2 } from "@refinedev/antd";
import { useGetIdentity, useLogout } from "@refinedev/core";
import { useNavigate } from "react-router-dom";
import { Badge, Button, Space, Tag, Typography, theme } from "antd";
import {
  LogoutOutlined,
  LoginOutlined,
  DownOutlined,
  UpOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
  BellOutlined,
  CrownOutlined,
} from "@ant-design/icons";
import { GlobalSearch } from "../components/GlobalSearch";
import { ThemeToggleButton } from "../theme/ThemeToggleButton";
import { ChatbotWidget } from "../../features/chatbot/ChatbotWidget";
import type { UserRole } from "../types";
import { getPendingRequestsCount } from "../../features/auth/accountRequests";
import {
  AUTH_CHANGED_EVENT,
  getStoredUser,
} from "../../app/providers/authProvider";
import {
  canApproveAccounts,
  getRoleDefinition,
  isAuthenticatedRole,
  isSuperUser,
} from "../../app/providers/accessControlProvider";

const { Text } = Typography;

interface IdentityUser {
  id: string;
  name: string;
  email?: string;
  role: UserRole;
}

const useCurrentUser = () => {
  const { data: identity } = useGetIdentity<IdentityUser>();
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

  const role: UserRole = identity?.role ?? stored?.role ?? "user";
  return { identity, stored, role };
};

const SuperUserChatbot = () => {
  const { role } = useCurrentUser();
  return isSuperUser(role) ? <ChatbotWidget /> : null;
};

const CustomLogoWithDropdown = ({ collapsed }: { collapsed?: boolean }) => {
  const [openMenu, setOpenMenu] = useState(false);
  const { identity, stored, role } = useCurrentUser();
  const { mutate: logout } = useLogout();
  const navigate = useNavigate();
  const { token } = theme.useToken();
  
  const roleDef = getRoleDefinition(role);
  const isSuper = isSuperUser(role);
  const isLoggedIn = isAuthenticatedRole(role);
  const pendingCount = canApproveAccounts(role) ? getPendingRequestsCount() : 0;

  const badgeText = roleDef.badge;
  
  // 🔧 PERBAIKAN: Hanya tampilkan teks jika user adalah Superuser
  const roleLabel = isSuper ? "Mode Superuser" : null;

  const getBadgeGradient = () => {
    if (isSuper) return "linear-gradient(135deg, #722ed1, #531dab)";
    if (roleDef.key === "supervisor") return "linear-gradient(135deg, #13c2c2, #006d75)";
    if (isLoggedIn) return "linear-gradient(135deg, #1677ff, #0e4fb8)";
    return "linear-gradient(135deg, #52c41a, #389e0d)";
  };

  return (
    <div style={{ width: "100%", userSelect: "none" }}>
      <div
        onClick={() => setOpenMenu((prev) => !prev)}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
          gap: 10,
          cursor: "pointer",
          padding: "4px 6px",
          borderRadius: 8,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: getBadgeGradient(),
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            {badgeText}
          </div>
          {!collapsed && (
            <div style={{ lineHeight: 1.2 }}>
              <div style={{ fontWeight: 700, fontSize: 15, color: token.colorText }}>
                Admin Stock
              </div>
              {/* 🔧 PERBAIKAN: Hanya render elemen Text jika roleLabel tidak null */}
              {roleLabel && (
                <Text type="secondary" style={{ fontSize: 11 }}>
                  {roleLabel}
                </Text>
              )}
            </div>
          )}
        </div>
        {!collapsed && (
          <span style={{ fontSize: 11, color: token.colorTextSecondary }}>
            {openMenu ? <UpOutlined /> : <DownOutlined />}
          </span>
        )}
      </div>

      {openMenu && !collapsed && (
        <div
          style={{
            marginTop: 8,
            padding: "10px 12px",
            background: token.colorFillAlter,
            borderRadius: 10,
            border: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <Text style={{ fontSize: 12 }} strong ellipsis>
              {identity?.name ?? stored?.name ?? "User"}
            </Text>
            <Tag
              color={roleDef.color}
              icon={
                isSuper ? (
                  <CrownOutlined />
                ) : isLoggedIn ? (
                  <SafetyCertificateOutlined />
                ) : (
                  <UserOutlined />
                )
              }
              style={{ margin: 0, fontSize: 11 }}
            >
              {isLoggedIn ? roleDef.label : "Public"}
            </Tag>
          </div>

          <Space direction="vertical" size={6} style={{ width: "100%" }}>
            <ThemeToggleButton block size="small" />

            {canApproveAccounts(role) && (
              <Badge count={pendingCount} size="small" style={{ width: "100%" }}>
                <Button
                  size="small"
                  block
                  icon={<BellOutlined />}
                  onClick={() => {
                    setOpenMenu(false);
                    navigate("/notifications");
                  }}
                >
                  Notifikasi Persetujuan
                </Button>
              </Badge>
            )}

            {isLoggedIn ? (
              <Button
                danger
                type="primary"
                size="small"
                block
                icon={<LogoutOutlined />}
                onClick={() => {
                  setOpenMenu(false);
                  logout();
                }}
              >
                Logout
              </Button>
            ) : (
              <Button
                type="primary"
                size="small"
                block
                icon={<LoginOutlined />}
                onClick={() => {
                  setOpenMenu(false);
                  navigate("/login");
                }}
              >
                Login / Buat Akun
              </Button>
            )}
          </Space>
        </div>
      )}
    </div>
  );
};

export const AdminLayout = ({ children }: PropsWithChildren) => (
  <ThemedLayoutV2
    Header={() => null}
    Sider={() => (
      <ThemedSiderV2
        Title={CustomLogoWithDropdown}
        render={({ items, collapsed }) => (
          <>
            {items}
            <div
              style={{
                padding: collapsed ? "12px 8px" : "12px 16px",
                marginTop: "auto",
              }}
            >
              <ThemeToggleButton collapsed={collapsed} block={!collapsed} size="middle" />
            </div>
          </>
        )}
      />
    )}
  >
    <GlobalSearch />
    {children}
    <SuperUserChatbot />
  </ThemedLayoutV2>
);