"use client";

interface StatusConfig { label: string; bg: string; color: string; dot: string }

const DEFAULT_MAP: Record<string, StatusConfig> = {
  pending:       { label: "Pending",       bg: "#fffbeb", color: "#b45309", dot: "#f59e0b" },
  placed:        { label: "Placed",        bg: "#eff6ff", color: "#1d4ed8", dot: "#3b82f6" },
  processing:    { label: "Processing",    bg: "#f5f3ff", color: "#6d28d9", dot: "#8b5cf6" },
  shipped:       { label: "Shipped",       bg: "#f0f9ff", color: "#0369a1", dot: "#0ea5e9" },
  in_transit:    { label: "In Transit",    bg: "#ecfdf5", color: "#065f46", dot: "#10b981" },
  delivered:     { label: "Delivered",     bg: "#f0fdf4", color: "#166534", dot: "#22c55e" },
  cancelled:     { label: "Cancelled",     bg: "#fef2f2", color: "#991b1b", dot: "#ef4444" },
  returned:      { label: "Returned",      bg: "#fff7ed", color: "#9a3412", dot: "#f97316" },
  refunded:      { label: "Refunded",      bg: "#fdf4ff", color: "#7e22ce", dot: "#a855f7" },
  active:        { label: "Active",        bg: "#f0fdf4", color: "#166534", dot: "#22c55e" },
  paid:          { label: "Paid",          bg: "#f0fdf4", color: "#166534", dot: "#22c55e" },
  unpaid:        { label: "Unpaid",        bg: "#fef2f2", color: "#991b1b", dot: "#ef4444" },
  low:           { label: "Low Stock",     bg: "#fff7ed", color: "#9a3412", dot: "#f97316" },
  out_of_stock:  { label: "Out of Stock",  bg: "#fef2f2", color: "#991b1b", dot: "#ef4444" },
  normal:        { label: "Normal",        bg: "#f0fdf4", color: "#166534", dot: "#22c55e" },
};

export interface StatusBadgeProps {
  status: string;
  customMap?: Record<string, StatusConfig>;
  size?: "xs" | "sm" | "md";
}

export function StatusBadge({ status, customMap, size = "sm" }: StatusBadgeProps) {
  const map = { ...DEFAULT_MAP, ...customMap };
  const cfg = map[status.toLowerCase()] ?? { label: status, bg: "#f3f4f6", color: "#6b7280", dot: "#9ca3af" };
  const pad = size === "xs" ? "1px 7px" : size === "sm" ? "2px 9px" : "3px 12px";
  const fs  = size === "xs" ? 9 : size === "sm" ? 10 : 12;
  const ds  = size === "xs" ? 4 : 5;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: pad, borderRadius: 999, fontSize: fs, fontWeight: 700, background: cfg.bg, color: cfg.color, whiteSpace: "nowrap", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>
      <span style={{ width: ds, height: ds, borderRadius: "50%", background: cfg.dot, flexShrink: 0 }} />
      {cfg.label}
    </span>
  );
}
