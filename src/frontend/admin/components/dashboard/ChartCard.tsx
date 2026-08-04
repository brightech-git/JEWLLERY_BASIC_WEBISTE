"use client";
import { useState } from "react";

export type TimeRange = "7d" | "30d" | "3m" | "1y";
const RANGE_LABELS: Record<TimeRange, string> = { "7d": "7D", "30d": "30D", "3m": "3M", "1y": "1Y" };

export interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  timeRanges?: TimeRange[];
  defaultRange?: TimeRange;
  onRangeChange?: (range: TimeRange) => void;
  headerRight?: React.ReactNode;
  minHeight?: number;
  loading?: boolean;
}

export function ChartCard({ title, subtitle, children, timeRanges, defaultRange = "30d", onRangeChange, headerRight, minHeight = 280, loading }: ChartCardProps) {
  const [active, setActive] = useState<TimeRange>(defaultRange);
  const handleRange = (r: TimeRange) => { setActive(r); onRangeChange?.(r); };

  return (
    <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #f3f4f6", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px 12px", borderBottom: "1px solid #f9fafb" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#0f172a", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{title}</h3>
          {subtitle && <p style={{ margin: "2px 0 0", fontSize: 11, color: "#9ca3af", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{subtitle}</p>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {timeRanges && (
            <div style={{ display: "flex", background: "#f9fafb", borderRadius: 8, padding: 2, border: "1px solid #f3f4f6" }}>
              {timeRanges.map(r => (
                <button key={r} onClick={() => handleRange(r)} style={{ padding: "4px 10px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 11, fontWeight: 600, fontFamily: "var(--font-plus-jakarta-sans, system-ui)", background: active === r ? "#fff" : "transparent", color: active === r ? "#7c3aed" : "#6b7280", boxShadow: active === r ? "0 1px 4px rgba(0,0,0,0.08)" : "none", transition: "all 0.15s" }}>
                  {RANGE_LABELS[r]}
                </button>
              ))}
            </div>
          )}
          {headerRight}
        </div>
      </div>
      <div style={{ padding: "16px 20px 20px", minHeight }}>
        {loading
          ? <div style={{ height: minHeight - 36, background: "linear-gradient(90deg, #f9fafb 25%, #f3f4f6 50%, #f9fafb 75%)", borderRadius: 8 }} />
          : children}
      </div>
    </div>
  );
}
