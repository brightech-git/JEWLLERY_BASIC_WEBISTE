"use client";

export interface ProgressBarProps {
  value: number;
  max?: number;
  color?: string;
  trackColor?: string;
  height?: number;
  showLabel?: boolean;
  label?: string;
  animate?: boolean;
}

export function ProgressBar({ value, max = 100, color = "#7c3aed", trackColor = "#f3f4f6", height = 6, showLabel = false, label, animate = true }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div style={{ width: "100%" }}>
      {(showLabel || label) && (
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
          {label && <span style={{ fontSize: 11, color: "#6b7280", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{label}</span>}
          {showLabel && <span style={{ fontSize: 11, fontWeight: 700, color, fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{pct.toFixed(0)}%</span>}
        </div>
      )}
      <div style={{ background: trackColor, borderRadius: 999, height, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 999, transition: animate ? "width 0.6s cubic-bezier(0.4,0,0.2,1)" : "none" }} />
      </div>
    </div>
  );
}
