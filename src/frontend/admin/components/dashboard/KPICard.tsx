"use client";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Sparkline } from "./Sparkline";

export interface KPICardProps {
  title: string;
  value: string;
  change?: number;
  changeLabel?: string;
  icon: React.ReactNode;
  color?: string;
  sparklineData?: number[];
  prefix?: string;
  suffix?: string;
  trend?: "up" | "down" | "neutral";
  loading?: boolean;
  onClick?: () => void;
}

export function KPICard({ title, value, change, changeLabel = "vs yesterday", icon, color = "#7c3aed", sparklineData, prefix, suffix, trend, loading, onClick }: KPICardProps) {
  const derived = trend ?? (change === undefined ? "neutral" : change > 0 ? "up" : change < 0 ? "down" : "neutral");
  const trendColor = derived === "up" ? "#16a34a" : derived === "down" ? "#dc2626" : "#6b7280";
  const TIcon = derived === "up" ? TrendingUp : derived === "down" ? TrendingDown : Minus;

  if (loading) return (
    <div style={{ background: "#fff", borderRadius: 16, padding: 20, border: "1px solid #f3f4f6", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
      {[40, 24, 16].map((h, i) => <div key={i} style={{ height: h, background: "#f3f4f6", borderRadius: 8, marginBottom: 12, width: `${[40, 70, 50][i]}%` }} />)}
    </div>
  );

  return (
    <div
      onClick={onClick}
      style={{ background: "#fff", borderRadius: 16, padding: "18px 20px", border: "1px solid #f3f4f6", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", cursor: onClick ? "pointer" : "default", transition: "box-shadow 0.2s, transform 0.15s", display: "flex", flexDirection: "column", position: "relative", overflow: "hidden" }}
      onMouseEnter={e => { if (onClick) { (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 24px rgba(0,0,0,0.1)"; (e.currentTarget as HTMLElement).style.transform = "translateY(-1px)"; } }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 2px 8px rgba(0,0,0,0.04)"; (e.currentTarget as HTMLElement).style.transform = ""; }}
    >
      {/* Top accent bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${color}, ${color}66)` }} />

      {/* Title + icon */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14, marginTop: 4 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.07em", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{title}</span>
        <span style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0, background: `${color}14`, color, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</span>
      </div>

      {/* Value */}
      <div style={{ display: "flex", alignItems: "baseline", gap: 4, marginBottom: 10 }}>
        {prefix && <span style={{ fontSize: 15, fontWeight: 700, color: "#374151", fontFamily: "var(--font-geist-mono, monospace)" }}>{prefix}</span>}
        <span style={{ fontSize: 28, fontWeight: 800, color: "#0f172a", lineHeight: 1, fontFamily: "var(--font-geist-mono, monospace)", letterSpacing: "-0.5px" }}>{value}</span>
        {suffix && <span style={{ fontSize: 13, fontWeight: 600, color: "#6b7280", fontFamily: "var(--font-geist-mono, monospace)" }}>{suffix}</span>}
      </div>

      {/* Trend + sparkline */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          {change !== undefined && (
            <>
              <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, fontWeight: 700, color: trendColor, fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>
                <TIcon size={12} />{Math.abs(change)}%
              </span>
              <span style={{ fontSize: 10, color: "#9ca3af", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{changeLabel}</span>
            </>
          )}
        </div>
        {sparklineData && <Sparkline data={sparklineData} color={color} width={72} height={26} />}
      </div>
    </div>
  );
}
