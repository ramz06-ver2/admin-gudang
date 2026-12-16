import { theme as antdTheme, type ThemeConfig } from "antd";

export type ThemeMode = "dark" | "light";

export const DEFAULT_THEME_MODE: ThemeMode = "dark";
export const THEME_STORAGE_KEY = "admin-stock-theme-mode";

export function isValidThemeMode(value: unknown): value is ThemeMode {
  return value === "dark" || value === "light";
}

export function readStoredThemeMode(): ThemeMode {
  try {
    if (typeof window === "undefined") return DEFAULT_THEME_MODE;
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isValidThemeMode(stored) ? stored : DEFAULT_THEME_MODE;
  } catch {
    return DEFAULT_THEME_MODE;
  }
}

export function persistThemeMode(mode: ThemeMode): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function applyDocumentTheme(mode: ThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.classList.toggle("dark", mode === "dark");
  root.classList.toggle("light", mode === "light");
  root.style.colorScheme = mode;
}

export function createAntdThemeConfig(mode: ThemeMode): ThemeConfig {
  const isDark = mode === "dark";

  return {
    algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: isDark ? "#38bdf8" : "#1677ff",
      colorInfo: isDark ? "#38bdf8" : "#1677ff",
      borderRadius: 10,
      fontFamily:
        "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      ...(isDark
        ? {
            colorBgBase: "#070b14",
            colorBgLayout: "#070b14",
            colorBgContainer: "#0f172a",
            colorBgElevated: "#131e36",
            colorBorder: "rgba(148, 163, 184, 0.16)",
            colorBorderSecondary: "rgba(148, 163, 184, 0.1)",
            colorText: "#f1f5f9",
            colorTextSecondary: "#94a3b8",
          }
        : {
            colorBgLayout: "#f4f7fb",
            colorBgContainer: "#ffffff",
          }),
    },
    components: {
      Layout: isDark
        ? {
            siderBg: "#090f1d",
            headerBg: "#090f1d",
            bodyBg: "#070b14",
            triggerBg: "#0f172a",
          }
        : {
            siderBg: "#ffffff",
            headerBg: "#ffffff",
            bodyBg: "#f4f7fb",
          },
      Menu: isDark
        ? {
            itemBg: "transparent",
            subMenuItemBg: "transparent",
            itemSelectedBg: "rgba(56, 189, 248, 0.14)",
            itemSelectedColor: "#38bdf8",
            itemHoverBg: "rgba(148, 163, 184, 0.08)",
          }
        : {},
      Card: {
        borderRadiusLG: 14,
      },
    },
  };
}
