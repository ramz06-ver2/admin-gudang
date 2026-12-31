import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import { useGetIdentity } from "@refinedev/core";
import {
  BarChartOutlined,
  CloseOutlined,
  LineChartOutlined,
  PieChartOutlined,
  RightOutlined,
} from "@ant-design/icons";
import { Tag, Tooltip, theme } from "antd";
import {
  AUTH_CHANGED_EVENT,
  getStoredUser,
} from "../../../../app/providers/authProvider";
import { canAccessSpbAnalytics } from "../../../../app/providers/accessControlProvider";
import { useTheme } from "../../../../shared/theme/ThemeContext";
import type { UserRole } from "../../../../shared/types";
import { CANONICAL_BUILDINGS } from "../../../work-progress/constants";
import { BAR_COLORS, useSpbAnalytics } from "../useSpbAnalytics";
import { useBqCoverage } from "../useBqCoverage";

interface FloatingPos {
  x: number;
  y: number;
}

const BUTTON_SIZE = 78;
const VIEWPORT_MARGIN = 12;
const DRAG_THRESHOLD_PX = 6;
const EXIT_ANIMATION_MS = 280;
const POSITION_STORAGE_KEY = "spb-analytics-fab-position-v1";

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
    x: window.innerWidth - BUTTON_SIZE - 28,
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
    // abaikan bila localStorage tidak tersedia
  }
  return getDefaultPosition();
};

const savePosition = (pos: FloatingPos) => {
  try {
    window.localStorage.setItem(POSITION_STORAGE_KEY, JSON.stringify(pos));
  } catch {
    // abaikan bila localStorage tidak tersedia
  }
};

/**
 * Tombol lingkaran grafik mengambang di halaman Monitoring SPB (khusus Superuser):
 * - Bisa digeser (drag & drop) dengan posisi tersimpan di localStorage.
 * - Saat diklik, lingkaran berputar menjadi ikon X dan memunculkan 2 pilihan:
 *   1. Grafik Kedatangan Barang -> `/monitoring-spb/analytics`
 *   2. Presentase SPB -> langsung membuka daftar area BQ agar routing lebih dekat!
 * - Tertutup dengan animasi saat klik silang, klik area luar, atau tekan Escape.
 */
