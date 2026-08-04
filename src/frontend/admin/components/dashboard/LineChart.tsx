"use client";
import { useState } from "react";

export interface LineChartSeries { name: string; data: number[]; color: string }
export interface LineChartProps {
  series: LineChartSeries[];
  labels: string[];
  height?: number;
  yPrefix?: string;
  ySuffix?: string;
  gridLines?: number;
  smooth?: boolean;
}

function buildPath(pts: { x: number; y: number }[], smooth: boolean) {
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    if (smooth) {
      const p = pts[i - 1], c = pts[i], cx = (p.x + c.x) / 2;
      d += ` C ${cx.toFixed(1)} ${p.y.toFixed(1)} ${cx.toFixed(1)} ${c.y.toFixed(1)} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`;
    } else {
      d += ` L ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
    }
  }
  return d;
}

export function LineChart({ series, labels, height = 220, yPrefix = "", ySuffix = "", gridLines = 5, smooth = true }: LineChartProps) {
  const [tooltip, setTooltip] = useState<{ x: number; idx: number } | null>(null);
  const all = series.flatMap(s => s.data);
  const dataMin = Math.min(...all), dataMax = Math.max(...all);
  const padTop = 16, padBot = 28, padL = 50, padR = 12;
  const W = 600, H = height;
  const toY = (v: number) => padTop + ((dataMax - v) / (dataMax - dataMin || 1)) * (H - padTop - padBot);
  const toX = (i: number) => padL + (i / Math.max(labels.length - 1, 1)) * (W - padL - padR);

  return (
    <div style={{ width: "100%", position: "relative" }}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ width: "100%", height, overflow: "visible" }} onMouseLeave={() => setTooltip(null)}>
        {/* Grid */}
        {Array.from({ length: gridLines }).map((_, i) => {
          const v = dataMin + ((dataMax - dataMin) / (gridLines - 1)) * i;
          const y = toY(v);
          return (
            <g key={i}>
              <line x1={padL} x2={W - padR} y1={y} y2={y} stroke="#f3f4f6" strokeWidth={1} />
              <text x={padL - 6} y={y + 4} textAnchor="end" fontSize={9} fill="#9ca3af" fontFamily="var(--font-geist-mono, monospace)">
                {yPrefix}{v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v.toFixed(0)}{ySuffix}
              </text>
            </g>
          );
        })}

        {/* Series */}
        {series.map((s, si) => {
          const pts = s.data.map((v, i) => ({ x: toX(i), y: toY(v) }));
          const line = buildPath(pts, smooth);
          const fill = `${line} L ${toX(s.data.length - 1)} ${H - padBot} L ${toX(0)} ${H - padBot} Z`;
          return (
            <g key={si}>
              <path d={fill} fill={s.color} fillOpacity={0.06} />
              <path d={line} fill="none" stroke={s.color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
              {pts.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={3.5} fill={s.color} fillOpacity={tooltip?.idx === i ? 1 : 0} style={{ transition: "fill-opacity 0.1s" }} />
              ))}
            </g>
          );
        })}

        {/* X labels */}
        {labels.map((lbl, i) => {
          const x = toX(i);
          const show = labels.length <= 10 || i % Math.ceil(labels.length / 8) === 0 || i === labels.length - 1;
          return show ? <text key={i} x={x} y={H - padBot + 14} textAnchor="middle" fontSize={9} fill="#9ca3af" fontFamily="var(--font-plus-jakarta-sans, system-ui)">{lbl}</text> : null;
        })}

        {/* Hover zones */}
        {labels.map((_, i) => {
          const x = toX(i);
          const step = labels.length > 1 ? (W - padL - padR) / (labels.length - 1) : W;
          return <rect key={i} x={x - step / 2} y={padTop} width={step} height={H - padTop - padBot} fill="transparent" onMouseEnter={() => setTooltip({ x, idx: i })} />;
        })}

        {/* Hover line */}
        {tooltip && <line x1={tooltip.x} x2={tooltip.x} y1={padTop} y2={H - padBot} stroke="#e5e7eb" strokeWidth={1} strokeDasharray="4 2" />}
      </svg>

      {/* Tooltip */}
      {tooltip && (
        <div style={{ position: "absolute", top: 8, left: `${((tooltip.x - padL) / (W - padL - padR)) * 100}%`, transform: "translateX(-50%)", background: "#1e293b", color: "#f8fafc", borderRadius: 10, padding: "8px 12px", fontSize: 11, fontFamily: "var(--font-plus-jakarta-sans, system-ui)", pointerEvents: "none", boxShadow: "0 4px 16px rgba(0,0,0,0.25)", zIndex: 10, whiteSpace: "nowrap" }}>
          <div style={{ fontWeight: 700, marginBottom: 4, fontSize: 10, color: "#94a3b8" }}>{labels[tooltip.idx]}</div>
          {series.map(s => (
            <div key={s.name} style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 2 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: s.color, display: "inline-block", flexShrink: 0 }} />
              <span style={{ color: "#cbd5e1" }}>{s.name}:</span>
              <span style={{ fontWeight: 700 }}>{yPrefix}{(s.data[tooltip.idx] ?? 0).toLocaleString()}{ySuffix}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
