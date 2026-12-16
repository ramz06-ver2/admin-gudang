import { useEffect, useRef, useState } from "react";
import { FileDoneOutlined } from "@ant-design/icons";
import type { BuildingZone } from "../types";
import {
  computeBubbleRadius,
  getResponsiveZonePositions,
} from "../utils/workProgressCalculations";

interface BubbleStageProps {
  zones: BuildingZone[];
  selectedZoneKey: string | null;
  onSelectZone: (zoneKey: string | null) => void;
  onOpenFinalAccount: () => void;
}

const SVG_RING_RADIUS = 46;
const SVG_RING_CIRCUMFERENCE = 2 * Math.PI * SVG_RING_RADIUS;

export const BubbleStage = ({
  zones,
  selectedZoneKey,
  onSelectZone,
  onOpenFinalAccount,
}: BubbleStageProps) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState({ width: 1120, height: 620 });

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;

    const updateSize = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize({ width: rect.width, height: rect.height });
      }
    };

    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(node);
    window.addEventListener("resize", updateSize);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  const positions = getResponsiveZonePositions(stageSize.width, zones.length);
  const edgePad = stageSize.width < 640 ? 12 : 22;

  return (
    <div
      ref={stageRef}
      data-testid="work-progress-stage"
      onClick={() => onSelectZone(null)}
      style={{
        position: "relative",
        flex: 1,
        width: "100%",
        minHeight: stageSize.width < 640 ? 520 : 580,
        overflow: "hidden",
        zIndex: 2,
      }}
    >
      {/* Floating Hint Pill (desktop) */}
      {stageSize.width >= 1024 && (
        <div
          style={{
            position: "absolute",
            top: 14,
            right: 24,
            zIndex: 20,
            pointerEvents: "none",
            padding: "6px 14px",
            borderRadius: 999,
            background: "var(--wp-glass-panel)",
            border: "1px solid var(--app-border)",
            fontSize: 11,
            color: "var(--app-text-muted)",
            backdropFilter: "blur(8px)",
          }}
        >
          Klik lingkaran untuk edit zona atau{" "}
          <span style={{ color: "#38bdf8", fontWeight: 700 }}>
            Final Account
          </span>
        </div>
      )}

      {/* Dynamic Bubbles */}
      {zones.map((zone, index) => {
        const radius = computeBubbleRadius(
          zone.progress,
          stageSize.width,
          stageSize.height,
        );
        const diameter = radius * 2;
        const pos = positions[index] ?? { rx: 0.5, ry: 0.5 };

        const cx = Math.max(
          radius + edgePad,
          Math.min(stageSize.width - radius - edgePad, pos.rx * stageSize.width),
        );
        const cy = Math.max(
          radius + edgePad,
          Math.min(stageSize.height - radius - edgePad, pos.ry * stageSize.height),
        );

        const nameFontSize = Math.max(
          10,
          Math.min(16, Math.round(diameter * 0.115)),
        );
        const pctFontSize = Math.max(
          11,
          Math.min(20, Math.round(diameter * 0.145)),
        );
        const strokeOffset =
          SVG_RING_CIRCUMFERENCE -
          (zone.progress / 100) * SVG_RING_CIRCUMFERENCE;
        const isSelected = selectedZoneKey === zone.key;

        return (
          <button
            key={zone.key}
            type="button"
            data-testid={`zone-bubble-${zone.key}`}
            aria-label={`Zona ${zone.name}, progress ${zone.progress}%`}
            aria-pressed={isSelected}
            className={`wp-bubble-node${isSelected ? " is-selected" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectZone(zone.key);
            }}
            style={
              {
                width: `${diameter}px`,
                height: `${diameter}px`,
                transform: `translate3d(${cx - radius}px, ${cy - radius}px, 0)`,
                background: `radial-gradient(circle at 35% 30%, ${zone.theme.bg}, var(--wp-bubble-base))`,
                border: `1.5px solid ${zone.theme.border}`,
                boxShadow: `0 12px 32px -6px var(--wp-bubble-shadow), 0 0 28px ${zone.theme.glow}`,
                "--glow-color": zone.theme.glow,
                "--dot-color": zone.theme.accent,
              } as React.CSSProperties
            }
          >
            <svg
              viewBox="0 0 100 100"
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                transform: "rotate(-90deg)",
                pointerEvents: "none",
              }}
            >
              <circle
                cx="50"
                cy="50"
                r={SVG_RING_RADIUS}
                fill="none"
                stroke="var(--wp-bubble-ring-track)"
                strokeWidth="2.5"
              />
              <circle
                cx="50"
                cy="50"
                r={SVG_RING_RADIUS}
                fill="none"
                stroke={zone.theme.accent}
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeDasharray={SVG_RING_CIRCUMFERENCE.toFixed(2)}
                strokeDashoffset={strokeOffset.toFixed(2)}
                style={{
                  transition:
                    "stroke-dashoffset 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              />
            </svg>

            <div
              style={{
                position: "relative",
                zIndex: 2,
                padding: "0 8px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
              }}
            >
              <span
                style={{
                  fontWeight: 700,
                  color: "var(--wp-bubble-name)",
                  lineHeight: 1.15,
                  fontSize: nameFontSize,
                }}
              >
                {zone.name}
              </span>
              <span
                className="font-mono-num"
                style={{
                  fontWeight: 700,
                  color: zone.theme.accent,
                  marginTop: 2,
                  fontSize: pctFontSize,
                }}
              >
                {zone.progress}%
              </span>
              {diameter >= 124 && zone.itemCount > 0 && (
                <span
                  className="font-mono-num"
                  style={{
                    fontSize: 10,
                    color: "var(--app-text-muted)",
                    marginTop: 2,
                  }}
                >
                  {zone.itemCount} item
                </span>
              )}
            </div>
          </button>
        );
      })}

      {/* Bottom-Center Glowing Final Account Button */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: stageSize.width < 640 ? 18 : 34,
          display: "flex",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 30,
        }}
      >
        <button
          type="button"
          data-testid="final-account-button"
          className="wp-final-account-btn"
          style={{ pointerEvents: "auto" }}
          onClick={(e) => {
            e.stopPropagation();
            onOpenFinalAccount();
          }}
        >
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: 7,
              background: "rgba(255, 255, 255, 0.16)",
              border: "1px solid rgba(255, 255, 255, 0.28)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <FileDoneOutlined style={{ fontSize: 13 }} />
          </span>
          <span>Final Account</span>
        </button>
      </div>
    </div>
  );
};
