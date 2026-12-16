import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import { ConfigProvider } from "antd";
import {
  DEFAULT_THEME_MODE,
  applyDocumentTheme,
  createAntdThemeConfig,
  persistThemeMode,
  readStoredThemeMode,
  type ThemeMode,
} from "./themeConfig";

export {
  DEFAULT_THEME_MODE,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from "./themeConfig";

export interface ThemeContextValue {
  mode: ThemeMode;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const defaultContextValue: ThemeContextValue = {
  mode: DEFAULT_THEME_MODE,
  isDark: DEFAULT_THEME_MODE === "dark",
  setThemeMode: () => {},
  toggleTheme: () => {},
};

const ThemeContext = createContext<ThemeContextValue>(defaultContextValue);

interface ThemeProviderProps extends PropsWithChildren {
  initialMode?: ThemeMode;
}

export const ThemeProvider = ({ children, initialMode }: ThemeProviderProps) => {
  const [mode, setModeState] = useState<ThemeMode>(
    () => initialMode ?? readStoredThemeMode(),
  );

  useEffect(() => {
    applyDocumentTheme(mode);
    persistThemeMode(mode);
  }, [mode]);

  const setThemeMode = useCallback((nextMode: ThemeMode) => {
    setModeState(nextMode);
  }, []);

  const toggleTheme = useCallback(() => {
    setModeState((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      mode,
      isDark: mode === "dark",
      setThemeMode,
      toggleTheme,
    }),
    [mode, setThemeMode, toggleTheme],
  );

  const antdThemeConfig = useMemo(() => createAntdThemeConfig(mode), [mode]);

  return (
    <ThemeContext.Provider value={contextValue}>
      <ConfigProvider theme={antdThemeConfig}>{children}</ConfigProvider>
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextValue => useContext(ThemeContext);
