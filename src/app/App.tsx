import { Suspense, lazy } from "react";
import { Refine, Authenticated } from "@refinedev/core";
import { QueryClientProvider } from "@tanstack/react-query";
import routerBindings, {
  UnsavedChangesNotifier,
  DocumentTitleHandler,
} from "@refinedev/react-router-v6";
import { BrowserRouter, Routes, Route, Outlet, Navigate, useNavigate } from "react-router-dom";
import { dataProvider } from "@refinedev/supabase";
import { App as AntdApp, Spin } from "antd";
import {
  DashboardOutlined,
  AppstoreOutlined,
  FileTextOutlined,
  PieChartOutlined,
  PlusCircleOutlined,
  SendOutlined,
  BellOutlined,
} from "@ant-design/icons";

import { supabaseClient } from "../shared/lib/supabaseClient";
import { appQueryClient } from "../shared/lib/queryClient";
import { ThemeProvider } from "../shared/theme/ThemeContext";
import { authProvider } from "./providers/authProvider";
import { accessControlProvider } from "./providers/accessControlProvider";
import { AdminLayout } from "../shared/layout/AdminLayout";
import { HttpErrorView } from "../shared/components/HttpErrorView";

const DashboardPage = lazy(() => import("../features/dashboard/pages/DashboardPage"));
const EntryPage = lazy(() => import("../features/stock-out/pages/EntryPage"));
const InventoryPage = lazy(() => import("../features/products/pages/InventoryPage"));
const LoginPage = lazy(() => import("../features/auth/pages/LoginPage"));
const NotificationsPage = lazy(() => import("../features/auth/pages/NotificationsPage"));
const MonitoringSPBPage = lazy(() => import("../features/spb/spb-monitoring/pages/MonitoringSPBPage"));
const MonitoringSPBDetailPage = lazy(() => import("../features/spb/spb-monitoring/pages/MonitoringSPBDetailPage"));
const MonitoringSPBItemDetailPage = lazy(() => import("../features/spb/spb-monitoring/pages/MonitoringSPBItemDetailPage"));
const SpbAnalyticsPage = lazy(() => import("../features/spb/analytics-spb/pages/SpbAnalyticsPage"));
const SpbAreaBqAnalyticsPage = lazy(() => import("../features/spb/analytics-spb/pages/SpbAreaBqAnalyticsPage"));
const SpbAreaBqSpbDetailPage = lazy(() => import("../features/spb/analytics-spb/pages/SpbAreaBqSpbDetailPage"));
const ProductCreatePage = lazy(() => import("../features/products/pages/ProductCreatePage"));
const WorkProgressPage = lazy(() => import("../features/work-progress/pages/WorkProgressPage"));

const PageLoader = () => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      alignItems: "center",
      gap: 12,
      height: "100vh",
    }}
  >
    <Spin size="large" />
  </div>
);

const NotFoundRoute = () => {
  const navigate = useNavigate();
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <HttpErrorView
        status={404}
        context="Router:NotFound"
        onBack={() => navigate(-1)}
        onHome={() => navigate("/dashboard", { replace: true })}
      />
    </div>
  );
};

function App() {
  return (
    <QueryClientProvider client={appQueryClient}>
      <BrowserRouter>
        <ThemeProvider>
          <AntdApp>
            <Refine
              dataProvider={dataProvider(supabaseClient)}
              authProvider={authProvider}
              accessControlProvider={accessControlProvider}
              routerProvider={routerBindings}
              resources={[
                {
                  name: "dashboard",
                  list: "/dashboard",
                  meta: { label: "Dashboard", icon: <DashboardOutlined /> },
                },
                {
                  name: "barang",
                  list: "/inventory",
                  meta: { label: "Inventory", icon: <AppstoreOutlined /> },
                },
                {
                  name: "spb",
                  list: "/monitoring-spb",
                  meta: { label: "Monitoring SPB", icon: <FileTextOutlined /> },
                },
                {
                  name: "progress_pekerjaan",
                  list: "/progress-pekerjaan",
                  meta: { label: "Progress Pekerjaan", icon: <PieChartOutlined /> },
                },
                {
                  name: "barang_masuk",
                  list: "/products/create",
                  meta: { label: "Tambah Barang Masuk", icon: <PlusCircleOutlined /> },
                },
                {
                  name: "pengeluaran",
                  list: "/entry",
                  meta: { label: "Pengeluaran Barang", icon: <SendOutlined /> },
                },
                {
                  name: "notifications",
                  list: "/notifications",
                  meta: { label: "Notifikasi", icon: <BellOutlined /> },
                },
              ]}
              options={{
                syncWithLocation: true,
                warnWhenUnsavedChanges: true,
                reactQuery: { clientConfig: appQueryClient },
              }}
            >
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/" element={<Navigate to="/dashboard" replace />} />

                  {/* Public routes */}
                  <Route
                    element={
                      <AdminLayout>
                        <Outlet />
                      </AdminLayout>
                    }
                  >
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/inventory" element={<InventoryPage />} />

                    <Route path="/monitoring-spb" element={<MonitoringSPBPage />} />
                    <Route path="/monitoring-spb/detail" element={<MonitoringSPBDetailPage />} />
                    <Route path="/monitoring-spb/item/:id" element={<MonitoringSPBItemDetailPage />} />
                  </Route>

                  {/* Authenticated routes (Admin, Supervisor, Super User) */}
                  <Route
                    element={
                      <Authenticated
                        key="admin-routes"
                        fallback={<Navigate to="/login" replace />}
                      >
                        <AdminLayout>
                          <Outlet />
                        </AdminLayout>
                      </Authenticated>
                    }
                  >
                    <Route path="/monitoring-spb/analytics" element={<SpbAnalyticsPage />} />
                    <Route path="/monitoring-spb/analytics/area/:zoneKey" element={<SpbAreaBqAnalyticsPage />} />
                    <Route path="/monitoring-spb/analytics/area/:zoneKey/spb/:noSpb" element={<SpbAreaBqSpbDetailPage />} />
                    <Route path="/progress-pekerjaan" element={<WorkProgressPage />} />
                    <Route path="/products/create" element={<ProductCreatePage />} />
                    <Route path="/entry" element={<EntryPage />} />
                    <Route path="/notifications" element={<NotificationsPage />} />
                  </Route>

                  <Route path="*" element={<NotFoundRoute />} />
                </Routes>
              </Suspense>
              <UnsavedChangesNotifier />
              <DocumentTitleHandler />
            </Refine>
          </AntdApp>
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
