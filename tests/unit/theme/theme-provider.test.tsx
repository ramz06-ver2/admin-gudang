import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { theme as antdTheme } from "antd";
import {
  ThemeProvider,
  useTheme,
  DEFAULT_THEME_MODE,
  THEME_STORAGE_KEY,
} from "@/shared/theme/ThemeContext";
import { ThemeToggleButton } from "@/shared/theme/ThemeToggleButton";
import {
  createAntdThemeConfig,
  isValidThemeMode,
  readStoredThemeMode,
} from "@/shared/theme/themeConfig";

const ThemeInspector = () => {
  const { mode, isDark, setThemeMode } = useTheme();
  return (
    <div>
      <span data-testid="theme-mode">{mode}</span>
      <span data-testid="theme-is-dark">{String(isDark)}</span>
      <ThemeToggleButton />
      <button type="button" onClick={() => setThemeMode("light")}>
        Force Light
      </button>
      <button type="button" onClick={() => setThemeMode("dark")}>
        Force Dark
      </button>
    </div>
  );
};

describe("Global Dark Mode (ThemeProvider & ThemeToggleButton)", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.classList.remove("dark", "light");
    document.documentElement.style.colorScheme = "";
  });

  it("defaults to dark mode when localStorage is empty and applies document attributes", () => {
    expect(DEFAULT_THEME_MODE).toBe("dark");
    expect(readStoredThemeMode()).toBe("dark");

    render(
      <ThemeProvider>
        <ThemeInspector />
      </ThemeProvider>,
    );

    expect(screen.getByTestId("theme-mode")).toHaveTextContent("dark");
    expect(screen.getByTestId("theme-is-dark")).toHaveTextContent("true");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.classList.contains("light")).toBe(false);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("toggles between dark and light mode and persists preference", () => {
    render(
      <ThemeProvider>
        <ThemeInspector />
      </ThemeProvider>,
    );

    const toggleBtn = screen.getByTestId("theme-toggle-button");
    expect(toggleBtn).toHaveTextContent("Mode Terang");

    fireEvent.click(toggleBtn);
    expect(screen.getByTestId("theme-mode")).toHaveTextContent("light");
    expect(screen.getByTestId("theme-is-dark")).toHaveTextContent("false");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(toggleBtn).toHaveTextContent("Mode Gelap");

    fireEvent.click(toggleBtn);
    expect(screen.getByTestId("theme-mode")).toHaveTextContent("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });

  it("restores stored light mode preference on mount and ignores corrupted storage values", () => {
    localStorage.setItem(THEME_STORAGE_KEY, "light");
    expect(readStoredThemeMode()).toBe("light");

    const { unmount } = render(
      <ThemeProvider>
        <ThemeInspector />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("theme-mode")).toHaveTextContent("light");
    unmount();

    localStorage.setItem(THEME_STORAGE_KEY, "invalid-theme");
    expect(isValidThemeMode("invalid-theme")).toBe(false);
    expect(readStoredThemeMode()).toBe("dark");
  });

  it("produces matching Ant Design dark and default algorithms", () => {
    const darkCfg = createAntdThemeConfig("dark");
    const lightCfg = createAntdThemeConfig("light");

    expect(darkCfg.algorithm).toBe(antdTheme.darkAlgorithm);
    expect(lightCfg.algorithm).toBe(antdTheme.defaultAlgorithm);
  });
});
