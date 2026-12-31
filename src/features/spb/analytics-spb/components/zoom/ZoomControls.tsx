import { theme } from "antd";
import { useTheme } from "../../../../../shared/theme/ThemeContext";
import { ZOOM_MAX, ZOOM_MIN } from "../../hooks/zoom/useZoom";

interface Props {
  zoom: number;
  onIn: () => void;
  onOut: () => void;
  onReset: () => void;
  placement?: "top" | "bottom";
}

export const ZoomControls = ({
  zoom,
  onIn,
  onOut,
  onReset,
  placement = "top",
}: Props) => {
  const { isDark } = useTheme();
  const { token } = theme.useToken();

  const btn: React.CSSProperties = {
    width: 28,
    height: 28,
    border: `1px solid ${token.colorBorderSecondary}`,
    borderRadius: 7,
    background: isDark ? "rgba(15, 23, 42, 0.85)" : token.colorBgContainer,
    color: token.colorText,
    fontSize: 15,
    fontWeight: 600,
    lineHeight: 1,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "border-color 0.15s ease, background 0.15s ease",
  };

  return (
    <div
      style={{
        position: "absolute",
        right: 14,
        [placement]: 12,
        zIndex: 10,
        display: "flex",
        alignItems: "center",
        gap: 6,
        padding: "5px 7px",
        background: isDark
          ? "rgba(15, 23, 42, 0.86)"
          : "rgba(255, 255, 255, 0.92)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        border: `1px solid ${token.colorBorderSecondary}`,
        borderRadius: 10,
        boxShadow: token.boxShadowTertiary,
      }}
    >
      <button
        type="button"
        aria-label="Perkecil (zoom out)"
        title="Perkecil"
        style={{ ...btn, opacity: zoom <= ZOOM_MIN ? 0.4 : 1 }}
        onClick={onOut}
        disabled={zoom <= ZOOM_MIN}
      >
        −
      </button>
      <span
        className="font-mono-num"
        style={{
          minWidth: 44,
          textAlign: "center",
          fontSize: 12,
          fontWeight: 600,
          color: token.colorTextSecondary,
        }}
      >
        {Math.round(zoom * 100)}%
      </span>
      <button
        type="button"
        aria-label="Perbesar (zoom in)"
        title="Perbesar"
        style={{ ...btn, opacity: zoom >= ZOOM_MAX ? 0.4 : 1 }}
        onClick={onIn}
        disabled={zoom >= ZOOM_MAX}
      >
        +
      </button>
      <button
        type="button"
        aria-label="Reset zoom"
        title="Reset zoom"
        style={{ ...btn, width: "auto", padding: "0 9px", fontSize: 12 }}
        onClick={onReset}
      >
        Reset
      </button>
    </div>
  );
};
