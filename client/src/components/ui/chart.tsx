// client/src/components/ui/chart.tsx
import * as React from "react";
import { cn } from "../../lib/utils";

/* ─── Types ─────────────────────────────────────────────────────────────── */

interface DataPoint {
  [key: string]: string | number;
}

interface ChartProps {
  data: DataPoint[];
  categories: string[];
  index: string;
  className?: string;
  colors?: string[];
  valueFormatter?: (value: number) => string;
  showLegend?: boolean;
  showGrid?: boolean;
  showTooltip?: boolean;
  height?: number;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
  valueFormatter?: (value: number) => string;
}

interface PieChartProps {
  data: Array<{ name: string; value: number }>;
  className?: string;
  colors?: string[];
  valueFormatter?: (value: number) => string;
  showLegend?: boolean;
  showTooltip?: boolean;
  innerRadius?: number;
  outerRadius?: number;
  height?: number;
}

interface RadarChartProps {
  data: Array<{ [key: string]: string | number }>;
  categories: string[];
  index: string;
  className?: string;
  colors?: string[];
  valueFormatter?: (value: number) => string;
  showLegend?: boolean;
  showTooltip?: boolean;
  height?: number;
}

interface RadialChartProps {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  backgroundColor?: string;
  valueFormatter?: (value: number) => string;
  showPercentage?: boolean;
  className?: string;
}

/* ─── Design tokens (mirrors shadcn/ui CSS vars) ────────────────────────── */

const CHART_COLORS = [
  "hsl(221, 83%, 53%)",  // blue
  "hsl(142, 71%, 45%)",  // green
  "hsl(0,   84%, 60%)",  // red
  "hsl(38,  92%, 50%)",  // amber
  "hsl(262, 83%, 58%)",  // violet
  "hsl(330, 81%, 60%)",  // pink
];

/* ─── Internal helpers ───────────────────────────────────────────────────── */

/** Tooltip popup shared by every chart */
const ChartTooltip: React.FC<ChartTooltipProps> = ({
  active,
  payload,
  label,
  valueFormatter = (v) => v.toString(),
}) => {
  if (!active || !payload?.length) return null;

  return (
    <div
      style={{
        background: "hsl(var(--popover, 0 0% 100%))",
        color: "hsl(var(--popover-foreground, 222 47% 11%))",
        border: "1px solid hsl(var(--border, 214 32% 91%))",
        borderRadius: "calc(var(--radius, 0.5rem))",
        padding: "8px 12px",
        boxShadow: "0 4px 16px rgba(0,0,0,.08)",
        fontSize: 12,
        minWidth: 140,
        pointerEvents: "none",
      }}
    >
      {label && (
        <p
          style={{
            fontWeight: 500,
            marginBottom: 6,
            paddingBottom: 6,
            borderBottom: "1px solid hsl(var(--border, 214 32% 91%))",
            color: "hsl(var(--foreground, 222 47% 11%))",
            fontSize: 13,
          }}
        >
          {label}
        </p>
      )}
      {payload.map((entry, i) => (
        <div
          key={i}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            padding: "2px 0",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: 6, color: "hsl(var(--muted-foreground, 215 16% 47%))" }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 2,
                background: entry.color,
                flexShrink: 0,
              }}
            />
            {entry.name}
          </span>
          <span style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "hsl(var(--foreground, 222 47% 11%))" }}>
            {valueFormatter(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
};

/** Shared legend row */
const ChartLegend: React.FC<{ categories: string[]; colors: string[] }> = ({
  categories,
  colors,
}) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginBottom: 16 }}>
    {categories.map((cat, i) => (
      <div key={cat} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "hsl(var(--muted-foreground, 215 16% 47%))" }}>
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 2,
            background: colors[i % colors.length],
            flexShrink: 0,
          }}
        />
        {cat}
      </div>
    ))}
  </div>
);

/* ─── Shared scale helpers ───────────────────────────────────────────────── */

