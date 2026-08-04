"use client";
import { useState } from "react";

export interface BarChartItem { label: string; value: number; color?: string; suffix?: string }
export interface BarChartProps {
  items: BarChartItem[];
  defaultColor?: string;
  prefix?: string;
  suffix?: string;
  showValues?: boolean;
  animated?: boolean;
}

export function BarChart({ items, defaultColor = "#7c3aed", prefix = "", suffix = "", showValues = true, animated = true }: BarChartProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const max = Math.max(...items.map(i => i.value), 1);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {items.map((item, i) => {
        const pct = (item.value / max) * 100;
        const color = item.color ?? defaultColor;
        const isH = hovered === i;
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}
            onMouseEnter={() => setHovered(i)} onMouseLeave={() => setHovered(null)}>
            <span style={{ width: 110, fontSize: 11, color: "#374151", textAlign: "right", flexShrink: 0, fontFamily: "var(--font-plus-jakarta-sans, system-ui)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.label}</span>
            <div style={{ flex: 1, background: "#f3f4f6", borderRadius: 999, height: 9, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${pct}%`, borderRadius: 999, background: isH ? `${color}cc` : color, transition: animated ? "width 0.7s cubic-bezier(0.4,0,0.2,1), background 0.15s" : "background 0.15s", boxShadow: isH ? `0 0 10px ${color}55` : "none" }} />
            </div>
            {showValues && <span style={{ width: 64, fontSize: 11, fontWeight: 700, color: isH ? color : "#374151", fontFamily: "var(--font-geist-mono, monospace)", textAlign: "right", flexShrink: 0 }}>{prefix}{item.value.toLocaleString()}{item.suffix ?? suffix}</span>}
          </div>
        );
      })}
    </div>
  );
}
