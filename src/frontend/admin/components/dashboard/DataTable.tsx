"use client";
import { useState, useMemo } from "react";
import { Search, ChevronUp, ChevronDown, ChevronsLeft, ChevronsRight, ChevronLeft, ChevronRight, FileText, X } from "lucide-react";

export interface TableColumn<T = any> {
  key: string;
  label: string;
  render?: (row: T, index: number) => React.ReactNode;
  width?: string;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
}

export interface DataTableProps<T = any> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey?: (row: T, index: number) => string | number;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  searchKeys?: string[];
  title?: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
  pageSize?: number;
  emptyText?: string;
  stickyHeader?: boolean;
  striped?: boolean;
  compact?: boolean;
  maxHeight?: number;
}

// ─── CSS token aliases (Chakra v3 semantic vars) ──────────────────────────────
const t = {
  bgCard:        "var(--chakra-colors-bg-card)",
  bgSurface:     "var(--chakra-colors-bg-surface)",
  bgBrandSubtle: "var(--chakra-colors-bg-brandSubtle)",
  bgBrand:       "var(--chakra-colors-bg-brand)",
  textPrimary:   "var(--chakra-colors-text-primary)",
  textSecondary: "var(--chakra-colors-text-secondary)",
  textMuted:     "var(--chakra-colors-text-muted)",
  textBrand:     "var(--chakra-colors-text-brand)",
  textDisabled:  "var(--chakra-colors-text-disabled)",
  borderDefault: "var(--chakra-colors-border-default)",
  borderCard:    "var(--chakra-colors-border-card)",
  borderFocus:   "var(--chakra-colors-border-focus)",
  inputBg:       "var(--chakra-colors-input-bg)",
};

function SkeletonRow({ cols, compact }: { cols: number; compact: boolean }) {
  return (
    <tr>
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} style={{ padding: compact ? "8px 14px" : "12px 14px", borderBottom: `1px solid ${t.borderDefault}` }}>
          <div style={{ height: 10, background: t.bgBrandSubtle, borderRadius: 6, width: `${45 + (i * 13) % 45}%`, opacity: 0.6 }} />
        </td>
      ))}
    </tr>
  );
}

type SortDir = "asc" | "desc" | null;

