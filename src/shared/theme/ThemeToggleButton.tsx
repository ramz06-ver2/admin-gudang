import { Button, Tooltip } from "antd";
import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { useTheme } from "./ThemeContext";

interface ThemeToggleButtonProps {
  collapsed?: boolean;
  block?: boolean;
  size?: "small" | "middle" | "large";
}

export const ThemeToggleButton = ({
  collapsed = false,
  block = false,
  size = "small",
}: ThemeToggleButtonProps) => {
  const { isDark, toggleTheme } = useTheme();

  const label = isDark ? "Mode Terang" : "Mode Gelap";
  const ariaLabel = isDark ? "Ubah ke Mode Terang" : "Ubah ke Mode Gelap";

  const button = (
    <Button
      type="default"
      size={size}
      block={block}
      icon={isDark ? <SunOutlined /> : <MoonOutlined />}
      onClick={toggleTheme}
      aria-label={ariaLabel}
      data-testid="theme-toggle-button"
    >
      {!collapsed && label}
    </Button>
  );

  return collapsed ? <Tooltip title={label}>{button}</Tooltip> : button;
};
