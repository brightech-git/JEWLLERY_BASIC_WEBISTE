"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, LogOut, ShieldCheck, Search, X } from "lucide-react";
import { MenuNode, filterMenuByIds, MENU_CONFIG } from "./menuConfig";
import { AuthUser } from "@/frontend/admin/store/slices/authSlice";
import { Tooltip } from "@/frontend/admin/components/ui/tooltip";

// ─── Design tokens ────────────────────────────────────────────────────────────
export const S = {
  sidebarBg:        "linear-gradient(160deg, #0f172a 0%, #1e1b4b 60%, #2e1065 100%)",
  activeGrad:       "linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)",
  activeShadow:     "0 4px 18px rgba(124,58,237,0.45)",
  text:             "#cbd5e1",
  textDim:          "#64748b",
  hoverBg:          "rgba(255,255,255,0.06)",
  groupActive:      "rgba(167,139,250,0.12)",
  groupActiveText:  "#a78bfa",
  dot:              "rgba(255,255,255,0.2)",
  dotActive:        "#a78bfa",
  section:          "#334155",
  divider:          "rgba(255,255,255,0.07)",
  footerBg:         "rgba(0,0,0,0.25)",
  userBg:           "rgba(255,255,255,0.05)",
  logoutHover:      "rgba(239,68,68,0.15)",
  logoutText:       "#f87171",
  searchBg:         "rgba(255,255,255,0.06)",
  searchBorder:     "rgba(255,255,255,0.1)",
  searchFocusBorder:"rgba(167,139,250,0.5)",
};

// ─── Search utilities ─────────────────────────────────────────────────────────
function searchMenu(items: MenuNode[], query: string): MenuNode[] {
  const q = query.toLowerCase().trim();
  if (!q) return items;
  return items.flatMap(item => {
    if (!item.children) return item.title.toLowerCase().includes(q) ? [item] : [];
    const matchingChildren = searchMenu(item.children, q);
    if (item.title.toLowerCase().includes(q)) return [item];
    if (matchingChildren.length > 0) return [{ ...item, children: matchingChildren }];
    return [];
  });
}

function countLeaves(items: MenuNode[]): number {
  return items.reduce((sum, item) =>
    sum + (item.children ? countLeaves(item.children) : 1), 0);
}

function collectGroupIds(items: MenuNode[]): string[] {
  return items.flatMap(item =>
    item.children ? [item.id, ...collectGroupIds(item.children)] : []);
}

// ─── MenuItem ─────────────────────────────────────────────────────────────────
interface MenuItemProps {
  item: MenuNode;
  depth: number;
  open: boolean;
  expandedMap: Record<string, boolean>;
  onToggle: (id: string) => void;
  searchQuery: string;
}