export function DataTable<T extends Record<string, any>>({
  columns, data, rowKey, onRowClick, loading,
  searchable = true, searchPlaceholder = "Search…", searchKeys,
  title, subtitle, headerActions,
  pageSize = 10, emptyText = "No records found.",
  stickyHeader, striped, compact, maxHeight = 480,
}: DataTableProps<T>) {
  const [query, setQuery]     = useState("");
  const [page, setPage]       = useState(1);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>(null);

  const filtered = useMemo(() => {
    if (!query.trim()) return data;
    const q = query.toLowerCase();
    return data.filter(row => {
      const keys = searchKeys ?? Object.keys(row);
      return keys.some(k => String(row[k] ?? "").toLowerCase().includes(q));
    });
  }, [data, query, searchKeys]);

  const sorted = useMemo(() => {
    if (!sortKey || !sortDir) return filtered;
    const col = columns.find(c => c.key === sortKey);
    return [...filtered].sort((a, b) => {
      const av = col?.sortValue ? col.sortValue(a) : a[sortKey] ?? "";
      const bv = col?.sortValue ? col.sortValue(b) : b[sortKey] ?? "";
      const cmp = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [filtered, sortKey, sortDir, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const paginated  = sorted.slice((page - 1) * pageSize, page * pageSize);

  const handleSort = (key: string) => {
    if (sortKey !== key) { setSortKey(key); setSortDir("asc"); }
    else if (sortDir === "asc") setSortDir("desc");
    else { setSortKey(null); setSortDir(null); }
    setPage(1);
  };
  const handleSearch = (v: string) => { setQuery(v); setPage(1); };
  const padY = compact ? "8px" : "12px";

  return (
    <div style={{ background: t.bgCard, borderRadius: 12, border: `1px solid ${t.borderCard}`, boxShadow: "0 2px 8px rgba(0,0,0,0.04)", overflow: "hidden" }}>

      {/* ── Card Header ─────────────────────────────────────────────────── */}
      {(title || subtitle || searchable || headerActions) && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderBottom: `2px solid ${t.borderFocus}`, background: t.bgBrandSubtle, flexWrap: "wrap", gap: 8 }}>
          <div>
            {title    && <h3 style={{ margin: 0, fontSize: 11, fontWeight: 700, color: t.textBrand, textTransform: "uppercase", letterSpacing: "0.1em", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{title}</h3>}
            {subtitle && <p  style={{ margin: "2px 0 0", fontSize: 10, color: t.textMuted, fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{subtitle}</p>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {searchable && (
              <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 10px", background: t.bgCard, border: `1px solid ${t.borderFocus}`, borderRadius: 999 }}>
                <Search size={12} color={t.textBrand} />
                <input
                  value={query}
                  onChange={e => handleSearch(e.target.value)}
                  placeholder={searchPlaceholder}
                  style={{ border: "none", outline: "none", background: "transparent", fontSize: 11, color: t.textPrimary, width: 140, fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}
                />
                {query && (
                  <button onClick={() => handleSearch("")} style={{ border: "none", background: "none", cursor: "pointer", color: t.textMuted, padding: 0, display: "flex" }}>
                    <X size={11} />
                  </button>
                )}
              </div>
            )}
            {headerActions}
          </div>
        </div>
      )}

      {/* ── Table ───────────────────────────────────────────────────────── */}
      <div style={{ overflowX: "auto", overflowY: "auto", maxHeight }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 360 }}>
          <thead style={stickyHeader ? { position: "sticky", top: 0, zIndex: 5 } : {}}>
            <tr style={{ background: t.bgBrandSubtle, borderBottom: `1px solid ${t.borderFocus}` }}>
              {columns.map(col => (
                <th key={col.key} style={{ padding: "9px 14px", textAlign: col.align ?? "left", width: col.width, whiteSpace: "nowrap", userSelect: "none" }}>
                  <div onClick={() => col.sortable && handleSort(col.key)} style={{ display: "inline-flex", alignItems: "center", gap: 4, cursor: col.sortable ? "pointer" : "default" }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: t.textBrand, textTransform: "uppercase", letterSpacing: "0.09em", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>
                      {col.label}
                    </span>
                    {col.sortable && (
                      <span style={{ display: "flex", flexDirection: "column", marginTop: 1 }}>
                        <ChevronUp   size={9} color={sortKey === col.key && sortDir === "asc"  ? t.textBrand : t.textDisabled} />
                        <ChevronDown size={9} color={sortKey === col.key && sortDir === "desc" ? t.textBrand : t.textDisabled} style={{ marginTop: -2 }} />
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={columns.length} compact={!!compact} />)
              : paginated.length === 0
                ? (
                  <tr><td colSpan={columns.length}>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", gap: 10 }}>
                      <FileText size={28} color={t.textDisabled} />
                      <span style={{ fontSize: 12, color: t.textMuted, fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{emptyText}</span>
                    </div>
                  </td></tr>
                )
                : paginated.map((row, i) => {
                  const key   = rowKey ? rowKey(row, i) : i;
                  const isOdd = striped && i % 2 === 1;
                  const base  = isOdd ? t.bgSurface : t.bgCard;
                  return (
                    <tr
                      key={key}
                      onClick={() => onRowClick?.(row)}
                      style={{ background: base, cursor: onRowClick ? "pointer" : "default", transition: "background 0.12s" }}
                      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = t.bgBrandSubtle; }}
                      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = base; }}
                    >
                      {columns.map(col => (
                        <td key={col.key} style={{ padding: `${padY} 14px`, borderBottom: `1px solid ${t.borderDefault}`, textAlign: col.align ?? "left", fontSize: 12, color: t.textSecondary, fontFamily: "var(--font-geist-sans, system-ui)", verticalAlign: "middle" }}>
                          {col.render ? col.render(row, (page - 1) * pageSize + i) : row[col.key]}
                        </td>
                      ))}
                    </tr>
                  );
                })
            }
          </tbody>
        </table>
      </div>

      {/* ── Pagination ──────────────────────────────────────────────────── */}
      {!loading && sorted.length > pageSize && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 16px", borderTop: `1px solid ${t.borderDefault}`, flexWrap: "wrap", gap: 8 }}>
          <span style={{ fontSize: 10, color: t.textMuted, fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>
            {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, sorted.length)} of {sorted.length}
          </span>
          <div style={{ display: "flex", gap: 4 }}>
            {([
              { icon: <ChevronsLeft  size={12} />, action: () => setPage(1),           disabled: page === 1 },
              { icon: <ChevronLeft   size={12} />, action: () => setPage(p => p - 1), disabled: page === 1 },
              { icon: <ChevronRight  size={12} />, action: () => setPage(p => p + 1), disabled: page === totalPages },
              { icon: <ChevronsRight size={12} />, action: () => setPage(totalPages), disabled: page === totalPages },
            ] as const).map((btn, i) => (
              <button
                key={i}
                onClick={btn.action}
                disabled={btn.disabled}
                style={{
                  width: 26, height: 26,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  border: `1px solid ${btn.disabled ? t.borderDefault : t.borderFocus}`,
                  borderRadius: 6,
                  background: btn.disabled ? t.bgSurface : t.bgCard,
                  cursor: btn.disabled ? "not-allowed" : "pointer",
                  color: btn.disabled ? t.textDisabled : t.textBrand,
                  transition: "all 0.12s",
                }}
              >
                {btn.icon}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