function buildScales(
  data: DataPoint[],
  categories: string[],
  cW: number,
  cH: number,
  clampMinToZero = false,
) {
  const allValues = data.flatMap((d) => categories.map((c) => Number(d[c])));
  const rawMin = Math.min(...allValues);
  const maxV = Math.max(...allValues);
  const minV = clampMinToZero ? Math.min(0, rawMin) : rawMin;
  const range = maxV - minV || 1;

  const xS = (i: number) => (i / Math.max(data.length - 1, 1)) * cW;
  const yS = (v: number) => cH - ((v - minV) / range) * cH;

  const TICKS = 5;
  const yTicks = Array.from({ length: TICKS }, (_, i) => {
    const frac = i / (TICKS - 1);
    return { y: cH * frac, value: maxV - (maxV - minV) * frac };
  });

  return { xS, yS, maxV, minV, range, yTicks, cH };
}

const GRID_COLOR = "hsl(var(--border, 214 32% 91%))";
const MUTED_TEXT: React.CSSProperties = {
  fill: "hsl(var(--muted-foreground, 215 16% 47%))" as string,
  fontSize: 11,
  fontFamily: "inherit",
};

/* ═══════════════════════════════════════════════════════════════════════════
   LINE CHART
   ═══════════════════════════════════════════════════════════════════════════ */