function MenuItem({ item, depth, open, expandedMap, onToggle, searchQuery }: MenuItemProps) {
  const pathname    = usePathname();
  const [hovered, setHovered] = useState(false);
  const hasChildren = !!(item.children?.length);
  const isExpanded  = !!expandedMap[item.id];
  const isActive    = item.path === pathname;
  const isTopLevel  = depth === 0;

  const isAncestorActive = useMemo(() => {
    if (!hasChildren) return false;
    const check = (nodes: MenuNode[]): boolean =>
      nodes.some(n => n.path === pathname || (n.children ? check(n.children) : false));
    return check(item.children!);
  }, [pathname, hasChildren, item.children]);

  const indent = open ? depth * 14 : 0;

  const renderTitle = (title: string) => {
    if (!searchQuery.trim()) return title;
    const idx = title.toLowerCase().indexOf(searchQuery.toLowerCase().trim());
    if (idx === -1) return title;
    const len = searchQuery.trim().length;
    return (
      <>
        {title.slice(0, idx)}
        <mark style={{ background: "rgba(167,139,250,0.35)", color: "#e9d5ff", borderRadius: 3, padding: "0 1px" }}>
          {title.slice(idx, idx + len)}
        </mark>
        {title.slice(idx + len)}
      </>
    );
  };

  // ── Group node ──────────────────────────────────────────────────────────────
  if (hasChildren) {
    const leafCount = countLeaves(item.children!);
    const bg    = isAncestorActive ? S.groupActive : hovered ? S.hoverBg : "transparent";
    const color = isAncestorActive ? S.groupActiveText : hovered ? "#e2e8f0" : S.text;

    return (
      <div>
        <div style={{ position: "relative" }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}>
          <button
            onClick={() => onToggle(item.id)}
            style={{
              width: "100%", display: "flex", alignItems: "center", gap: 10,
              padding: open ? `8px 12px 8px ${12 + indent}px` : "10px 0",
              justifyContent: open ? "flex-start" : "center",
              background: bg, border: "none", borderRadius: 10,
              cursor: "pointer", transition: "background 0.15s", outline: "none",
            }}
          >
            {isTopLevel ? (
              <span style={{ color: isAncestorActive ? "#a78bfa" : hovered ? "#c4b5fd" : S.textDim, display: "flex", flexShrink: 0, transition: "color 0.15s" }}>
                {item.icon}
              </span>
            ) : (
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: isAncestorActive ? S.dotActive : S.dot, flexShrink: 0, transition: "background 0.15s" }} />
            )}
            {open && (
              <>
                <span style={{ flex: 1, fontSize: isTopLevel ? 13 : 12, fontWeight: isAncestorActive ? 600 : isTopLevel ? 500 : 400, color, textAlign: "left", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontFamily: "var(--font-plus-jakarta-sans, system-ui)", transition: "color 0.15s" }}>
                  {renderTitle(item.title)}
                </span>
                <span style={{ fontSize: 9, fontWeight: 700, padding: "1px 6px", borderRadius: 20, background: isAncestorActive ? "rgba(167,139,250,0.25)" : "rgba(255,255,255,0.08)", color: isAncestorActive ? "#a78bfa" : S.textDim, flexShrink: 0, marginRight: 4, fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>
                  {leafCount}
                </span>
                <span style={{ color: isAncestorActive ? "#a78bfa" : S.textDim, display: "flex", flexShrink: 0, transition: "transform 0.22s ease, color 0.15s", transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)" }}>
                  <ChevronRight size={12} />
                </span>
              </>
            )}
          </button>
          {!open && hovered && isTopLevel && (
            <Tooltip showArrow content={`${item.title} (${leafCount})`}>{item.title}</Tooltip>
          )}
        </div>

        <div style={{ overflow: "hidden", maxHeight: isExpanded && open ? 1400 : 0, transition: "max-height 0.3s cubic-bezier(0.4,0,0.2,1)" }}>
          <div style={{ marginLeft: open && isTopLevel ? 14 : 0, paddingLeft: open && isTopLevel ? 12 : 0, borderLeft: open && isTopLevel ? `1px solid ${isAncestorActive ? "rgba(167,139,250,0.4)" : S.divider}` : "none", marginTop: 2, marginBottom: 2, transition: "border-color 0.2s" }}>
            {item.children!.map(child => (
              <MenuItem key={child.id} item={child} depth={depth + 1} open={open} expandedMap={expandedMap} onToggle={onToggle} searchQuery={searchQuery} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── Leaf node ───────────────────────────────────────────────────────────────
  return (
    <div style={{ position: "relative" }} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <Link href={item.path ?? "#"} style={{ textDecoration: "none", display: "block" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: open ? `8px 12px 8px ${12 + indent}px` : "10px 0", justifyContent: open ? "flex-start" : "center", background: isActive ? S.activeGrad : hovered ? S.hoverBg : "transparent", borderRadius: 10, cursor: "pointer", boxShadow: isActive ? S.activeShadow : "none", transition: "background 0.15s, box-shadow 0.2s" }}>
          {isTopLevel ? (
            <span style={{ color: isActive ? "#fff" : hovered ? "#c4b5fd" : S.textDim, display: "flex", flexShrink: 0, transition: "color 0.15s" }}>{item.icon}</span>
          ) : (
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: isActive ? "#fff" : hovered ? "#c4b5fd" : S.dot, flexShrink: 0, transition: "background 0.15s" }} />
          )}
          {open && (
            <span style={{ flex: 1, fontSize: isTopLevel ? 13 : 12, fontWeight: isActive ? 600 : isTopLevel ? 500 : 400, color: isActive ? "#fff" : hovered ? "#e2e8f0" : S.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontFamily: "var(--font-plus-jakarta-sans, system-ui)", transition: "color 0.15s" }}>
              {renderTitle(item.title)}
            </span>
          )}
          {open && item.badge != null && (
            <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 20, background: isActive ? "rgba(255,255,255,0.2)" : "rgba(167,139,250,0.15)", color: isActive ? "#fff" : "#a78bfa", flexShrink: 0, fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>
              {item.badge}
            </span>
          )}
        </div>
      </Link>
      {!open && hovered && isTopLevel && (
        <Tooltip showArrow content={item.title}>{item.title}</Tooltip>
      )}
    </div>
  );
}

// ─── SidebarContent — shared between desktop panel & mobile drawer ─────────────
export interface SidebarContentProps {
  isOpen: boolean;        // true = labels visible, false = icon-only
  allowedIds: string[];
  user: AuthUser | null;
  onLogout: () => void;
}

export function SidebarContent({ isOpen, allowedIds, user, onLogout }: SidebarContentProps) {
  const pathname = usePathname();
  const [expandedMap, setExpandedMap]     = useState<Record<string, boolean>>({});
  const [logoutHovered, setLogoutHovered] = useState(false);
  const [searchQuery, setSearchQuery]     = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

  const visibleMenu = useMemo(
    () => allowedIds.length > 0 ? filterMenuByIds(allowedIds) : MENU_CONFIG,
    [allowedIds],
  );

  const topLevelGroupIds = useMemo(
    () => new Set(visibleMenu.filter(n => n.children?.length).map(n => n.id)),
    [visibleMenu],
  );

  const displayMenu = useMemo(
    () => searchQuery.trim() ? searchMenu(visibleMenu, searchQuery) : visibleMenu,
    [visibleMenu, searchQuery],
  );

  const resultCount = useMemo(() => countLeaves(displayMenu), [displayMenu]);

  // Accordion toggle (top-level only)
  const toggleNode = useCallback((id: string) => {
    setExpandedMap(prev => {
      const isCurrentlyOpen = !!prev[id];
      if (topLevelGroupIds.has(id)) {
        const next: Record<string, boolean> = {};
        Object.entries(prev).forEach(([k, v]) => { if (!topLevelGroupIds.has(k)) next[k] = v; });
        if (!isCurrentlyOpen) next[id] = true;
        return next;
      }
      return { ...prev, [id]: !isCurrentlyOpen };
    });
  }, [topLevelGroupIds]);

  // Auto-expand matching groups when searching
  useEffect(() => {
    if (!searchQuery.trim()) return;
    const groupIds = collectGroupIds(displayMenu);
    if (groupIds.length > 0) {
      const next: Record<string, boolean> = {};
      groupIds.forEach(id => { next[id] = true; });
      setExpandedMap(next);
    }
  }, [searchQuery, displayMenu]);

  // Auto-expand active route ancestors (respects accordion)
  useEffect(() => {
    if (searchQuery.trim()) return;
    const findAncestors = (nodes: MenuNode[], target: string, trail: string[] = []): string[] | null => {
      for (const node of nodes) {
        if (node.path === target) return trail;
        if (node.children) {
          const res = findAncestors(node.children, target, [...trail, node.id]);
          if (res) return res;
        }
      }
      return null;
    };
    const ancestors = findAncestors(visibleMenu, pathname) ?? [];
    if (ancestors.length > 0) {
      setExpandedMap(prev => {
        const next: Record<string, boolean> = {};
        Object.entries(prev).forEach(([k, v]) => { if (!topLevelGroupIds.has(k)) next[k] = v; });
        ancestors.forEach(id => { next[id] = true; });
        return next;
      });
    }
  }, [pathname, visibleMenu, topLevelGroupIds, searchQuery]);

  // Clear search when sidebar collapses to icon-only
  useEffect(() => { if (!isOpen) setSearchQuery(""); }, [isOpen]);

  const initials = user?.name
    ? user.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
    : "A";

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", background: S.sidebarBg }}>

      {/* ── Brand strip ────────────────────────────────────────────────── */}
      <div style={{ padding: isOpen ? "16px 14px 12px" : "16px 10px 12px", borderBottom: `1px solid ${S.divider}`, display: "flex", alignItems: "center", gap: 10, justifyContent: isOpen ? "flex-start" : "center", flexShrink: 0 }}>
        <div style={{ width: 34, height: 34, borderRadius: 10, flexShrink: 0, background: "linear-gradient(135deg, #7c3aed, #4c1d95)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 4px 14px rgba(124,58,237,0.5)" }}>
          <ShieldCheck size={16} color="#fff" />
        </div>
        <div style={{ overflow: "hidden", maxWidth: isOpen ? 160 : 0, opacity: isOpen ? 1 : 0, transition: "max-width 0.25s ease, opacity 0.2s ease", whiteSpace: "nowrap" }}>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 800, color: "#f8fafc", fontFamily: "var(--font-geist-mono, monospace)", letterSpacing: "-0.3px" }}>Admin Panel</p>
          <p style={{ margin: 0, fontSize: 9, fontWeight: 600, color: "#475569", fontFamily: "var(--font-plus-jakarta-sans, system-ui)", textTransform: "uppercase", letterSpacing: "0.1em", marginTop: 1 }}>Management Suite</p>
        </div>
      </div>

      {/* ── Search (only when labels visible) ──────────────────────────── */}
      {isOpen && (
        <div style={{ padding: "10px 12px 8px", borderBottom: `1px solid ${S.divider}`, flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: searchFocused ? "rgba(255,255,255,0.09)" : S.searchBg, border: `1px solid ${searchFocused ? S.searchFocusBorder : S.searchBorder}`, borderRadius: 10, padding: "6px 10px", transition: "border-color 0.2s, background 0.2s", boxShadow: searchFocused ? "0 0 0 3px rgba(124,58,237,0.15)" : "none" }}>
            <Search size={13} color={searchFocused ? "#a78bfa" : S.textDim} style={{ flexShrink: 0 }} />
            <input
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              placeholder="Search menu…"
              style={{ flex: 1, border: "none", outline: "none", background: "transparent", fontSize: 12, color: "#e2e8f0", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} style={{ display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,255,255,0.1)", border: "none", borderRadius: 4, cursor: "pointer", padding: 2, flexShrink: 0, color: S.textDim }}>
                <X size={11} />
              </button>
            )}
          </div>
          {searchQuery.trim() && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6, paddingLeft: 2 }}>
              <span style={{ fontSize: 10, color: S.textDim, fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>
                {resultCount === 0 ? "No results" : "Showing results"}
              </span>
              {resultCount > 0 && (
                <span style={{ fontSize: 10, fontWeight: 700, padding: "1px 8px", borderRadius: 20, background: "rgba(167,139,250,0.18)", color: "#a78bfa", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>
                  {resultCount} item{resultCount !== 1 ? "s" : ""}
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Scrollable nav ─────────────────────────────────────────────── */}
      <div style={{ flex: 1, overflowY: "auto", overflowX: "hidden", padding: isOpen ? "10px 10px 8px" : "12px 8px 8px", scrollbarWidth: "none" }}>
        {isOpen && !searchQuery.trim() && (
          <p style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: S.section, fontFamily: "var(--font-plus-jakarta-sans, system-ui)", margin: "0 4px 8px" }}>
            Navigation
          </p>
        )}

        {searchQuery.trim() && resultCount === 0 && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "32px 16px", gap: 8 }}>
            <Search size={22} color={S.textDim} opacity={0.4} />
            <span style={{ fontSize: 11, color: S.textDim, textAlign: "center", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>
              No items match<br />
              <strong style={{ color: "#a78bfa" }}>"{searchQuery}"</strong>
            </span>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
          {displayMenu.map(item => (
            <MenuItem key={item.id} item={item} depth={0} open={isOpen} expandedMap={expandedMap} onToggle={toggleNode} searchQuery={searchQuery} />
          ))}
        </div>
      </div>

      {/* ── Footer ─────────────────────────────────────────────────────── */}
      <div style={{ borderTop: `1px solid ${S.divider}`, background: S.footerBg, padding: isOpen ? "12px 10px" : "12px 8px", display: "flex", flexDirection: "column", gap: 4, flexShrink: 0 }}>
        {/* User card */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: isOpen ? "8px 10px" : "8px 0", justifyContent: isOpen ? "flex-start" : "center", background: S.userBg, borderRadius: 10, border: `1px solid ${S.divider}` }}>
          <div style={{ width: 30, height: 30, borderRadius: "50%", flexShrink: 0, background: "linear-gradient(135deg, #7c3aed, #4c1d95)", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 10px rgba(124,58,237,0.45)" }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: "#fff", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{initials}</span>
          </div>
          {isOpen && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: "#f1f5f9", margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{user?.name ?? "Admin"}</p>
              <p style={{ fontSize: 10, color: S.textDim, margin: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontFamily: "var(--font-geist-sans, system-ui)" }}>{(user as any)?.role ?? "Administrator"}</p>
            </div>
          )}
        </div>

        {/* Logout */}
        <button onClick={onLogout} onMouseEnter={() => setLogoutHovered(true)} onMouseLeave={() => setLogoutHovered(false)}
          style={{ display: "flex", alignItems: "center", gap: 9, padding: isOpen ? "8px 10px" : "8px 0", justifyContent: isOpen ? "flex-start" : "center", background: logoutHovered ? S.logoutHover : "transparent", border: "none", borderRadius: 10, cursor: "pointer", transition: "background 0.15s", width: "100%" }}>
          <span style={{ color: logoutHovered ? S.logoutText : S.textDim, display: "flex", flexShrink: 0, transition: "color 0.15s" }}><LogOut size={15} /></span>
          {isOpen && <span style={{ fontSize: 12, fontWeight: 600, color: logoutHovered ? S.logoutText : S.textDim, fontFamily: "var(--font-plus-jakarta-sans, system-ui)", transition: "color 0.15s" }}>Sign Out</span>}
        </button>
      </div>
    </div>
  );
}

// ─── AdminSidebar — desktop fixed panel with hover-expand ────────────────────
export interface AdminSidebarProps {
  pinned: boolean;
  allowedIds: string[];
  user: AuthUser | null;
  onLogout: () => void;
}

export function AdminSidebar({ pinned, allowedIds, user, onLogout }: AdminSidebarProps) {
  const [hovered, setHovered] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const isExpanded = pinned || hovered;

  const handleEnter = () => {
    window.clearTimeout(timerRef.current as unknown as number);
    timerRef.current = setTimeout(() => setHovered(true), 150);
  };
  const handleLeave = () => {
    window.clearTimeout(timerRef.current as unknown as number);
    setHovered(false);
  };

  useEffect(() => () => window.clearTimeout(timerRef.current as unknown as number), []);

  return (
    <div
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      style={{
        position: "fixed", left: 0, top: 60,
        height: "calc(100vh - 60px)",
        width: isExpanded ? 256 : 68,
        overflow: "hidden",
        transition: "width 0.25s cubic-bezier(0.4,0,0.2,1)",
        zIndex: 40,
        boxShadow: "4px 0 24px rgba(0,0,0,0.25)",
      }}
    >
      <SidebarContent isOpen={isExpanded} allowedIds={allowedIds} user={user} onLogout={onLogout} />
    </div>
  );
}
