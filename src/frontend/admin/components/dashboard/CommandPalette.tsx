"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { Search, ArrowRight, Hash, X } from "lucide-react";

export interface CommandItem {
  id: string;
  label: string;
  description?: string;
  category: string;
  icon?: React.ReactNode;
  href?: string;
  action?: () => void;
  keywords?: string[];
}

export interface CommandPaletteProps {
  items: CommandItem[];
  open: boolean;
  onClose: () => void;
  onNavigate?: (href: string) => void;
}

export function CommandPalette({ items, open, onClose, onNavigate }: CommandPaletteProps) {
  const [query, setQuery]       = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef  = useRef<HTMLDivElement>(null);

  const filtered = query.trim()
    ? items.filter(it => {
        const q = query.toLowerCase();
        return it.label.toLowerCase().includes(q) || it.description?.toLowerCase().includes(q) || it.category.toLowerCase().includes(q) || it.keywords?.some(k => k.includes(q));
      })
    : items;

  const grouped = filtered.reduce<Record<string, CommandItem[]>>((acc, item) => {
    (acc[item.category] ??= []).push(item);
    return acc;
  }, {});
  const flat = Object.values(grouped).flat();

  useEffect(() => { if (open) { setQuery(""); setActiveIdx(0); setTimeout(() => inputRef.current?.focus(), 50); } }, [open]);
  useEffect(() => setActiveIdx(0), [query]);

  const execute = useCallback((item: CommandItem) => {
    if (item.href) onNavigate?.(item.href);
    item.action?.();
    onClose();
  }, [onClose, onNavigate]);

  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if (!open) return;
      if (e.key === "Escape") { onClose(); return; }
      if (e.key === "ArrowDown") { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, flat.length - 1)); }
      if (e.key === "ArrowUp")   { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)); }
      if (e.key === "Enter" && flat[activeIdx]) execute(flat[activeIdx]);
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [open, flat, activeIdx, execute, onClose]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${activeIdx}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeIdx]);

  if (!open) return null;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 9999, display: "flex", alignItems: "flex-start", justifyContent: "center", paddingTop: "12vh", background: "rgba(15,23,42,0.5)", backdropFilter: "blur(4px)" }} onClick={onClose}>
      <div style={{ width: "100%", maxWidth: 560, background: "#fff", borderRadius: 16, boxShadow: "0 24px 64px rgba(0,0,0,0.2)", border: "1px solid #f3f4f6", overflow: "hidden", margin: "0 16px" }} onClick={e => e.stopPropagation()}>

        {/* Search */}
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderBottom: "1px solid #f3f4f6" }}>
          <Search size={16} color="#9ca3af" style={{ flexShrink: 0 }} />
          <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)} placeholder="Search commands, pages, actions…"
            style={{ flex: 1, border: "none", outline: "none", fontSize: 14, color: "#0f172a", fontFamily: "var(--font-plus-jakarta-sans, system-ui)", background: "transparent" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <kbd style={{ fontSize: 10, padding: "2px 6px", background: "#f3f4f6", borderRadius: 5, color: "#6b7280", fontFamily: "var(--font-geist-mono, monospace)", border: "1px solid #e5e7eb" }}>ESC</kbd>
            {query && <button onClick={() => setQuery("")} style={{ border: "none", background: "none", cursor: "pointer", color: "#9ca3af", display: "flex" }}><X size={14} /></button>}
          </div>
        </div>

        {/* Results */}
        <div ref={listRef} style={{ maxHeight: 380, overflowY: "auto", padding: "8px 0" }}>
          {flat.length === 0 ? (
            <div style={{ padding: "32px 20px", textAlign: "center" }}>
              <Hash size={24} color="#d1d5db" style={{ margin: "0 auto 8px" }} />
              <p style={{ margin: 0, fontSize: 13, color: "#9ca3af", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>No results for "{query}"</p>
            </div>
          ) : (
            Object.entries(grouped).map(([cat, catItems]) => (
              <div key={cat}>
                <div style={{ padding: "8px 16px 4px", fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{cat}</div>
                {catItems.map(item => {
                  const gIdx = flat.indexOf(item);
                  const isAct = activeIdx === gIdx;
                  return (
                    <div key={item.id} data-idx={gIdx} onClick={() => execute(item)} onMouseEnter={() => setActiveIdx(gIdx)}
                      style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 16px", cursor: "pointer", background: isAct ? "#f5f3ff" : "transparent", borderLeft: `2px solid ${isAct ? "#7c3aed" : "transparent"}`, transition: "background 0.1s" }}>
                      <span style={{ width: 32, height: 32, borderRadius: 8, background: isAct ? "#7c3aed" : "#f3f4f6", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "background 0.1s", color: isAct ? "#fff" : "#6b7280" }}>
                        {item.icon ?? <Hash size={14} />}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 600, color: isAct ? "#7c3aed" : "#0f172a", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{item.label}</div>
                        {item.description && <div style={{ fontSize: 11, color: "#9ca3af", fontFamily: "var(--font-geist-sans, system-ui)", marginTop: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.description}</div>}
                      </div>
                      <ArrowRight size={13} color={isAct ? "#7c3aed" : "#d1d5db"} />
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "8px 16px", borderTop: "1px solid #f9fafb", background: "#fafafa" }}>
          {([["↑↓","navigate"],["↵","open"],["esc","close"]] as const).map(([key, lbl]) => (
            <div key={key} style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <kbd style={{ fontSize: 10, padding: "2px 6px", background: "#f3f4f6", borderRadius: 5, color: "#6b7280", fontFamily: "var(--font-geist-mono, monospace)", border: "1px solid #e5e7eb" }}>{key}</kbd>
              <span style={{ fontSize: 10, color: "#9ca3af", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>{lbl}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