const LineChart: React.FC<ChartProps> = ({
  data,
  categories,
  index,
  className,
  colors = CHART_COLORS,
  valueFormatter = (v) => v.toString(),
  showLegend = true,
  showGrid = true,
  showTooltip = true,
  height = 300,
}) => {
  const [tooltip, setTooltip] = React.useState<{
    dataPoint: DataPoint;
    svgX: number;
    idx: number;
  } | null>(null);

  const svgRef = React.useRef<SVGSVGElement>(null);

  const W = 600;
  const margin = { top: 16, right: 24, bottom: 36, left: 56 };
  const cW = W - margin.left - margin.right;
  const cH = height - margin.top - margin.bottom;
  const { xS, yS, yTicks } = buildScales(data, categories, cW, cH);

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (W / rect.width) - margin.left;
    const idx = Math.max(0, Math.min(data.length - 1, Math.round((mx / cW) * (data.length - 1))));
    setTooltip({ dataPoint: data[idx], svgX: xS(idx) + margin.left, idx });
  };

  return (
    <div className={cn("relative", className)} style={{ height }}>
      {showLegend && <ChartLegend categories={categories} colors={colors} />}

      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        viewBox={`0 0 ${W} ${height}`}
        preserveAspectRatio="none"
        style={{ cursor: "crosshair", overflow: "visible" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
      >
        <defs>
          {categories.map((cat, ci) => (
            <linearGradient key={cat} id={`lc-area-${ci}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colors[ci % colors.length]} stopOpacity={0.15} />
              <stop offset="100%" stopColor={colors[ci % colors.length]} stopOpacity={0.01} />
            </linearGradient>
          ))}
        </defs>

        <g transform={`translate(${margin.left},${margin.top})`}>
          {/* Grid */}
          {showGrid && yTicks.map((t, i) => (
            <g key={i}>
              <line x1={0} y1={t.y} x2={cW} y2={t.y} stroke={GRID_COLOR} strokeWidth={1} />
              <text x={-10} y={t.y} textAnchor="end" dominantBaseline="middle" style={MUTED_TEXT}>
                {valueFormatter(t.value)}
              </text>
            </g>
          ))}

          {/* Area + Line per category */}
          {categories.map((cat, ci) => {
            const pts = data.map((d, i) => ({ x: xS(i), y: yS(Number(d[cat])) }));
            const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
            const area = `${line} L${pts[pts.length - 1].x},${cH} L${pts[0].x},${cH} Z`;
            const col = colors[ci % colors.length];

            return (
              <g key={cat}>
                <path d={area} fill={`url(#lc-area-${ci})`} />
                <path
                  d={line}
                  stroke={col}
                  strokeWidth={2}
                  fill="none"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {pts.map((p, i) => (
                  <circle
                    key={i}
                    cx={p.x}
                    cy={p.y}
                    r={3.5}
                    fill="hsl(var(--card, 0 0% 100%))"
                    stroke={col}
                    strokeWidth={2}
                  />
                ))}
              </g>
            );
          })}

          {/* X-axis labels */}
          {data.map((d, i) => (
            <text key={i} x={xS(i)} y={cH + 22} textAnchor="middle" style={MUTED_TEXT}>
              {String(d[index]).slice(0, 3)}
            </text>
          ))}

          {/* Crosshair */}
          {tooltip && (
            <line
              x1={tooltip.svgX - margin.left}
              y1={0}
              x2={tooltip.svgX - margin.left}
              y2={cH}
              stroke={GRID_COLOR}
              strokeWidth={1}
              strokeDasharray="4 3"
            />
          )}
        </g>

        {/* Hover dots on top */}
        {tooltip &&
          categories.map((cat, ci) => (
            <circle
              key={ci}
              cx={tooltip.svgX}
              cy={yS(Number(tooltip.dataPoint[cat])) + margin.top}
              r={5}
              fill="hsl(var(--card, 0 0% 100%))"
              stroke={colors[ci % colors.length]}
              strokeWidth={2.5}
            />
          ))}
      </svg>

      {/* Tooltip */}
      {showTooltip && tooltip && (
        <div
          style={{
            position: "absolute",
            zIndex: 20,
            left: tooltip.svgX + 12,
            top: 20,
            transform: tooltip.svgX > W * 0.65 ? "translateX(calc(-100% - 24px))" : undefined,
            pointerEvents: "none",
          }}
        >
          <ChartTooltip
            active
            payload={categories.map((cat, ci) => ({
              name: cat,
              value: Number(tooltip.dataPoint[cat]),
              color: colors[ci % colors.length],
            }))}
            label={String(tooltip.dataPoint[index])}
            valueFormatter={valueFormatter}
          />
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   BAR CHART
   ═══════════════════════════════════════════════════════════════════════════ */

const BarChart: React.FC<ChartProps> = ({
  data,
  categories,
  index,
  className,
  colors = CHART_COLORS,
  valueFormatter = (v) => v.toString(),
  showLegend = true,
  showGrid = true,
  showTooltip = true,
  height = 300,
}) => {
  const [tooltip, setTooltip] = React.useState<{
    dataPoint: DataPoint;
    svgX: number;
    svgY: number;
    dataIdx: number;
  } | null>(null);

  const W = 600;
  const margin = { top: 16, right: 24, bottom: 36, left: 56 };
  const cW = W - margin.left - margin.right;
  const cH = height - margin.top - margin.bottom;
  const { yS, yTicks } = buildScales(data, categories, cW, cH, true);

  const groupW = cW / data.length;
  const GAP = 3;
  const barW = Math.max(4, (groupW * 0.75) / categories.length - GAP);

  return (
    <div className={cn("relative", className)} style={{ height }}>
      {showLegend && <ChartLegend categories={categories} colors={colors} />}

      <svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${W} ${height}`}
        preserveAspectRatio="none"
        style={{ overflow: "visible" }}
        onMouseLeave={() => setTooltip(null)}
      >
        <g transform={`translate(${margin.left},${margin.top})`}>
          {/* Grid */}
          {showGrid && yTicks.map((t, i) => (
            <g key={i}>
              <line x1={0} y1={t.y} x2={cW} y2={t.y} stroke={GRID_COLOR} strokeWidth={1} />
              <text x={-10} y={t.y} textAnchor="end" dominantBaseline="middle" style={MUTED_TEXT}>
                {valueFormatter(t.value)}
              </text>
            </g>
          ))}

          {/* Bars */}
          {data.map((d, i) => {
            const gX = i * groupW + groupW * 0.125;
            return (
              <g key={i} transform={`translate(${gX},0)`}>
                {categories.map((cat, ci) => {
                  const val = Number(d[cat]);
                  const bH = Math.max(2, cH - yS(val));
                  const bX = ci * (barW + GAP);
                  const bY = yS(val);
                  const col = colors[ci % colors.length];
                  const isHovered = tooltip?.dataIdx === i;

                  return (
                    <rect
                      key={ci}
                      x={bX}
                      y={bY}
                      width={barW}
                      height={bH}
                      fill={col}
                      rx={3}
                      ry={3}
                      opacity={tooltip ? (isHovered ? 1 : 0.5) : 0.85}
                      style={{ transition: "opacity .15s", cursor: "pointer" }}
                      onMouseEnter={() =>
                        setTooltip({
                          dataPoint: d,
                          svgX: margin.left + gX + bX + barW / 2,
                          svgY: margin.top + bY,
                          dataIdx: i,
                        })
                      }
                    />
                  );
                })}
              </g>
            );
          })}

          {/* X-axis labels */}
          {data.map((d, i) => (
            <text
              key={i}
              x={i * groupW + groupW / 2}
              y={cH + 22}
              textAnchor="middle"
              style={MUTED_TEXT}
            >
              {String(d[index]).slice(0, 10)}
            </text>
          ))}
        </g>
      </svg>

      {/* Tooltip */}
      {showTooltip && tooltip && (
        <div
          style={{
            position: "absolute",
            zIndex: 20,
            left: tooltip.svgX,
            top: Math.max(8, tooltip.svgY - 12),
            transform: "translateX(-50%)",
            pointerEvents: "none",
          }}
        >
          <ChartTooltip
            active
            payload={categories.map((cat, ci) => ({
              name: cat,
              value: Number(tooltip.dataPoint[cat]),
              color: colors[ci % colors.length],
            }))}
            label={String(tooltip.dataPoint[index])}
            valueFormatter={valueFormatter}
          />
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   AREA CHART
   ═══════════════════════════════════════════════════════════════════════════ */

const AreaChart: React.FC<ChartProps & { showPoints?: boolean; fillOpacity?: number }> = ({
  data,
  categories,
  index,
  className,
  colors = CHART_COLORS,
  valueFormatter = (v) => v.toString(),
  showLegend = true,
  showGrid = true,
  showTooltip = true,
  height = 300,
  fillOpacity = 0.25,
}) => {
  const [tooltip, setTooltip] = React.useState<{
    dataPoint: DataPoint;
    svgX: number;
    idx: number;
  } | null>(null);

  const svgRef = React.useRef<SVGSVGElement>(null);
  const W = 600;
  const margin = { top: 16, right: 24, bottom: 36, left: 56 };
  const cW = W - margin.left - margin.right;
  const cH = height - margin.top - margin.bottom;
  const { xS, yS, yTicks } = buildScales(data, categories, cW, cH);

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (W / rect.width) - margin.left;
    const idx = Math.max(0, Math.min(data.length - 1, Math.round((mx / cW) * (data.length - 1))));
    setTooltip({ dataPoint: data[idx], svgX: xS(idx) + margin.left, idx });
  };

  return (
    <div className={cn("relative", className)} style={{ height }}>
      {showLegend && <ChartLegend categories={categories} colors={colors} />}

      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        viewBox={`0 0 ${W} ${height}`}
        preserveAspectRatio="none"
        style={{ cursor: "crosshair", overflow: "visible" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
      >
        <g transform={`translate(${margin.left},${margin.top})`}>
          {showGrid && yTicks.map((t, i) => (
            <g key={i}>
              <line x1={0} y1={t.y} x2={cW} y2={t.y} stroke={GRID_COLOR} strokeWidth={1} />
              <text x={-10} y={t.y} textAnchor="end" dominantBaseline="middle" style={MUTED_TEXT}>
                {valueFormatter(t.value)}
              </text>
            </g>
          ))}

          {categories.map((cat, ci) => {
            const pts = data.map((d, i) => ({ x: xS(i), y: yS(Number(d[cat])) }));
            const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
            const area = `${line} L${pts[pts.length - 1].x},${cH} L${pts[0].x},${cH} Z`;
            const col = colors[ci % colors.length];

            return (
              <g key={cat}>
                <path d={area} fill={col} fillOpacity={fillOpacity} stroke="none" />
                <path d={line} stroke={col} strokeWidth={2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
              </g>
            );
          })}

          {data.map((d, i) => (
            <text key={i} x={xS(i)} y={cH + 22} textAnchor="middle" style={MUTED_TEXT}>
              {String(d[index]).slice(0, 3)}
            </text>
          ))}

          {tooltip && (
            <line
              x1={tooltip.svgX - margin.left}
              y1={0}
              x2={tooltip.svgX - margin.left}
              y2={cH}
              stroke={GRID_COLOR}
              strokeWidth={1}
              strokeDasharray="4 3"
            />
          )}
        </g>

        {tooltip && categories.map((cat, ci) => (
          <circle
            key={ci}
            cx={tooltip.svgX}
            cy={yS(Number(tooltip.dataPoint[cat])) + margin.top}
            r={5}
            fill="hsl(var(--card, 0 0% 100%))"
            stroke={colors[ci % colors.length]}
            strokeWidth={2.5}
          />
        ))}
      </svg>

      {showTooltip && tooltip && (
        <div
          style={{
            position: "absolute",
            zIndex: 20,
            left: tooltip.svgX + 12,
            top: 20,
            transform: tooltip.svgX > W * 0.65 ? "translateX(calc(-100% - 24px))" : undefined,
            pointerEvents: "none",
          }}
        >
          <ChartTooltip
            active
            payload={categories.map((cat, ci) => ({
              name: cat,
              value: Number(tooltip.dataPoint[cat]),
              color: colors[ci % colors.length],
            }))}
            label={String(tooltip.dataPoint[index])}
            valueFormatter={valueFormatter}
          />
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   PIE CHART
   ═══════════════════════════════════════════════════════════════════════════ */

const PieChart: React.FC<PieChartProps> = ({
  data,
  className,
  colors = CHART_COLORS,
  valueFormatter = (v) => v.toString(),
  showLegend = true,
  showTooltip = true,
  innerRadius = 0,
  outerRadius = 100,
  height = 300,
}) => {
  const [hoveredSlice, setHoveredSlice] = React.useState<{
    name: string;
    value: number;
    color: string;
    cx: number;
    cy: number;
    midAngle: number;
  } | null>(null);

  const containerRef = React.useRef<HTMLDivElement>(null);
  const total = data.reduce((s, d) => s + d.value, 0);
  let currentAngle = -Math.PI / 2;
  const centerX = 300;
  const centerY = height / 2;

  const slicePath = (sa: number, ea: number, r: number) => {
    const sx = centerX + r * Math.cos(sa);
    const sy = centerY + r * Math.sin(sa);
    const ex = centerX + r * Math.cos(ea);
    const ey = centerY + r * Math.sin(ea);
    const large = ea - sa > Math.PI ? 1 : 0;
    return `M${centerX},${centerY} L${sx},${sy} A${r},${r} 0 ${large} 1 ${ex},${ey} Z`;
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative", className)}
      style={{ height }}
    >
      {showLegend && (
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, marginBottom: 16 }}>
          {data.map((item, idx) => (
            <div key={item.name} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "hsl(var(--muted-foreground, 215 16% 47%))" }}>
              <span style={{ width: 8, height: 8, borderRadius: 2, background: colors[idx % colors.length], flexShrink: 0 }} />
              {item.name}
            </div>
          ))}
        </div>
      )}

      <svg width="100%" height="100%" viewBox={`0 0 600 ${height}`} style={{ overflow: "visible" }}>
        {data.map((item, idx) => {
          const angle = (item.value / total) * Math.PI * 2;
          const sa = currentAngle;
          const ea = currentAngle + angle;
          const midAngle = sa + angle / 2;
          const col = colors[idx % colors.length];
          const isHovered = hoveredSlice?.name === item.name;

          // Calculate tooltip position (inside chart area)
          const tooltipRadius = outerRadius * 0.30;
          const tooltipX = centerX + tooltipRadius * Math.cos(midAngle);
          const tooltipY = centerY + tooltipRadius * Math.sin(midAngle);

          currentAngle = ea;

          return (
            <g key={item.name}>
              <path
                d={slicePath(sa, ea, outerRadius)}
                fill={col}
                fillOpacity={isHovered ? 1 : 0.85}
                stroke="hsl(var(--card, 0 0% 100%))"
                strokeWidth={2}
                style={{
                  transition: "transform .2s, fill-opacity .15s",
                  transformOrigin: `${centerX}px ${centerY}px`,
                  transform: isHovered ? "scale(1.02)" : "scale(1)",
                  cursor: "pointer",
                }}
                onMouseEnter={() =>
                  setHoveredSlice({
                    name: item.name,
                    value: item.value,
                    color: col,
                    cx: tooltipX,
                    cy: tooltipY,
                    midAngle,
                  })
                }
                onMouseLeave={() => setHoveredSlice(null)}
              />
              {innerRadius > 0 && (
                <path
                  d={slicePath(sa, ea, innerRadius)}
                  fill="hsl(var(--card, 0 0% 100%))"
                  stroke="hsl(var(--card, 0 0% 100%))"
                  strokeWidth={2}
                  style={{ pointerEvents: "none" }}
                />
              )}
            </g>
          );
        })}
      </svg>

      {/* Tooltip - Fixed positioning inside chart */}
      {showTooltip && hoveredSlice && (
        <div
          style={{
            position: "absolute",
            zIndex: 20,
            left: hoveredSlice.cx,
            top: hoveredSlice.cy,
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
          }}
        >
          <ChartTooltip
            active
            payload={[{
              name: hoveredSlice.name,
              value: hoveredSlice.value,
              color: hoveredSlice.color
            }]}
            label={`${((hoveredSlice.value / total) * 100).toFixed(1)}%`}
            valueFormatter={valueFormatter}
          />
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   RADAR CHART
   ═══════════════════════════════════════════════════════════════════════════ */

const RadarChart: React.FC<RadarChartProps> = ({
  data,
  categories,
  index,
  className,
  colors = CHART_COLORS,
  valueFormatter = (v) => v.toString(),
  showLegend = true,
  showTooltip = true,
  height = 300,
}) => {
  const [hoveredPoint, setHoveredPoint] = React.useState<{
    category: string;
    value: number;
    x: number;
    y: number;
  } | null>(null);

  const cx = 300;
  const cy = height / 2;
  const radius = Math.min(cx - 60, cy - 40);
  const levels = 5;
  const angleStep = (Math.PI * 2) / data.length;

  const allValues = data.flatMap((d) => categories.map((c) => Number(d[c])));
  const maxV = Math.max(...allValues) || 1;

  const coord = (val: number, angle: number) => ({
    x: cx + (val / maxV) * radius * Math.cos(angle),
    y: cy + (val / maxV) * radius * Math.sin(angle),
  });

  return (
    <div className={cn("relative", className)} style={{ height }}>
      {showLegend && <ChartLegend categories={categories} colors={colors} />}

      <svg width="100%" height="100%" viewBox={`0 0 600 ${height}`}>
        {/* Grid rings */}
        {Array.from({ length: levels }).map((_, lv) => {
          const r = (radius / levels) * (lv + 1);
          const pts = data.map((_, i) => {
            const a = i * angleStep - Math.PI / 2;
            return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
          });
          return <polygon key={lv} points={pts.join(" ")} fill="none" stroke={GRID_COLOR} strokeWidth={1} />;
        })}

        {/* Axis lines + labels */}
        {data.map((d, i) => {
          const angle = i * angleStep - Math.PI / 2;
          return (
            <g key={i}>
              <line x1={cx} y1={cy} x2={cx + radius * Math.cos(angle)} y2={cy + radius * Math.sin(angle)} stroke={GRID_COLOR} strokeWidth={1} />
              <text
                x={cx + (radius + 16) * Math.cos(angle)}
                y={cy + (radius + 12) * Math.sin(angle)}
                textAnchor="middle"
                dominantBaseline="middle"
                style={MUTED_TEXT}
              >
                {String(d[index]).slice(0, 10)}
              </text>
            </g>
          );
        })}

        {/* Data polygons */}
        {categories.map((cat, ci) => {
          const pts = data.map((d, i) => {
            const a = i * angleStep - Math.PI / 2;
            const c = coord(Number(d[cat]), a);
            return `${c.x},${c.y}`;
          });
          const col = colors[ci % colors.length];

          return (
            <g key={cat}>
              <polygon points={pts.join(" ")} fill={col} fillOpacity={0.2} stroke={col} strokeWidth={2} />
              {data.map((d, i) => {
                const a = i * angleStep - Math.PI / 2;
                const c = coord(Number(d[cat]), a);
                return (
                  <circle
                    key={i}
                    cx={c.x}
                    cy={c.y}
                    r={4}
                    fill={col}
                    stroke="hsl(var(--card, 0 0% 100%))"
                    strokeWidth={2}
                    style={{ cursor: "pointer" }}
                    onMouseEnter={() => setHoveredPoint({ category: cat, value: Number(d[cat]), x: c.x, y: c.y })}
                    onMouseLeave={() => setHoveredPoint(null)}
                  />
                );
              })}
            </g>
          );
        })}
      </svg>

      {showTooltip && hoveredPoint && (
        <div style={{ position: "absolute", zIndex: 20, left: hoveredPoint.x + 10, top: hoveredPoint.y - 30, pointerEvents: "none" }}>
          <ChartTooltip
            active
            payload={[{ name: hoveredPoint.category, value: hoveredPoint.value, color: colors[categories.indexOf(hoveredPoint.category) % colors.length] }]}
            valueFormatter={valueFormatter}
          />
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   RADIAL CHART (PROGRESS RING)
   ═══════════════════════════════════════════════════════════════════════════ */

const RadialChart: React.FC<RadialChartProps> = ({
  value,
  max = 100,
  size = 120,
  strokeWidth = 8,
  color = CHART_COLORS[0],
  backgroundColor,
  valueFormatter = (v) => v.toString(),
  showPercentage = true,
  className,
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percent = Math.min(100, Math.max(0, (value / max) * 100));
  const dashOffset = circumference - (percent / 100) * circumference;
  const center = size / 2;
  const bgColor = backgroundColor ?? GRID_COLOR;

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={center} cy={center} r={radius} fill="none" stroke={bgColor} strokeWidth={strokeWidth} />
        <circle
          cx={center}
          cy={center}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset .7s cubic-bezier(.4,0,.2,1)" }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {showPercentage ? (
          <span style={{ fontSize: size * 0.18, fontWeight: 600, color: "hsl(var(--foreground, 222 47% 11%))", fontVariantNumeric: "tabular-nums" }}>
            {Math.round(percent)}%
          </span>
        ) : (
          <span style={{ fontSize: size * 0.12, fontWeight: 500, color: "hsl(var(--muted-foreground, 215 16% 47%))" }}>
            {valueFormatter(value)}
          </span>
        )}
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════════════
   PROGRESS BAR
   ═══════════════════════════════════════════════════════════════════════════ */

const ProgressBar: React.FC<{
  percent: number;
  color?: string;
  label?: string;
  value?: string;
}> = ({ percent, color = CHART_COLORS[0], label, value }) => (
  <div>
    {(label || value) && (
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13, color: "hsl(var(--muted-foreground, 215 16% 47%))" }}>
        {label && <span>{label}</span>}
        {value && <span style={{ fontWeight: 600, color: "hsl(var(--foreground, 222 47% 11%))", fontVariantNumeric: "tabular-nums" }}>{value}</span>}
      </div>
    )}
    <div style={{ width: "100%", height: 8, background: GRID_COLOR, borderRadius: 9999, overflow: "hidden" }}>
      <div
        style={{
          height: "100%",
          width: `${Math.min(100, Math.max(0, percent))}%`,
          background: color,
          borderRadius: 9999,
          transition: "width .5s cubic-bezier(.4,0,.2,1)",
        }}
      />
    </div>
  </div>
);

/* ─── Exports ────────────────────────────────────────────────────────────── */

export {
  LineChart,
  BarChart,
  AreaChart,
  PieChart,
  RadarChart,
  RadialChart,
  ProgressBar,
};

export type {
  ChartProps,
  PieChartProps,
  RadarChartProps,
  RadialChartProps,
  DataPoint,
};