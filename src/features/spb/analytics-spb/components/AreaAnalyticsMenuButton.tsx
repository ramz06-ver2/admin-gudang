// src/features/spb/analytics-spb/components/AreaAnalyticsMenuButton.tsx
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import { AppstoreOutlined, CloseOutlined } from "@ant-design/icons";
import { Tag, Tooltip, theme } from "antd";
import { useTheme } from "../../../../shared/theme/ThemeContext";
import { CANONICAL_BUILDINGS } from "../../../work-progress/constants";
import type { ZoneBqCoverageSummary } from "../utils/spbBqMatcher";

export interface AreaAnalyticsMenuButtonProps {
  zones?: ZoneBqCoverageSummary[];
  activeZoneKey?: string;
}

interface FloatingPos {
  x: number;
  y: number;
}

const BUTTON_SIZE = 74;
const VIEWPORT_MARGIN = 12;
const DRAG_THRESHOLD_PX = 6;
const EXIT_ANIMATION_MS = 340;
const POSITION_STORAGE_KEY = "spb-area-menu-position-v1";

const clampPosition = (pos: FloatingPos): FloatingPos => {
  if (typeof window === "undefined") return pos;
  const maxX = Math.max(
    VIEWPORT_MARGIN,
    window.innerWidth - BUTTON_SIZE - VIEWPORT_MARGIN,
  );
  const maxY = Math.max(
    VIEWPORT_MARGIN,
    window.innerHeight - BUTTON_SIZE - VIEWPORT_MARGIN,
  );
  return {
    x: Math.min(Math.max(VIEWPORT_MARGIN, pos.x), maxX),
    y: Math.min(Math.max(VIEWPORT_MARGIN, pos.y), maxY),
  };
};

const getDefaultPosition = (): FloatingPos => {
  if (typeof window === "undefined") return { x: 1000, y: 500 };
  return clampPosition({
    x: window.innerWidth - BUTTON_SIZE - 32,
    y: window.innerHeight - BUTTON_SIZE - 96,
  });
};

const readStoredPosition = (): FloatingPos => {
  try {
    const raw = window.localStorage.getItem(POSITION_STORAGE_KEY);
    if (!raw) return getDefaultPosition();
    const parsed = JSON.parse(raw) as Partial<FloatingPos>;
    if (
      typeof parsed.x === "number" &&
      Number.isFinite(parsed.x) &&
      typeof parsed.y === "number" &&
      Number.isFinite(parsed.y)
    ) {
      return clampPosition({ x: parsed.x, y: parsed.y });
    }
  } catch {
    // abaikan jika storage tidak tersedia
  }
  return getDefaultPosition();
};

const savePosition = (pos: FloatingPos) => {
  try {
    window.localStorage.setItem(POSITION_STORAGE_KEY, JSON.stringify(pos));
  } catch {
    // abaikan jika storage tidak tersedia
  }
};

/**
 * Tombol lingkaran mengambang yang dapat digeser (drag & drop),
 * HANYA ditampilkan di halaman Analitik SPB (`/monitoring-spb/analytics`).
 * Saat diklik:
 * - Lingkaran berputar mulus menjadi ikon X & kotak pilihan area BQ keluar (pop-out).
 * - Saat ditutup (klik silang, klik di luar kotak, atau tombol Escape),
 *   kotak masuk kembali ke lingkaran dengan animasi mulus & ikon X berputar kembali.
 */
