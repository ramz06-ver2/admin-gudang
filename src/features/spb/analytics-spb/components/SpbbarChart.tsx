import { useTheme } from "../../../../shared/theme/ThemeContext";
import { formatNumber } from "../../../../shared/lib/format";
import type { SpbBarItem } from "../useSpbAnalytics";
import { niceTicks, useContainerWidth } from "../hooks/useContainerWidth";

/** 3 batang, 3 warna gradasi (kuning-oranye, cyan-biru, hijau). */
const GRADIENTS: Record<string, [string, string]> = {
  Diajukan: ["#fbbf24", "#ea580c"],
  "Sudah PO": ["#38bdf8", "#2563eb"],
  "Sudah Datang": ["#4ade80", "#16a34a"],
};
const FALLBACK: [string, string] = ["#a78bfa", "#6d28d9"];

interface Props {
  data: SpbBarItem[];
  height?: number;
}

export const SpbBarChart = ({ data, height = 340 }: Props) => {
  const { isDark } = useTheme();
  const { ref, width } = useContainerWidth<HTMLDivElement>(700);

  const palette = isDark
    ? {
        bg: "linear-gradient(180deg, rgba(15,23,42,0.75) 0%, rgba(7,14,28,0.9) 100%)",
        border: "rgba(148, 163, 184, 0.14)",
        grid: "rgba(148, 163, 184, 0.16)",
        axis: "rgba(59, 130, 246, 0.45)",
        tick: "#94a3b8",
        label: "#cbd5e1",
        valueText: "#f8fafc",
      }
    : {
        bg: "linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)",
        border: "rgba(15, 23, 42, 0.08)",
        grid: "rgba(15, 23, 42, 0.09)",
        axis: "rgba(37, 99, 235, 0.35)",
        tick: "#64748b",
        label: "#334155",
        valueText: "#0f172a",
      };

  const m = { top: 60, right: 28, bottom: 52, left: 58 };
  const plotW = Math.max(120, width - m.left - m.right);
  const plotH = Math.max(120, height - m.top - m.bottom);

  const maxVal = Math.max(0, ...data.map((d) => d.value));
  const ticks = niceTicks(maxVal);
  const yMax = ticks[ticks.length - 1] || 1;
  const y = (v: number) => m.top + plotH - (v / yMax) * plotH;

  const slot = plotW / Math.max(1, data.length);
  const barW = Math.min(68, Math.max(28, slot * 0.36));

  return (
    <div
      ref={ref}
      style={{
        background: palette.bg,
        border: `1px solid ${palette.border}`,
        borderRadius: 14,
        padding: "6px 0",
        width: "100%",
      }}
    >
      <svg
        width={width}
        height={height}
        role="img"
        aria-label="Diagram batang distribusi barang SPB"
      >
        <style>{`
          @keyframes spbGrow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
          .spb-bar { transform-box: fill-box; transform-origin: bottom; animation: spbGrow .65s cubic-bezier(.22,1,.36,1) both; }
        `}</style>

        <defs>
          {data.map((d) => {
            const [top, bottom] = GRADIENTS[d.label] ?? FALLBACK;
            return (
              <linearGradient
                key={d.label}
                id={`spb-grad-${d.label.replace(/\s/g, "")}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={top} />
                <stop offset="100%" stopColor={bottom} />
              </linearGradient>
            );
          })}
        </defs>

        {/* Legend (kanan atas) */}
        <g transform={`translate(${width - m.right}, 24)`} textAnchor="end">
          {[...data].reverse().reduce<{ els: JSX.Element[]; x: number }>(
            (acc, d) => {
              const w = d.label.length * 7.4 + 38;
              const x = acc.x - w;
              acc.els.push(
                <g key={d.label} transform={`translate(${x}, 0)`}>
                  <rect
                    width={16}
                    height={12}
                    rx={4}
                    y={-10}
                    fill={`url(#spb-grad-${d.label.replace(/\s/g, "")})`}
                  />
                  <text
                    x={22}
                    fontSize={12.5}
                    fontWeight={600}
                    fill={palette.label}
                    textAnchor="start"
                  >
                    {d.label}
                  </text>
                </g>,
              );
              return { els: acc.els, x };
            },
            { els: [], x: 0 },
          ).els}
        </g>

        {/* Grid putus-putus + label sumbu Y */}
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={m.left}
              x2={width - m.right}
              y1={y(t)}
              y2={y(t)}
              stroke={palette.grid}
              strokeDasharray="5 5"
              strokeWidth={1}
            />
            <text
              x={m.left - 12}
              y={y(t) + 4}
              textAnchor="end"
              fontSize={12}
              fill={palette.tick}
            >
              {formatNumber(t)}
            </text>
          </g>
        ))}

        {/* Garis sumbu */}
        <line
          x1={m.left}
          x2={m.left}
          y1={m.top - 6}
          y2={m.top + plotH}
          stroke={palette.axis}
          strokeWidth={1.5}
        />
        <line
          x1={m.left}
          x2={width - m.right}
          y1={m.top + plotH}
          y2={m.top + plotH}
          stroke={palette.axis}
          strokeWidth={1.5}
        />

        {/* Batang */}
        {data.map((d, i) => {
          const cx = m.left + slot * i + slot / 2;
          const h = Math.max(d.value > 0 ? 8 : 0, m.top + plotH - y(d.value));
          const top = m.top + plotH - h;
          return (
            <g key={d.label}>
              {d.value > 0 && (
                <rect
                  className="spb-bar"
                  x={cx - barW / 2}
                  y={top}
                  width={barW}
                  height={h}
                  rx={Math.min(18, barW / 2, h / 2)}
                  fill={`url(#spb-grad-${d.label.replace(/\s/g, "")})`}
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <title>{`${d.label}: ${formatNumber(d.value)} barang`}</title>
                </rect>
              )}
              <text
                x={cx}
                y={top - 10}
                textAnchor="middle"
                fontSize={15}
                fontWeight={700}
                fill={palette.valueText}
              >
                {formatNumber(d.value)}
              </text>
              <text
                x={cx}
                y={m.top + plotH + 28}
                textAnchor="middle"
                fontSize={13.5}
                fontWeight={600}
                fill={palette.label}
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default SpbBarChart;