export const SpbAnalyticsButton = () => {
  const navigate = useNavigate();
  const { token } = theme.useToken();
  const { isDark } = useTheme();
  const { data: identity } = useGetIdentity<{ role: UserRole }>();
  const [stored, setStored] = useState(() => getStoredUser());

  const [open, setOpen] = useState(false);
  const [menuMounted, setMenuMounted] = useState(false);
  const [showAreas, setShowAreas] = useState(false);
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

  useEffect(() => {
    const syncAuth = () => setStored(getStoredUser());
    window.addEventListener(AUTH_CHANGED_EVENT, syncAuth);
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener(AUTH_CHANGED_EVENT, syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  const effectiveRole: UserRole = identity?.role ?? stored?.role ?? "user";
  const hasAccess = canAccessSpbAnalytics(effectiveRole);

  const { data } = useSpbAnalytics({ enabled: hasAccess });
  const { snapshot: bqSnapshot } = useBqCoverage({
    enabled: hasAccess && open && showAreas,
  });

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMenu = useCallback(() => {
    clearCloseTimer();
    setShowAreas(false);
    setMenuMounted(true);
    setOpen(true);
  }, [clearCloseTimer]);

  const closeMenu = useCallback(() => {
    clearCloseTimer();
    setOpen(false);
    closeTimerRef.current = window.setTimeout(() => {
      setMenuMounted(false);
      setShowAreas(false);
      closeTimerRef.current = null;
    }, EXIT_ANIMATION_MS);
  }, [clearCloseTimer]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node | null;
      if (target && wrapperRef.current?.contains(target)) return;
      closeMenu();
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [closeMenu, open]);

  useEffect(() => {
    const onResize = () => setPosition((prev) => clampPosition(prev));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const { gradient, hasData, arrivedPct, tooltipText } = useMemo(() => {
    if (!data) {
      return {
        gradient: token.colorBorderSecondary,
        hasData: false,
        arrivedPct: null as number | null,
        tooltipText: "Memuat analitik SPB... (seret untuk geser)",
      };
    }

    const values = data.barData.map((b) => b.value);
    const sum = values.reduce((s, v) => s + v, 0);

    if (sum === 0) {
      return {
        gradient: token.colorBorderSecondary,
        hasData: false,
        arrivedPct: null as number | null,
        tooltipText: "Menu Analitik SPB (seret untuk geser)",
      };
    }

    const pctA = (values[0] / sum) * 100;
    const pctB = (values[1] / sum) * 100;
    const pctC = (values[2] / sum) * 100;
    const arrivedRatio =
      data.totalItems > 0 ? (data.itemsArrived / data.totalItems) * 100 : 0;

    const ringGradient = `conic-gradient(
      from -90deg,
      ${BAR_COLORS.diajukan} 0% ${pctA}%,
      ${BAR_COLORS.po} ${pctA}% ${pctA + pctB}%,
      ${BAR_COLORS.datang} ${pctA + pctB}% 100%
    )`;

    return {
      gradient: ringGradient,
      hasData: true,
      arrivedPct: Math.round(arrivedRatio),
      tooltipText: (
        <div style={{ fontSize: 12.5, lineHeight: 1.75, padding: "2px 4px" }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>
            Menu Analitik SPB (seret untuk geser)
          </div>
          <div style={{ color: BAR_COLORS.diajukan }}>
            ● Diajukan: <strong>{values[0]}</strong> ({pctA.toFixed(1)}%)
          </div>
          <div style={{ color: BAR_COLORS.po }}>
            ● Material PO: <strong>{values[1]}</strong> ({pctB.toFixed(1)}%)
          </div>
          <div style={{ color: BAR_COLORS.datang }}>
            ● Material On Site: <strong>{values[2]}</strong> ({pctC.toFixed(1)}%)
          </div>
        </div>
      ),
    };
  }, [data, token.colorBorderSecondary]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX ?? 0,
      startY: e.clientY ?? 0,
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

    const dx = (e.clientX ?? drag.startX) - drag.startX;
    const dy = (e.clientY ?? drag.startY) - drag.startY;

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
    } else if (open) {
      closeMenu();
    } else {
      openMenu();
    }
  };

  if (!hasAccess) {
    return null;
  }

  const viewportWidth =
    typeof window !== "undefined" ? window.innerWidth : 1280;
  const openToRight = position.x < viewportWidth / 2;

  const zoneLookup = new Map((bqSnapshot?.zones ?? []).map((z) => [z.zoneKey, z]));
  const areaItems = CANONICAL_BUILDINGS.map((b) => {
    const stat = zoneLookup.get(b.key);
    return {
      key: b.key,
      name: stat?.zoneName ?? b.defaultName,
      accent: b.theme.accent,
      coveragePercent: stat?.coveragePercent ?? null,
    };
  });

  const navigateAndClose = (path: string) => {
    clearCloseTimer();
    setOpen(false);
    setMenuMounted(false);
    setShowAreas(false);
    navigate(path);
  };

  const animClass = open
    ? openToRight
      ? "area-menu-pill-from-left"
      : "area-menu-pill-from-right"
    : openToRight
      ? "area-menu-pill-hide-to-left"
      : "area-menu-pill-hide-to-right";

  const pillBaseStyle: React.CSSProperties = {
    minWidth: 230,
    padding: "11px 16px",
    borderRadius: 14,
    background: token.colorBgElevated,
    border: `1.5px solid ${token.colorBorder}`,
    color: token.colorText,
    boxShadow: isDark
      ? "0 8px 22px rgba(0, 0, 0, 0.48)"
      : "0 8px 20px rgba(15, 23, 42, 0.12)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    fontSize: 13.5,
    fontWeight: 600,
  };

  return (
    <div
      ref={wrapperRef}
      data-testid="spb-analytics-floating-wrapper"
      style={{
        position: "fixed",
        left: position.x,
        top: position.y,
        zIndex: 1200,
        width: BUTTON_SIZE,
        height: BUTTON_SIZE,
      }}
    >
      {menuMounted && (
        <div
          role="menu"
          aria-label="Pilihan Analitik SPB"
          data-testid="spb-analytics-menu"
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
          {!showAreas ? (
            <>
              <button
                key={`arrival-${open ? "in" : "out"}`}
                type="button"
                role="menuitem"
                data-testid="spb-menu-arrival-chart"
                className={animClass}
                style={{ ...pillBaseStyle, animationDelay: "0ms" }}
                onClick={() => navigateAndClose("/monitoring-spb/analytics")}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                  <LineChartOutlined style={{ color: "#38bdf8", fontSize: 16 }} />
                  <span>Grafik Kedatangan Barang</span>
                </span>
                <RightOutlined style={{ fontSize: 11, opacity: 0.65 }} />
              </button>

              <button
                key={`pct-${open ? "in" : "out"}`}
                type="button"
                role="menuitem"
                data-testid="spb-menu-spb-percentage"
                className={animClass}
                style={{ ...pillBaseStyle, animationDelay: open ? "40ms" : "0ms" }}
                onClick={() => setShowAreas(true)}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                  <PieChartOutlined style={{ color: "#22c55e", fontSize: 16 }} />
                  <span>Presentase SPB</span>
                </span>
                <RightOutlined style={{ fontSize: 11, opacity: 0.65 }} />
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                data-testid="spb-menu-back"
                className={animClass}
                style={{
                  ...pillBaseStyle,
                  padding: "7px 14px",
                  fontSize: 12,
                  color: token.colorTextSecondary,
                }}
                onClick={() => setShowAreas(false)}
              >
                <span>← Kembali ke Pilihan</span>
              </button>
              {areaItems.map((item, idx) => (
                <button
                  key={`${item.key}-${open ? "in" : "out"}`}
                  type="button"
                  role="menuitem"
                  data-testid={`spb-area-shortcut-${item.key}`}
                  className={animClass}
                  style={{
                    ...pillBaseStyle,
                    padding: "9px 14px",
                    animationDelay: `${idx * 24}ms`,
                  }}
                  onClick={() =>
                    navigateAndClose(
                      `/monitoring-spb/analytics/area/${encodeURIComponent(item.key)}`,
                    )
                  }
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                    <span
                      aria-hidden="true"
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: item.accent,
                        boxShadow: `0 0 8px ${item.accent}`,
                      }}
                    />
                    <span>{item.name}</span>
                  </span>
                  {item.coveragePercent !== null && (
                    <Tag
                      className="font-mono-num"
                      color={item.coveragePercent >= 50 ? "green" : "blue"}
                      style={{ margin: 0, borderRadius: 999, fontSize: 11 }}
                    >
                      {item.coveragePercent.toFixed(1)}%
                    </Tag>
                  )}
                </button>
              ))}
            </>
          )}
        </div>
      )}

      <Tooltip
        title={isDragging || open ? undefined : tooltipText}
        placement={openToRight ? "right" : "left"}
      >
        <button
          type="button"
          className={isDragging ? undefined : "spb-analytics-fab"}
          aria-label={open ? "Tutup menu analitik SPB" : "Buka analitik SPB"}
          aria-expanded={open}
          data-testid="spb-analytics-button"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrag}
          onPointerCancel={finishDrag}
          style={{
            width: BUTTON_SIZE,
            height: BUTTON_SIZE,
            borderRadius: "50%",
            border: "none",
            background: open
              ? `linear-gradient(135deg, ${token.colorError}, #fb923c)`
              : hasData
                ? gradient
                : `linear-gradient(135deg, ${token.colorPrimary}, #38bdf8)`,
            padding: 6,
            cursor: isDragging ? "grabbing" : "grab",
            touchAction: "none",
            userSelect: "none",
            boxShadow: open
              ? "0 10px 28px rgba(244, 63, 94, 0.42)"
              : isDark
                ? "0 12px 32px rgba(0, 0, 0, 0.55), 0 0 22px rgba(56, 189, 248, 0.25)"
                : "0 12px 28px rgba(37, 99, 235, 0.28), 0 4px 10px rgba(15, 23, 42, 0.08)",
            transform: open ? "rotate(180deg) scale(1.04)" : "rotate(0deg) scale(1)",
            transition: isDragging
              ? "none"
              : "transform 0.36s cubic-bezier(0.34, 1.56, 0.64, 1), background 0.25s ease, box-shadow 0.25s ease",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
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
              border: `1.5px solid ${token.colorBorderSecondary}`,
              pointerEvents: "none",
              overflow: "hidden",
            }}
          >
            <span
              className="area-fab-icon-layer"
              aria-hidden={open}
              style={{
                flexDirection: "column",
                gap: 1,
                color: token.colorPrimary,
                opacity: open ? 0 : 1,
                transform: open
                  ? "rotate(-180deg) scale(0.35)"
                  : "rotate(0deg) scale(1)",
              }}
            >
              <BarChartOutlined style={{ fontSize: 21, lineHeight: 1 }} />
              <span
                className="font-mono-num"
                style={{
                  fontSize: 9.5,
                  fontWeight: 700,
                  letterSpacing: "0.02em",
                  color: token.colorTextSecondary,
                  lineHeight: 1.2,
                }}
              >
                {arrivedPct !== null ? `${arrivedPct}%` : "Analitik"}
              </span>
            </span>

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
