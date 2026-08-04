"use client";
import { useState } from "react";

export interface DonutSegment { label: string; value: number; color: string }
export interface DonutChartProps {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
}

export function DonutChart({ segments, size = 160, thickness = 22, centerLabel = "Total", centerValue }: DonutChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const total = segments.reduce((s, d) => s + d.value, 0);
  const r = size / 2 - thickness / 2 - 2;
  const cx = size / 2, cy = size / 2;
  const C = 2 * Math.PI * r;
  const display = centerValue ?? total.toLocaleString();

  let cum = 0;
  const arcs = segments.map((seg, i) => {
    const pct = seg.value / (total || 1);
    const dash = pct * C;
    const rot = (cum / (total || 1)) * 360 - 90;
    cum += seg.value;
    return { ...seg, dash, gap: C - dash, rot, pct, i };
  });

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
      <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
        <svg width={size} height={size}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f3f4f6" strokeWidth={thickness} />
          {arcs.map(arc => (
            <circle key={arc.i} cx={cx} cy={cy} r={r} fill="none" stroke={arc.color}
              strokeWidth={hovered === arc.i ? thickness + 5 : thickness}
              strokeDasharray={`${arc.dash} ${arc.gap}`}
              style={{ transform: `rotate(${arc.rot}deg)`, transformOrigin: `${cx}px ${cy}px`, transition: "stroke-width 0.15s", cursor: "pointer" }}
              onMouseEnter={() => setHovered(arc.i)} onMouseLeave={() => setHovered(null)} />
          ))}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", pointerEvents: "none" }}>
          {hovered !== null ? (
            <>
              <span style={{ fontSize: 18, fontWeight: 800, color: segments[hovered].color, fontFamily: "var(--font-geist-mono, monospace)", lineHeight: 1 }}>{segments[hovered].value.toLocaleString()}</span>
              <span style={{ fontSize: 9, color: "#9ca3af", fontFamily: "var(--font-plus-jakarta-sans, system-ui)", marginTop: 3, textTransform: "uppercase", letterSpacing: "0.08em", textAlign: "center", maxWidth: size - 40 }}>{segments[hovered].label}</span>
            </>
          ) : (
            <>
              <span style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", fontFamily: "var(--font-geist-mono, monospace)", lineHeight: 1 }}>{display}</span>
              <span style={{ fontSize: 9, color: "#9ca3af", fontFamily: "var(--font-plus-jakarta-sans, system-ui)", marginTop: 3, textTransform: "uppercase", letterSpacing: "0.08em" }}>{centerLabel}</span>
            </>
          )}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 9, flex: 1, minWidth: 120 }}>
        {arcs.map(arc => (
          <div key={arc.i} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "4px 8px", borderRadius: 8, background: hovered === arc.i ? `${arc.color}10` : "transparent", transition: "background 0.15s" }}
            onMouseEnter={() => setHovered(arc.i)} onMouseLeave={() => setHovered(null)}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: arc.color, flexShrink: 0 }} />
            <span style={{ flex: 1, fontSize: 11, color: "#374151", fontFamily: "var(--font-plus-jakarta-sans, system-ui)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{arc.label}</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: "#0f172a", fontFamily: "var(--font-geist-mono, monospace)" }}>{(arc.pct * 100).toFixed(1)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