export const AreaAnalyticsMenuButton = ({
  zones = [],
  activeZoneKey,
}: AreaAnalyticsMenuButtonProps) => {
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const { isDark } = useTheme();
  const [open, setOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [position, setPosition] = useState<FloatingPos>(() =>
    readStoredPosition(),
  );
  const [isDragging, setIsDragging] = useState(false);

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const positionRef = useRef<FloatingPos>(position);
  positionRef.current = position;

  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMenu = useCallback(() => {
    clearCloseTimer();
    setMenuMounted(true);
    setOpen(true);
  }, [clearCloseTimer]);

  const closeMenu = useCallback(() => {
    clearCloseTimer();
    setOpen(false);
    closeTimerRef.current = window.setTimeout(() => {
      setMenuMounted(false);
      closeTimerRef.current = null;
    }, EXIT_ANIMATION_MS);
  }, [clearCloseTimer]);

  const toggleMenu = useCallback(() => {
    if (open) {
      closeMenu();
    } else {
      openMenu();
    }
  }, [closeMenu, open, openMenu]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  // Tutup saat klik di mana saja di luar tombol lingkaran dan kotak menu
  useEffect(() => {
    if (!open) return;

    const handleOutsidePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (target && wrapperRef.current?.contains(target)) {
        return;
      }
      closeMenu();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };

    document.addEventListener("mousedown", handleOutsidePointerDown);
    document.addEventListener("touchstart", handleOutsidePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsidePointerDown);
      document.removeEventListener("touchstart", handleOutsidePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeMenu, open]);

  useEffect(() => {
    const onResize = () => setPosition((prev) => clampPosition(prev));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const startX = e.clientX ?? 0;
    const startY = e.clientY ?? 0;
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX,
      startY,
      originX: positionRef.current.x,
      originY: positionRef.current.y,
      moved: false,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    const currentX = e.clientX ?? drag.startX;
    const currentY = e.clientY ?? drag.startY;
    const dx = currentX - drag.startX;
    const dy = currentY - drag.startY;

    if (!drag.moved && Math.hypot(dx, dy) >= DRAG_THRESHOLD_PX) {
      drag.moved = true;
    }

    if (drag.moved) {
      const next = clampPosition({
        x: drag.originX + dx,
        y: drag.originY + dy,
      });
      positionRef.current = next;
      setPosition(next);
    }
  };

  const finishDrag = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    e.currentTarget.releasePointerCapture?.(e.pointerId);
    dragStateRef.current = null;
    setIsDragging(false);

    if (drag.moved) {
      savePosition(positionRef.current);
    } else {
      toggleMenu();
    }
  };

  const zoneLookup = new Map(zones.map((z) => [z.zoneKey, z]));
  const items = CANONICAL_BUILDINGS.map((b) => {
    const stat = zoneLookup.get(b.key);
    return {
      key: b.key,
      name: stat?.zoneName ?? b.defaultName,
      accent: b.theme.accent,
      coveragePercent: stat?.coveragePercent ?? null,
    };
  });

  const handleSelectZone = (zoneKey: string) => {
    clearCloseTimer();
    setOpen(false);
    setMenuMounted(false);
    navigate(`/monitoring-spb/analytics/area/${encodeURIComponent(zoneKey)}`);
  };

  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : 1280;
  const openToRight = position.x < viewportWidth / 2;
  const isClosing = menuMounted && !open;

  return (
    <div
      ref={wrapperRef}
      data-testid="area-analytics-floating-wrapper"
      style={{
        position: "fixed",
        left: position.x,
        top: position.y,
        zIndex: 1200,
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
      }}
    >
      {/* Menu pilihan area: animasi keluar (open) & animasi masuk kembali (closing) */}
      {menuMounted && (
        <div
          role="menu"
          aria-label="Daftar Area BQ"
          data-testid="area-analytics-menu"
          data-state={open ? "open" : "closing"}
          style={{
            position: "absolute",
            top: "50%",
            transform: "translateY(-50%)",
            ...(openToRight
              ? { left: BUTTON_SIZE + 14 }
              : { right: BUTTON_SIZE + 14 }),
            display: "flex",
            flexDirection: "column",
            gap: 8,
            maxHeight: "65vh",
            overflowY: "auto",
            padding: 6,
            pointerEvents: open ? "auto" : "none",
          }}
        >
          {items.map((item, idx) => {
            const isActive = activeZoneKey === item.key;
            const animClass = open
              ? openToRight
                ? "area-menu-pill-from-left"
                : "area-menu-pill-from-right"
              : openToRight
                ? "area-menu-pill-hide-to-left"
                : "area-menu-pill-hide-to-right";
            const delayMs = isClosing
              ? (items.length - 1 - idx) * 18
              : idx * 34;

            return (
              <button
                key={`${item.key}-${open ? "in" : "out"}`}
                type="button"
                role="menuitem"
                data-testid={`area-menu-item-${item.key}`}
                className={animClass}
                onClick={() => handleSelectZone(item.key)}
                style={{
                  minWidth: 204,
                  padding: "10px 16px",
                  borderRadius: 14,
                  background: isActive
                    ? token.colorPrimaryBg
                    : token.colorBgElevated,
                  border: `1.5px solid ${
                    isActive ? token.colorPrimary : token.colorBorder
                  }`,
                  color: token.colorText,
                  boxShadow: isDark
                    ? "0 8px 22px rgba(0, 0, 0, 0.45)"
                    : "0 8px 20px rgba(15, 23, 42, 0.12)",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 12,
                  fontSize: 13.5,
                  fontWeight: 600,
                  animationDelay: `${delayMs}ms`,
                  transition: "border-color 0.18s ease, box-shadow 0.18s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = item.accent;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = isActive
                    ? token.colorPrimary
                    : token.colorBorder;
                }}
              >
                <span
                  style={{ display: "inline-flex", alignItems: "center", gap: 9 }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: "50%",
                      background: item.accent,
                      boxShadow: `0 0 8px ${item.accent}`,
                      flexShrink: 0,
                    }}
                  />
                  <span>{item.name}</span>
                </span>
                {item.coveragePercent !== null && (
                  <Tag
                    className="font-mono-num"
                    color={item.coveragePercent >= 50 ? "green" : "blue"}
                    style={{
                      margin: 0,
                      borderRadius: 999,
                      fontSize: 11,
                      fontWeight: 700,
                      lineHeight: "18px",
                    }}
                  >
                    {item.coveragePercent.toFixed(1)}%
                  </Tag>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Tombol Lingkaran Ganda dengan animasi rotasi menjadi X */}
      <Tooltip
        title={
          isDragging
            ? undefined
            : open
              ? "Tutup pilihan area (seret untuk geser)"
              : "Cek Cakupan SPB vs BQ per Area (seret untuk geser)"
        }
        placement={openToRight ? "right" : "left"}
      >
        <button
          type="button"
          aria-label={open ? "Tutup menu area BQ" : "Buka menu area BQ"}
          aria-expanded={open}
          data-testid="area-analytics-toggle-button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          style={{
            width: BUTTON_SIZE,
            height: BUTTON_SIZE,
            borderRadius: "50%",
            padding: 5,
            background: open
              ? `linear-gradient(135deg, ${token.colorError}, #fb923c)`
              : `linear-gradient(135deg, #38bdf8, ${token.colorPrimary}, #7c3aed)`,
            border: "none",
            cursor: isDragging ? "grabbing" : "grab",
            touchAction: "none",
            userSelect: "none",
            boxShadow: open
              ? "0 10px 28px rgba(244, 63, 94, 0.42)"
              : "0 10px 28px rgba(37, 99, 235, 0.42)",
            transform: open ? "rotate(180deg) scale(1.04)" : "rotate(0deg) scale(1)",
            transition: isDragging
              ? "none"
              : "transform 0.36s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.25s ease, box-shadow 0.25s ease",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              position: "relative",
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              background: isDark
                ? "radial-gradient(circle at 30% 25%, #1e293b 0%, #0f172a 100%)"
                : "radial-gradient(circle at 30% 25%, #ffffff 0%, #f1f5f9 100%)",
              border: `2px solid ${token.colorBorderSecondary}`,
              pointerEvents: "none",
              overflow: "hidden",
            }}
          >
            {/* Layer ikon menu (berputar keluar saat dibuka) */}
            <span
              className="area-fab-icon-layer"
              aria-hidden={open}
              style={{
                fontSize: 23,
                color: token.colorPrimary,
                opacity: open ? 0 : 1,
                transform: open
                  ? "rotate(-180deg) scale(0.35)"
                  : "rotate(0deg) scale(1)",
              }}
            >
              <AppstoreOutlined />
            </span>

            {/* Layer ikon X (berputar masuk saat dibuka) */}
            <span
              className="area-fab-icon-layer"
              aria-hidden={!open}
              style={{
                fontSize: 23,
                color: token.colorError,
                opacity: open ? 1 : 0,
                transform: open
                  ? "rotate(180deg) scale(1)"
                  : "rotate(0deg) scale(0.35)",
              }}
            >
              <CloseOutlined />
            </span>
          </div>
        </button>
      </Tooltip>
    </div>
  );
};
