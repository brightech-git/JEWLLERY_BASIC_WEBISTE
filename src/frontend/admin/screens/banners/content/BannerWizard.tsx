"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  ChevronUp,
  ChevronDown,
  X,
  ArrowRight,
  Monitor,
  Smartphone,
  ImageIcon,
} from "lucide-react";
import AdminGrid, { AdminGridSettings } from "@/frontend/admin/component/banner/BannerView/AdminGrid";
import AdminCategory, { AdminCategorySettings } from "@/frontend/admin/component/banner/BannerView/AdminCategory";
import GridBanner, { GridBannerItem } from "@/frontend/admin/component/banner/BannerTemplates/GridBanner";
import CategoryBanner, { Category } from "@/frontend/admin/component/banner/BannerTemplates/CategoryBanner";
import { LAYOUTS } from "@/frontend/admin/component/banner/BannerTemplates/GridLayout";
import {
  submitBanner,
  updateBanner,
  saveBannerDraft,
  getBannerById,
  BannerSubmitPayload,
  BannerImageMeta,
} from "../service/AdminBannerService"
import AdminSlider, { AdminSliderSettings } from "@/frontend/admin/component/banner/BannerView/AdminSlider";
import SliderBanner, { SliderSlide } from "@/frontend/admin/component/banner/BannerTemplates/SliderBanner";
import { useRouter } from "next/navigation";

// Images never go through /v2, they serve directly from domain
const API_BASE = process.env.IMAGE_URL || "https://vrajewels.com";
console.log(API_BASE, 'API_BASE')

function resolveImageUrl(path?: string | null) {
  if (!path) return "";
  if (path.startsWith("http") || path.startsWith("blob:")) return path;
  return `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

// --- AsyncStorage shim ---
const AsyncStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  setItem: async (key: string, value: string): Promise<void> => {
    try { localStorage.setItem(key, value); } catch { }
  },
};


const STORAGE_KEYS = {
  BANNER_TYPE: "bw_bannerType",
  GRID_SETTINGS: "bw_gridSettings",
  CATEGORY_SETTINGS: "bw_categorySettings",
  SLIDER_SETTINGS: "bw_sliderSettings",
  IMAGES: "bw_images",
  CURRENT_STEP: "bw_currentStep",
  MAX_REACHED: "bw_maxReached",
};

// â”€â”€â”€ Types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
type BannerType = "grid" | "category" | "slider" | null;
type Step = 1 | 2 | 3;

export interface ImageEntry {
  id: number;
  desktopUrl: string;
  desktopFileName?: string;
  mobileEnabled: boolean;
  mobileUrl: string;
  mobileFileName?: string;
  displayOrder: number;
  label: string;
  value: string;
}

function toServerPath(url: string): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("/uploads")) return url;
  const match = url.match(/\/uploads\/[^?#]+/);
  return match?.[0];
}

function toImageMeta(images: ImageEntry[]): BannerImageMeta[] {
  return images.map((img) => ({
    id: img.id,
    displayOrder: img.displayOrder,
    label: img.label,
    value: img.value,
    mobileEnabled: img.mobileEnabled,
    desktopFileName: img.desktopFileName ?? "",
    mobileFileName: img.mobileFileName ?? "",
    existingDesktopPath: toServerPath(img.desktopUrl),
    existingMobilePath: toServerPath(img.mobileUrl),
    isMobile: false
  }));
}

const globalFileMap = new Map<number, { desktop?: File; mobile?: File }>();

function migrateGridSettings(raw: Record<string, unknown>): AdminGridSettings {
  const s = raw as unknown as AdminGridSettings;
  return { ...s, header: String(raw.header ?? raw.headerTitle ?? s.header ?? "Grid Banner") ,headerAlign :s.headerAlign ,desktopHeight:s.desktopHeight ,mobileHeight:s.mobileHeight ,tabletHeight:s.tabletHeight };
}

function migrateCategorySettings(raw: Record<string, unknown>): AdminCategorySettings {
  return {
    ...(raw as unknown as AdminCategorySettings),
    header: String(raw.header ?? raw.headerTitle ?? "Shop by Category"),
    gradientEnabled: Boolean(raw.gradientEnabled ?? raw.gradOn ?? false),
    gradientColor1: String(raw.gradientColor1 ?? raw.gradC1 ?? "#667eea"),
    gradientColor2: String(raw.gradientColor2 ?? raw.gradC2 ?? "#764ba2"),
    gradientAngle: Number(raw.gradientAngle ?? raw.gradAngle ?? 90),
    desktopHeight: Number(raw.desktopHeight ?? raw.cardHeightDesktop ?? 300),
    tabletHeight: Number(raw.tabletHeight ?? raw.cardHeightTablet ?? 250),
    mobileHeight: Number(raw.mobileHeight ?? raw.cardHeightMobile ?? 200),
  };
}

function migrateSliderSettings(raw: Record<string, unknown>): AdminSliderSettings {
  const s = raw as unknown as AdminSliderSettings;
  return { ...s, header: String(raw.header ?? raw.headerText ?? s.header ?? "") };
}




const STEPS = [
  { id: 1 as Step, label: "Type", icon: "1" },
  { id: 2 as Step, label: "Settings", icon: "2" },
  { id: 3 as Step, label: "Value Confirm", icon: "3" },
];

function Breadcrumb({ current, maxReached, onChange }: {
  current: Step; maxReached: Step; onChange: (s: Step) => void;
}) {
  return (
    <nav style={{
      display: "flex", alignItems: "center", gap: 0, padding: "0 20px", height: 48,
      background: "#fff", borderBottom: "1px solid #e9eaec", zIndex: 20, flexShrink: 0,
    }}>
      {STEPS.map((step, idx) => {
        const done = step.id < current;
        const active = step.id === current;
        const reachable = step.id <= maxReached;
        return (
          <div key={step.id} style={{ display: "flex", alignItems: "center" }}>
            {idx > 0 && (
              <svg width="16" height="16" viewBox="0 0 16 16" style={{ margin: "0 2px", flexShrink: 0 }}>
                <path d="M5.5 3l5 5-5 5" stroke="#d1d5db" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            <button
              onClick={() => reachable && onChange(step.id)}
              disabled={!reachable}
              style={{
                display: "flex", alignItems: "center", gap: 7, padding: "5px 10px",
                borderRadius: 20, border: active ? "1.5px solid #0d9488" : "1.5px solid transparent",
                background: active ? "#f0fdfa" : "transparent",
                cursor: reachable ? "pointer" : "default", outline: "none", transition: "all 0.18s",
              }}
            >
              <span style={{
                width: 22, height: 22, borderRadius: "50%", display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: 11, fontWeight: 700, flexShrink: 0,
                background: done ? "#0d9488" : active ? "#0d9488" : "#e5e7eb",
                color: done || active ? "#fff" : "#9ca3af", transition: "all 0.18s",
              }}>
                {done ? (
                  <svg width="11" height="11" viewBox="0 0 11 11">
                    <path d="M2 5.5l2.5 2.5 4.5-4.5" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : step.id}
              </span>
              <span style={{
                fontSize: 12, fontWeight: active ? 700 : done ? 500 : 400,
                color: active ? "#0d9488" : done ? "#374151" : "#9ca3af",
                whiteSpace: "nowrap",
              }}>
                {step.label}
              </span>
            </button>
          </div>
        );
      })}
      <span style={{ marginLeft: "auto", fontSize: 10, color: "#9ca3af", fontFamily: "monospace" }}>
        {current} / 3
      </span>
    </nav>
  );
}

// â”€â”€â”€ STEP 1: Type Selection â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const BANNER_TYPES = [
  {
    id: "grid" as const,
    name: "Grid Banner",
    description: "Multi-image collage with customisable asymmetric and symmetric grid layouts — supports 1 to 6 images.",
    badge: "Up to 6 images",
    preview: (
      <svg viewBox="0 0 88 60" width={88} height={60}>
        <rect x="0" y="0" width="38" height="60" rx="4" fill="#99f6e4" />
        <rect x="42" y="0" width="46" height="28" rx="4" fill="#5eead4" />
        <rect x="42" y="32" width="46" height="28" rx="4" fill="#2dd4bf" />
      </svg>
    ),
    color: "#0d9488", light: "#f0fdfa", ring: "#99f6e480",
  },
  {
    id: "category" as const,
    name: "Category Banner",
    description: "Infinite-scroll horizontal strip with images and labels — ideal for category navigation.",
    badge: "Infinite scroll",
    preview: (
      <svg viewBox="0 0 88 60" width={88} height={60}>
        <rect x="0" y="10" width="19" height="40" rx="4" fill="#a5f3fc" />
        <rect x="23" y="10" width="19" height="40" rx="4" fill="#67e8f9" />
        <rect x="46" y="10" width="19" height="40" rx="4" fill="#22d3ee" />
        <rect x="69" y="10" width="19" height="40" rx="4" fill="#06b6d4" />
      </svg>
    ),
    color: "#0891b2", light: "#ecfeff", ring: "#a5f3fc80",
  },
  {
    id: "slider" as const,
    name: "Slider Banner",
    description: "Image carousel with automatic sliding and navigation controls.",
    badge: "Image Slider",
    preview: (
      <svg viewBox="0 0 80 56" width={80} height={56} style={{ display: "block" }}>
        <rect x="4" y="8" width="72" height="40" rx="4" fill="#fbbf24" />
        <polygon points="10,28 15,23 15,33" fill="#ffffff" />
        <polygon points="70,23 75,28 70,33" fill="#ffffff" />
        <circle cx="34" cy="46" r="2" fill="#ffffff" />
        <circle cx="40" cy="46" r="2" fill="#ffffff" />
        <circle cx="46" cy="46" r="2" fill="#ffffff" />
      </svg>
    ),
    color: "#d97706", light: "#fffbeb", ring: "#fde68a80",
  },
];

function StepType({ selected, onSelect, onNext }: {
  selected: BannerType; onSelect: (t: BannerType) => void; onNext: () => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1, padding: "32px 24px" }}>
      <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#9ca3af", marginBottom: 6 }}>Step 1</p>
      <h1 style={{ fontSize: 24, fontWeight: 800, color: "#111827", marginBottom: 6, textAlign: "center" }}>Choose Banner Type</h1>
      <p style={{ fontSize: 13, color: "#6b7280", marginBottom: 36, textAlign: "center", maxWidth: 400 }}>
        Select the type of banner. Configure layout and add images in the next steps.
      </p>
      <div style={{ display: "flex", gap: 20, flexWrap: "wrap", justifyContent: "center", width: "100%"}}>
        {BANNER_TYPES.map((type) => {
          const active = selected === type.id;
          return (
            <button key={type.id} onClick={() => onSelect(type.id)}
              style={{
                flex: "1 1 260px", maxWidth: 300, padding: "26px 22px", borderRadius: 14,
                border: `2px solid ${active ? type.color : "#e5e7eb"}`,
                background: active ? type.light : "#fff", cursor: "pointer", textAlign: "left",
                transition: "all 0.2s", outline: "none", position: "relative",
                boxShadow: active ? `0 0 0 4px ${type.ring}` : "0 1px 4px rgba(0,0,0,0.06)",
              }}>
              {active && (
                <span style={{ position: "absolute", top: 12, right: 12, width: 20, height: 20, borderRadius: "50%", background: type.color, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <svg width="10" height="10" viewBox="0 0 11 11"><path d="M2 5.5l2.5 2.5 4.5-4.5" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </span>
              )}
              <div style={{ marginBottom: 14 }}>{type.preview}</div>
              <span style={{
                display: "inline-block", fontSize: 9, fontWeight: 700, padding: "2px 8px",
                borderRadius: 20, marginBottom: 8, letterSpacing: "0.06em", textTransform: "uppercase",
                background: active ? type.color : "#f3f4f6", color: active ? "#fff" : "#6b7280", transition: "all 0.2s",
              }}>{type.badge}</span>
              <h2 style={{ fontSize: 15, fontWeight: 700, color: "#111827", marginBottom: 5 }}>{type.name}</h2>
              <p style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.6, margin: 0 }}>{type.description}</p>
            </button>
          );
        })}
      </div>
      <button onClick={onNext} disabled={!selected}
        style={{
          display: "flex",
          alignItems: "center", 
          gap: 4,
          marginTop: 36, 
          padding: "11px 36px",
           borderRadius: 10, 
           border: "none",
          background: selected ? "#0d9488" : "#e5e7eb",
          color: selected ? "#fff" : "#9ca3af",
          fontSize: 13, 
          fontWeight: 700, 
          cursor: selected ? "pointer" : "not-allowed",
          transition: "all 0.18s", 
          letterSpacing: "0.04em",
        }}>
        Continue to Settings <ArrowRight size={14} style={{ marginLeft: 4, verticalAlign: "middle" }} />
      </button>
    </div>
  );
}

// â”€â”€â”€ Resizable Divider â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function ResizableDivider({ onDrag }: { onDrag: (dx: number) => void }) {
  const dragging = useRef(false);
  const lastX = useRef(0);

  const onMouseDown = (e: React.MouseEvent) => {
    dragging.current = true;
    lastX.current = e.clientX;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - lastX.current;
      lastX.current = e.clientX;
      onDrag(dx);
    };
    const onUp = () => {
      dragging.current = false;
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [onDrag]);

  return (
    <div
      onMouseDown={onMouseDown}
      style={{
        width: 6, flexShrink: 0, background: "#e9eaec", cursor: "col-resize",
        position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
        transition: "background 0.15s",
      }}
      onMouseEnter={e => (e.currentTarget.style.background = "#0d9488")}
      onMouseLeave={e => (e.currentTarget.style.background = "#e9eaec")}
    >
      <div style={{ width: 2, height: 32, borderRadius: 2, background: "rgba(255,255,255,0.6)" }} />
    </div>
  );
}

// â”€â”€â”€ STEP 2: Settings â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function StepSettings({ bannerType, gridSettings, categorySettings, sliderSettings, onSettingsChange, onNext }: {
  bannerType: BannerType;
  gridSettings: AdminGridSettings | null;
  categorySettings: AdminCategorySettings | null;
  sliderSettings: AdminSliderSettings | null;
  onSettingsChange: (s: AdminGridSettings | AdminCategorySettings | AdminSliderSettings) => void;
  onNext: () => void;
}) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", position: "relative" }}>
      <div style={{ flex: 1, overflow: "hidden", minHeight: 0 }}>
        {bannerType === "grid" && (
          <AdminGrid
            onSettingsChange={onSettingsChange}
            initialSettings={gridSettings ?? undefined}
          />
        )}
        {bannerType === "category" && (
          <AdminCategory
            onSettingsChange={onSettingsChange}
            initialSettings={categorySettings ?? undefined}
          />
        )}
        {bannerType === "slider" && (
          <AdminSlider
            onSettingsChange={onSettingsChange}
            initialSettings={sliderSettings ?? undefined}
          />
        )}
      </div>
      <div style={{ position: "absolute", bottom: 16, right: 20, zIndex: 30 }}>
        <button onClick={onNext} style={{
          padding: "10px 26px", borderRadius: 9, border: "none",
          background: "#0d9488", color: "#fff", fontSize: 12, fontWeight: 700,
          cursor: "pointer", letterSpacing: "0.04em",
          boxShadow: "0 4px 16px rgba(13,148,136,0.4)",
          display:"flex", alignItems: "center", gap: "2"
        }}>
          Continue to Value Confirm <ArrowRight size={14} style={{ marginLeft: 4, verticalAlign: "middle" }} />
        </button>
      </div>
    </div>
  );
}


function ImageDetailModal({ entry, onClose, onSave }: {
  entry: ImageEntry;
  onClose: () => void;
  onSave: (updated: ImageEntry, desktopFile?: File, mobileFile?: File) => void;
}) {
  const [draft, setDraft] = useState<ImageEntry>({ ...entry });
  const [desktopFile, setDesktopFile] = useState<File | undefined>();
  const [mobileFile, setMobileFile] = useState<File | undefined>();
  const desktopRef = useRef<HTMLInputElement>(null);
  const mobileRef = useRef<HTMLInputElement>(null);

  const handleFile = (field: "desktop" | "mobile", files: FileList | null) => {
    if (!files?.[0]) return;
    const file = files[0];
    const url = URL.createObjectURL(file);
    if (field === "desktop") {
      setDraft(d => ({ ...d, desktopUrl: url, desktopFileName: file.name }));
      setDesktopFile(file);
    } else {
      setDraft(d => ({ ...d, mobileUrl: url, mobileFileName: file.name }));
      setMobileFile(file);
    }
  };

  const inputStyle: React.CSSProperties = {
    fontSize: 12, padding: "7px 10px", borderRadius: 7, border: "1px solid #e5e7eb",
    outline: "none", background: "#fafafa", width: "100%", boxSizing: "border-box",
    color: "#111827",
  };
  const labelStyle: React.CSSProperties = {
    fontSize: 11, fontWeight: 600, color: "#6b7280", display: "block", marginBottom: 4,
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center",
      backdropFilter: "blur(2px)",
    }} onClick={onClose}>
      <div style={{
        background: "#fff", borderRadius: 16, width: 560, maxWidth: "95vw",
        maxHeight: "90vh", overflow: "auto",
        boxShadow: "0 20px 60px rgba(0,0,0,0.25)",
        animation: "modalIn 0.2s ease",
      }} onClick={e => e.stopPropagation()}>
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "16px 20px", borderBottom: "1px solid #f3f4f6",
        }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: "#111827", margin: 0 }}>Edit Image Entry</h3>
            <p style={{ fontSize: 11, color: "#9ca3af", margin: "2px 0 0" }}>#{entry.displayOrder} — {entry.label || "Untitled"}</p>
          </div>
          <button onClick={onClose} style={{
            background: "none", border: "none", cursor: "pointer",
            color: "#9ca3af", lineHeight: 1, padding: 4, display: "flex", alignItems: "center",
          }}><X size={20} /></button>
        </div>
        <div style={{ padding: "20px" }}>
          <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
            <div style={{ flex: 1 }}>
              <span style={labelStyle}>Desktop Image *</span>
              <div onClick={() => desktopRef.current?.click()}
                style={{
                  width: "100%", height: 140, borderRadius: 10, overflow: "hidden",
                  border: `2px dashed ${draft.desktopUrl ? "#0d9488" : "#d1d5db"}`,
                  background: draft.desktopUrl ? "transparent" : "#f9fafb",
                  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                  position: "relative",
                }}>
                {draft.desktopUrl ? (
                  <>
                    <img src={draft.desktopUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="" />
                    <div style={{
                      position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      opacity: 0, transition: "opacity 0.2s",
                    }}
                      onMouseEnter={e => (e.currentTarget.style.opacity = "1")}
                      onMouseLeave={e => (e.currentTarget.style.opacity = "0")}
                    >
                      <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>Click to change</span>
                    </div>
                  </>
                ) : (
                  <div style={{ textAlign: "center", color: "#9ca3af" }}>
                    <ImageIcon size={28} strokeWidth={1.5} />
                    <div style={{ fontSize: 11, marginTop: 4 }}>Click to upload</div>
                  </div>
                )}
              </div>
              <input ref={desktopRef} type="file" accept="image/*" style={{ display: "none" }}
                onChange={e => handleFile("desktop", e.target.files)} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={labelStyle}>Mobile Image</span>
                <button onClick={() => setDraft(d => ({ ...d, mobileEnabled: !d.mobileEnabled }))}
                  style={{
                    padding: "2px 10px", borderRadius: 20, border: "1px solid",
                    borderColor: draft.mobileEnabled ? "#0d9488" : "#d1d5db",
                    background: draft.mobileEnabled ? "#f0fdfa" : "#f9fafb",
                    color: draft.mobileEnabled ? "#0d9488" : "#9ca3af",
                    fontSize: 9, fontWeight: 700, cursor: "pointer",
                  }}>
                  {draft.mobileEnabled ? "ON" : "OFF"}
                </button>
              </div>
              {draft.mobileEnabled ? (
                <>
                  <div onClick={() => mobileRef.current?.click()}
                    style={{
                      width: "100%", height: 140, borderRadius: 10, overflow: "hidden",
                      border: `2px dashed ${draft.mobileUrl ? "#0891b2" : "#d1d5db"}`,
                      background: draft.mobileUrl ? "transparent" : "#f9fafb",
                      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                      position: "relative",
                    }}>
                    {draft.mobileUrl ? (
                      <>
                        <img src={draft.mobileUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="" />
                        <div style={{
                          position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          opacity: 0, transition: "opacity 0.2s",
                        }}
                          onMouseEnter={e => (e.currentTarget.style.opacity = "1")}
                          onMouseLeave={e => (e.currentTarget.style.opacity = "0")}
                        >
                          <span style={{ color: "#fff", fontSize: 11, fontWeight: 700 }}>Click to change</span>
                        </div>
                      </>
                    ) : (
                      <div style={{ textAlign: "center", color: "#9ca3af" }}>
                        <Smartphone size={28} strokeWidth={1.5} />
                        <div style={{ fontSize: 11, marginTop: 4 }}>Click to upload</div>
                      </div>
                    )}
                  </div>
                  <input ref={mobileRef} type="file" accept="image/*" style={{ display: "none" }}
                    onChange={e => handleFile("mobile", e.target.files)} />
                </>
              ) : (
                <div style={{
                  height: 140, borderRadius: 10, background: "#f3f4f6",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  border: "2px dashed #e5e7eb",
                }}>
                  <span style={{ fontSize: 11, color: "#d1d5db" }}>Mobile disabled</span>
                </div>
              )}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div>
              <label style={labelStyle}>Description / Label</label>
              <input type="text" value={draft.label}
                onChange={e => setDraft(d => ({ ...d, label: e.target.value }))}
                placeholder="e.g. Summer Sale" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Value (link / key) *</label>
              <input type="text" value={draft.value}
                onChange={e => setDraft(d => ({ ...d, value: e.target.value }))}
                placeholder="e.g. /category/summer or SUMMER_SALE" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Display Order</label>
              <input type="number" value={draft.displayOrder}
                onChange={e => setDraft(d => ({ ...d, displayOrder: Number(e.target.value) }))}
                style={{ ...inputStyle, width: 120 }} />
            </div>
          </div>
        </div>
        <div style={{
          display: "flex", gap: 10, padding: "14px 20px",
          borderTop: "1px solid #f3f4f6", justifyContent: "flex-end",
        }}>
          <button onClick={onClose} style={{
            padding: "8px 20px", borderRadius: 8, border: "1.5px solid #e5e7eb",
            background: "#fff", color: "#374151", fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}>Cancel</button>
          <button
            onClick={() => { onSave(draft, desktopFile, mobileFile); onClose(); }}
            style={{
              padding: "8px 24px", borderRadius: 8, border: "none",
              background: "#0d9488", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer",
              boxShadow: "0 2px 10px rgba(13,148,136,0.35)",
            }}>
            Save Changes
          </button>
        </div>
      </div>
      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.96) translateY(8px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}

// â”€â”€â”€ Image Entry Form â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function ImageEntryForm({ entry, onChange }: {
  entry: ImageEntry;
  onChange: (updated: ImageEntry, desktopFile?: File, mobileFile?: File) => void;
}) {
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (field: "desktop" | "mobile", files: FileList | null) => {
    if (!files || !files[0]) return;
    const file = files[0];
    const url = URL.createObjectURL(file);
    if (field === "desktop") {
      onChange({ ...entry, desktopUrl: url, desktopFileName: file.name }, file, undefined);
    } else {
      onChange({ ...entry, mobileUrl: url, mobileFileName: file.name }, undefined, file);
    }
  };

  const inputStyle: React.CSSProperties = {
    fontSize: 11, padding: "4px 8px", borderRadius: 6, border: "1px solid #e5e7eb",
    outline: "none", background: "#fafafa", width: "100%", boxSizing: "border-box",
  };
  const labelStyle: React.CSSProperties = {
    fontSize: 10, fontWeight: 600, color: "#6b7280", display: "block", marginBottom: 3,
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div>
        <span style={labelStyle}>Desktop Image *</span>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <input ref={desktopInputRef} type="file" accept="image/*" style={{ display: "none" }}
            onChange={e => handleFile("desktop", e.target.files)} />
          <div onClick={() => desktopInputRef.current?.click()}
            style={{
              width: 52, height: 38, borderRadius: 6, overflow: "hidden", flexShrink: 0,
              background: entry.desktopUrl ? "transparent" : "#f3f4f6",
              border: `1.5px dashed ${entry.desktopUrl ? "#0d9488" : "#d1d5db"}`,
              cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
            }}>
            {entry.desktopUrl
              ? <img src={entry.desktopUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="" />
              : <span style={{ fontSize: 18, color: "#9ca3af" }}>+</span>}
          </div>
          <input type="text" value={entry.desktopFileName ?? entry.desktopUrl} readOnly
            placeholder="Click thumbnail to upload"
            style={{ ...inputStyle, flex: 1, fontSize: 10, color: "#6b7280" }} />
        </div>
      </div>
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <span style={labelStyle}>Mobile Image</span>
          <button onClick={() => onChange({ ...entry, mobileEnabled: !entry.mobileEnabled })}
            style={{
              padding: "2px 10px", borderRadius: 20, border: "1px solid",
              borderColor: entry.mobileEnabled ? "#0d9488" : "#d1d5db",
              background: entry.mobileEnabled ? "#f0fdfa" : "#f9fafb",
              color: entry.mobileEnabled ? "#0d9488" : "#9ca3af",
              fontSize: 9, fontWeight: 700, cursor: "pointer",
            }}>
            {entry.mobileEnabled ? "ON" : "OFF"}
          </button>
        </div>
        {entry.mobileEnabled && (
          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input ref={mobileInputRef} type="file" accept="image/*" style={{ display: "none" }}
              onChange={e => handleFile("mobile", e.target.files)} />
            <div onClick={() => mobileInputRef.current?.click()}
              style={{
                width: 52, height: 38, borderRadius: 6, overflow: "hidden", flexShrink: 0,
                background: entry.mobileUrl ? "transparent" : "#f3f4f6",
                border: `1.5px dashed ${entry.mobileUrl ? "#0d9488" : "#d1d5db"}`,
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}>
              {entry.mobileUrl
                ? <img src={entry.mobileUrl} style={{ width: "100%", height: "100%", objectFit: "cover" }} alt="" />
                : <span style={{ fontSize: 18, color: "#9ca3af" }}>+</span>}
            </div>
            <input type="text" value={entry.mobileFileName ?? entry.mobileUrl} readOnly
              placeholder="Click thumbnail to upload"
              style={{ ...inputStyle, flex: 1, fontSize: 10, color: "#6b7280" }} />
          </div>
        )}
      </div>
      <div>
        <span style={labelStyle}>Description / Label</span>
        <input type="text" value={entry.label}
          onChange={e => onChange({ ...entry, label: e.target.value })}
          placeholder="e.g. Summer Sale" style={{ ...inputStyle }} />
      </div>
      <div>
        <span style={labelStyle}>Value (link / key) *</span>
        <input type="text" value={entry.value}
          onChange={e => onChange({ ...entry, value: e.target.value })}
          placeholder="e.g. /category/summer or SUMMER_SALE"
          style={{ ...inputStyle }} />
      </div>
      <div>
        <span style={labelStyle}>Display Order</span>
        <input type="number" value={entry.displayOrder}
          onChange={e => onChange({ ...entry, displayOrder: Number(e.target.value) })}
          style={{ ...inputStyle }} />
      </div>
    </div>
  );
}

// â”€â”€â”€ STEP 3: Image Manager â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function StepImages({ bannerType, gridSettings, categorySettings, sliderSettings, images, onImagesChange, editBannerId }: {
  bannerType: BannerType;
  gridSettings: AdminGridSettings | null;
  categorySettings: AdminCategorySettings | null;
  sliderSettings: AdminSliderSettings | null;
  images: ImageEntry[];
  onImagesChange: (imgs: ImageEntry[]) => void;
  editBannerId?: number | null;
}) {
  const router =useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [leftWidth, setLeftWidth] = useState<number | null>(null);

  const [draft, setDraft] = useState<ImageEntry>({
    id: Date.now(), desktopUrl: "", mobileEnabled: false, mobileUrl: "",
    displayOrder: images.length + 1, label: "", value: "",
  });
  const [draftFiles, setDraftFiles] = useState<{ desktop?: File; mobile?: File }>({});
  const [previewViewport, setPreviewViewport] = useState<"desktop" | "mobile">("desktop");
  const [submitState, setSubmitState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [submitMessage, setSubmitMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [editingEntry, setEditingEntry] = useState<ImageEntry | null>(null);
  const [publishedBannerId, setPublishedBannerId] = useState<number | string | null>(editBannerId ?? null);

  useEffect(() => {
    if (editBannerId) setPublishedBannerId(editBannerId);
  }, [editBannerId]);

  const handleDrag = useCallback((dx: number) => {
    if (!containerRef.current) return;
    const total = containerRef.current.offsetWidth;
    const current = leftWidth ?? 320;
    const next = Math.min(Math.max(current + dx, 260), total - 300);
    setLeftWidth(next);
  }, [leftWidth]);

  const maxImages = bannerType === "grid"
    ? (gridSettings ? LAYOUTS[(gridSettings as AdminGridSettings).desktopLayout]?.slots ?? 6 : 6)
    : 20;

  const handleDraftChange = (updated: ImageEntry, desktopFile?: File, mobileFile?: File) => {
    setDraft(updated);
    setDraftFiles(prev => ({
      desktop: desktopFile ?? prev.desktop,
      mobile: mobileFile ?? prev.mobile,
    }));
  };

  const handleAdd = () => {
    if (!draft.desktopUrl || images.length >= maxImages) return;
    const id = Date.now();
    const newEntry = { ...draft, id };
    globalFileMap.set(id, { desktop: draftFiles.desktop, mobile: draftFiles.mobile });
    const sorted = [...images, newEntry].sort((a, b) => a.displayOrder - b.displayOrder);
    onImagesChange(sorted);
    setDraft({
      id: Date.now(), desktopUrl: "", mobileEnabled: false, mobileUrl: "",
      displayOrder: images.length + 2, label: "", value: "",
    });
    setDraftFiles({});
  };

  const removeImage = (id: number) => {
    globalFileMap.delete(id);
    onImagesChange(images.filter(img => img.id !== id));
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const arr = [...images];
    const to = idx + dir;
    if (to < 0 || to >= arr.length) return;
    [arr[idx], arr[to]] = [arr[to], arr[idx]];
    arr.forEach((img, i) => { img.displayOrder = i + 1; });
    onImagesChange(arr);
  };

  const handleModalSave = (updated: ImageEntry, desktopFile?: File, mobileFile?: File) => {
    const existing = globalFileMap.get(updated.id) ?? {};
    globalFileMap.set(updated.id, {
      desktop: desktopFile ?? existing.desktop,
      mobile: mobileFile ?? existing.mobile,
    });
    const sorted = images.map(img => img.id === updated.id ? updated : img)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    sorted.forEach((img, i) => { img.displayOrder = i + 1; });
    onImagesChange(sorted);
  };

  // âœ… FIX 3: buildPayload now correctly picks sliderSettings for slider type
  const buildPayload = (): BannerSubmitPayload => ({
    bannerType: bannerType as "grid" | "category" | "slider",
    settings: (
      bannerType === "grid" ? gridSettings :
        bannerType === "category" ? categorySettings :
          sliderSettings
    ) as AdminGridSettings | AdminCategorySettings | AdminSliderSettings,
    images: toImageMeta(images),
    fileMap: globalFileMap,
  });

  const handlePublish = async () => {
    setSubmitState("loading");
    setFieldErrors({});
    setSubmitMessage("");
    const payload = buildPayload();
    const result = publishedBannerId
      ? await updateBanner(publishedBannerId, payload, true)
      : await submitBanner(payload);
    if (result.success) {
      setSubmitState("success");
      setSubmitMessage(publishedBannerId ? "Banner updated successfully!" : "Banner published successfully!");
      setTimeout(()=>router.push('/admin/dashboard/banner'),1000)
      const returned = result.data as any;
      if (returned?.id && !publishedBannerId) setPublishedBannerId(returned.id);
    } else {
      setSubmitState("error");
      setSubmitMessage(result.error);
      if (result.fieldErrors) setFieldErrors(result.fieldErrors);
    }
  };

  // const handleSaveDraft = async () => {
  //   const settings = (
  //     bannerType === "grid" ? gridSettings :
  //       bannerType === "category" ? categorySettings :
  //         sliderSettings
  //   ) as AdminGridSettings | AdminCategorySettings | AdminSliderSettings;
  //   await saveBannerDraft(bannerType as "grid" | "category" | "slider", settings, toImageMeta(images));
  // };

  const gs = gridSettings as AdminGridSettings | null;
  const cs = categorySettings as AdminCategorySettings | null;
  const ss = sliderSettings as AdminSliderSettings | null;

  const gridItems: GridBannerItem[] = images.map(img => ({
    id: img.id,
    image: previewViewport === "mobile" && img.mobileEnabled && img.mobileUrl ? img.mobileUrl : img.desktopUrl,
  }));
  const categoryItems: Category[] = images.map((img, i) => ({
    id: img.id,
    title: img.label || `Image ${i + 1}`,
    image: previewViewport === "mobile" && img.mobileEnabled && img.mobileUrl ? img.mobileUrl : img.desktopUrl,
  }));
  // âœ… FIX 4 (part 1): slider slides built from images
  const sliderSlides: SliderSlide[] = images.map(img => ({
    id: img.id,
    desktopImage: img.desktopUrl,
    mobileImage: img.mobileEnabled && img.mobileUrl ? img.mobileUrl : undefined,
    alt: img.label,
  }));

  const canPreview = images.length > 0;

  return (
    <>
      {editingEntry && (
        <ImageDetailModal
          entry={editingEntry}
          onClose={() => setEditingEntry(null)}
          onSave={handleModalSave}
        />
      )}

      <div ref={containerRef} style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Left panel */}
        <div style={{
          width: leftWidth ?? 320, flexShrink: 0, display: "flex", flexDirection: "column",
          borderRight: "1px solid #e9eaec", background: "#fff", overflow: "hidden", minWidth: 260,
        }}>
          <div style={{ padding: "12px 16px 8px", borderBottom: "1px solid #f3f4f6", flexShrink: 0 }}>
            <p style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#9ca3af", marginBottom: 2 }}>Step 3 — Value Confirm</p>
            <h2 style={{ fontSize: 14, fontWeight: 800, color: "#111827", margin: 0 }}>Add Images</h2>
            <p style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>
              {images.length} / {maxImages} images · Click any image to edit
            </p>
            {publishedBannerId && (
              <div style={{ marginTop: 4, padding: "3px 8px", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 6, fontSize: 10, color: "#92400e" }}>
                Edit mode - ID: {publishedBannerId}
              </div>
            )}
            {Object.keys(fieldErrors).length > 0 && (
              <div style={{ marginTop: 6, padding: "6px 8px", background: "#fef2f2", borderRadius: 6, border: "1px solid #fecaca" }}>
                {Object.values(fieldErrors).map((e, i) => (
                  <p key={i} style={{ fontSize: 10, color: "#dc2626", margin: "1px 0" }}>• {e}</p>
                ))}
              </div>
            )}
          </div>

          <div style={{ padding: "12px 16px", borderBottom: "1px solid #f3f4f6", flexShrink: 0, overflowY: "auto", maxHeight: 340 }}>
            <ImageEntryForm entry={draft} onChange={handleDraftChange} />
            <button
              onClick={handleAdd}
              disabled={!draft.desktopUrl || images.length >= maxImages}
              style={{
                marginTop: 10, width: "100%", padding: "8px 0", borderRadius: 8, border: "none",
                background: draft.desktopUrl && images.length < maxImages ? "#0d9488" : "#e5e7eb",
                color: draft.desktopUrl && images.length < maxImages ? "#fff" : "#9ca3af",
                fontSize: 12, fontWeight: 700, cursor: draft.desktopUrl ? "pointer" : "not-allowed",
              }}>
              + Add Image
            </button>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
            {images.length === 0 && (
              <div style={{ padding: "24px 16px", textAlign: "center", color: "#9ca3af", fontSize: 12 }}>
                No images yet. Fill the form above and click Add.
              </div>
            )}
            {images.map((img, idx) => (
              <div key={img.id} onClick={() => setEditingEntry(img)}
                style={{
                  display: "flex", alignItems: "center", gap: 8, padding: "8px 12px",
                  borderBottom: "1px solid #f9fafb", background: "#fff", cursor: "pointer",
                  transition: "background 0.15s",
                }}
                onMouseEnter={e => (e.currentTarget.style.background = "#f0fdfa")}
                onMouseLeave={e => (e.currentTarget.style.background = "#fff")}
              >
                <div style={{
                  width: 44, height: 44, borderRadius: 7, overflow: "hidden", flexShrink: 0,
                  background: "#f3f4f6", position: "relative", border: "1.5px solid #e5e7eb",
                }}>
                  {img.desktopUrl && (
                    <img src={img.desktopUrl} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    #{img.displayOrder} {img.label || `Image ${idx + 1}`}
                  </div>
                  <div style={{ fontSize: 10, color: "#9ca3af", display: "flex", alignItems: "center", gap: 4 }}>
                    {img.value ? (
                      <>
                        <ArrowRight size={10} /> {img.value}
                      </>
                    ) : (
                      "no value"
                    )}
                    · {img.mobileEnabled ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 2 }}>
                        <Smartphone size={10} /> Mobile set
                      </span>
                    ) : "Desktop only"}
                  </div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                  <button onClick={e => { e.stopPropagation(); moveImage(idx, -1); }} disabled={idx === 0}
                    style={{ background: "none", border: "none", cursor: idx === 0 ? "default" : "pointer", color: "#9ca3af", padding: 1, lineHeight: 1, display: "flex" }}>
                    <ChevronUp size={14} />
                  </button>
                  <button onClick={e => { e.stopPropagation(); moveImage(idx, 1); }} disabled={idx === images.length - 1}
                    style={{ background: "none", border: "none", cursor: idx === images.length - 1 ? "default" : "pointer", color: "#9ca3af", padding: 1, lineHeight: 1, display: "flex" }}>
                    <ChevronDown size={14} />
                  </button>
                </div>
                <button onClick={e => { e.stopPropagation(); removeImage(img.id); }}
                  style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", padding: 2, lineHeight: 1, display: "flex" }}>
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>

          <div style={{ padding: "10px 12px", borderTop: "1px solid #f3f4f6", display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
            {submitState === "success" && (
              <div style={{ padding: "6px 10px", background: "#f0fdfa", border: "1px solid #99f6e4", borderRadius: 6, fontSize: 11, color: "#0d9488", fontWeight: 600 }}>
                {submitMessage}
              </div>
            )}
            {submitState === "error" && (
              <div style={{ padding: "6px 10px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 6, fontSize: 11, color: "#dc2626" }}>
                Error: {submitMessage}
              </div>
            )}
            <div style={{ display: "flex", gap: 8 }}>
              {/* <button onClick={handleSaveDraft} style={{
                flex: 1, padding: "8px 0", borderRadius: 8, border: "1.5px solid #e5e7eb",
                background: "#fff", color: "#374151", fontSize: 11, fontWeight: 600, cursor: "pointer",
              }}>Save Draft</button> */}
              <button
                onClick={handlePublish}
                disabled={images.length === 0 || submitState === "loading"}
                style={{
                  flex: 2, padding: "8px 0", borderRadius: 8, border: "none",
                  background: images.length > 0 ? "#0d9488" : "#e5e7eb",
                  color: images.length > 0 ? "#fff" : "#9ca3af",
                  fontSize: 11, fontWeight: 700,
                  cursor: images.length > 0 && submitState !== "loading" ? "pointer" : "not-allowed",
                  boxShadow: images.length > 0 ? "0 2px 10px rgba(13,148,136,0.35)" : "none",
                }}>
                {submitState === "loading"
                  ? "Saving..."
                  : publishedBannerId ? "Update Banner" : "Publish Banner"}
              </button>
            </div>
          </div>
        </div>

        <ResizableDivider onDrag={handleDrag} />

        {/* Right: Preview */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "#dde1e9", minWidth: 300 }}>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "0 16px", height: 40, background: "#fff",
            borderBottom: "1px solid #e9eaec", flexShrink: 0,
          }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: "#374151" }}>Live Preview</span>
            <div style={{ display: "flex", gap: 6 }}>
              {(["desktop", "mobile"] as const).map(v => (
                <button key={v} onClick={() => setPreviewViewport(v)}
                  style={{
                    padding: "3px 10px", borderRadius: 6, border: "1px solid",
                    borderColor: previewViewport === v ? "#0d9488" : "#e5e7eb",
                    background: previewViewport === v ? "#f0fdfa" : "#fff",
                    color: previewViewport === v ? "#0d9488" : "#6b7280",
                    fontSize: 10, fontWeight: 600, cursor: "pointer",
                  }}>
                  {v === "desktop" ? (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Monitor size={12} /> Desktop
                    </span>
                  ) : (
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <Smartphone size={12} /> Mobile
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div style={{ flex: 1, overflowY: "auto", overflowX: "auto", display: "flex", justifyContent: "center", padding: "24px 16px" }}>
            {!canPreview ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, color: "#9ca3af", width: "100%" }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="3" width="18" height="18" rx="3" stroke="#d1d5db" strokeWidth="1.5" />
                  <path d="M3 9h18M9 21V9" stroke="#d1d5db" strokeWidth="1.5" />
                </svg>
                <p style={{ fontSize: 13, fontWeight: 500, margin: 0 }}>Add at least 1 image to preview</p>
              </div>
            ) : (
              <div style={{
                width: previewViewport === "mobile" ? 375 : "100%",
                maxWidth: "100%", transition: "width 0.3s ease",
                background: "#fff", borderRadius: 16,
                boxShadow: "0 4px 24px rgba(0,0,0,0.10)", overflow: "hidden",
              }}>
                {bannerType === "grid" && gs && (
                  <GridBanner
                    items={gridItems}
                    isMobile={previewViewport === "mobile"}
                    desktopLayout={gs.desktopLayout}
                    mobileLayout={gs.mobileLayout}
                    header={gs.header}
                    showHeader={gs.showHeader}
                    headerAlign={gs.headerAlign}
                    headerFontSize={gs.headerFontSize}
                    headerTextColor={gs.headerTextColor}
                    height={previewViewport === "mobile" ? gs.mobileHeight : gs.desktopHeight}
                    isAspectRatio={gs.isAspectRatio}
                    gap={gs.gap}
                    borderRadius={gs.borderRadius}
                    gradientEnabled={gs.gradientEnabled}
                    gradientColor1={gs.gradientColor1}
                    gradientColor2={gs.gradientColor2}
                    gradientAngle={gs.gradientAngle}
                    paddingX={gs.paddingX}
                    paddingY={gs.paddingY}
                  />
                )}
                {bannerType === "category" && cs && (
                  <CategoryBanner
                    categories={categoryItems}
                    header={cs.header}
                    showHeader={cs.showHeader}
                    headerAlign={cs.headerAlign}
                    headerFontSize={cs.headerFontSize}
                    textColor={cs.textColor}
                    backgroundGradient={cs.gradientEnabled ? { colors: [cs.gradientColor1, cs.gradientColor2], angle: cs.gradientAngle } : undefined}
                    gap={cs.gap}
                    borderRadius={cs.borderRadius}
                    autoScroll={cs.autoScroll}
                    draggable={cs.draggable}
                    showButtons={cs.buttonPosition !== "none" && !cs.autoScroll}
                    buttonPosition={(cs.buttonPosition !== "none" ? cs.buttonPosition : undefined) as any}
                    cardHeight={previewViewport === "mobile" ? cs.mobileHeight : cs.desktopHeight}
                    infiniteLoop={cs.infiniteLoop}
                    paddingX={cs.paddingX}
                    paddingY={cs.paddingY}
                  />
                )}
                {/* Slider preview â€” forceViewport bypasses window.innerWidth detection */}
                {bannerType === "slider" && ss && (
                  <>
                    {ss.showHeader && ss.header && (
                      <div style={{ padding: "12px 16px 4px" }}>
                        <span style={{ fontSize: 15, fontWeight: 700, color: "#111827" }}>
                          {ss.header}
                        </span>
                      </div>
                    )}
                    <SliderBanner
                      slides={sliderSlides}
                      desktopRatio={ss.desktopRatio}
                      tabletRatio={ss.tabletRatio}
                      mobileRatio={ss.mobileRatio}
                      transition={ss.transition}
                      transitionDuration={ss.transitionDuration}
                      autoPlay={ss.autoPlay}
                      autoPlayInterval={5000}
                      pauseOnHover={true}
                      loop={ss.loop}
                      showDots={true}
                      dotsPosition={ss.dotsPosition}
                      showArrows={ss.showArrows}
                      arrowStyle={ss.arrowStyle}
                      borderRadius={ss.borderRadius}
                      objectFit="cover"
                      overlayEnabled={false}
                      forceViewport={previewViewport}
                    />
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

// --- Root Wizard ---
export interface BannerWizardProps {
  bannerId?: number;
  initialStep?: Step;
}

export default function BannerWizardPage({ bannerId, initialStep }: BannerWizardProps = {}) {


  const router =useRouter();

  const [step, setStep] = useState<Step>(initialStep ?? 1);
  const [maxReached, setMaxReached] = useState<Step>(initialStep ?? 1);
  const [bannerType, setBannerType] = useState<BannerType>(null);
  const [gridSettings, setGridSettings] = useState<AdminGridSettings | null>(null);
  const [categorySettings, setCategorySettings] = useState<AdminCategorySettings | null>(null);
  const [sliderSettings, setSliderSettings] = useState<AdminSliderSettings | null>(null);
  const [images, setImages] = useState<ImageEntry[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [editBannerId, setEditBannerId] = useState<number | null>(bannerId ?? null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    (async () => {
      if (bannerId) {
        try {
          const res = await getBannerById(bannerId);
          let banner = (res?.data ?? res) as Record<string, unknown>;
          // Unwrap up to 2 extra data layers
          if (banner?.data) banner = banner.data as Record<string, unknown>;
          if (banner?.data) banner = banner.data as Record<string, unknown>;

          console.log(banner, 'bannerDataById');

          const type = String(banner.bannerType ?? "").toLowerCase() as BannerType;
          setBannerType(type);
          setEditBannerId(bannerId);

          // Bug 4 Fix — fallback for different possible settings key names
          const settings = (
            banner.settings ??
            banner.bannerSettings ??
            {}
          ) as Record<string, unknown>;

          // Guard each migrate call — only run if settings has actual keys
          if (type === "grid" && Object.keys(settings).length)
            setGridSettings(migrateGridSettings(settings));
          if (type === "category" && Object.keys(settings).length)
            setCategorySettings(migrateCategorySettings(settings));
          if (type === "slider" && Object.keys(settings).length)
            setSliderSettings(migrateSliderSettings(settings));
          const imgs = (banner.images as Array<Record<string, unknown>>) ?? [];
          setImages(imgs.map((img, i) => ({
            id: Number(img.id ?? Date.now() + i),
            desktopUrl: resolveImageUrl(String(img.desktopImage ?? "")),
            desktopFileName: String(img.desktopImage ?? "").split("/").pop() ?? "",
            mobileEnabled: Boolean(img.mobileEnabled),
            mobileUrl: img.mobileImage ? resolveImageUrl(String(img.mobileImage)) : "",
            mobileFileName: img.mobileImage ? String(img.mobileImage).split("/").pop() ?? "" : "",
            displayOrder: Number(img.displayOrder ?? i + 1),
            label: String(img.label ?? ""),
            value: String(img.value ?? ""),

          })
          )
          );


          const startStep = (initialStep ?? 1) as Step;
          setStep(startStep);
          setMaxReached(3);
        } catch {
          setLoadError("Could not load banner for editing.");
        } finally {
          setHydrated(true);
        }
        return;
      }

      const [typeRaw, gridRaw, catRaw, sliderRaw, imgsRaw, stepRaw, maxRaw] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.BANNER_TYPE),
        AsyncStorage.getItem(STORAGE_KEYS.GRID_SETTINGS),
        AsyncStorage.getItem(STORAGE_KEYS.CATEGORY_SETTINGS),
        AsyncStorage.getItem(STORAGE_KEYS.SLIDER_SETTINGS),
        AsyncStorage.getItem(STORAGE_KEYS.IMAGES),
        AsyncStorage.getItem(STORAGE_KEYS.CURRENT_STEP),
        AsyncStorage.getItem(STORAGE_KEYS.MAX_REACHED),
      ]);
      if (typeRaw) setBannerType(typeRaw as BannerType);
      if (gridRaw) { try { setGridSettings(migrateGridSettings(JSON.parse(gridRaw))); } catch { } }
      if (catRaw) { try { setCategorySettings(migrateCategorySettings(JSON.parse(catRaw))); } catch { } }
      if (sliderRaw) { try { setSliderSettings(migrateSliderSettings(JSON.parse(sliderRaw))); } catch { } }
      if (imgsRaw) {
        try {
          const parsed: ImageEntry[] = JSON.parse(imgsRaw);
          const safe = parsed.map(img => ({
            ...img,
            desktopUrl: img.desktopUrl.startsWith("blob:") ? "" : img.desktopUrl,
            mobileUrl: img.mobileUrl.startsWith("blob:") ? "" : img.mobileUrl,
          }));
          setImages(safe);
        } catch { }
      }
      if (stepRaw) setStep(Number(stepRaw) as Step);
      if (maxRaw) setMaxReached(Number(maxRaw) as Step);
      setHydrated(true);
    })();
  }, [bannerId, initialStep]);

  useEffect(() => { if (!hydrated || bannerId) return; AsyncStorage.setItem(STORAGE_KEYS.BANNER_TYPE, bannerType ?? ""); }, [bannerType, hydrated, bannerId]);
  useEffect(() => { if (!hydrated || bannerId) return; if (gridSettings) AsyncStorage.setItem(STORAGE_KEYS.GRID_SETTINGS, JSON.stringify(gridSettings)); }, [gridSettings, hydrated, bannerId]);
  useEffect(() => { if (!hydrated || bannerId) return; if (categorySettings) AsyncStorage.setItem(STORAGE_KEYS.CATEGORY_SETTINGS, JSON.stringify(categorySettings)); }, [categorySettings, hydrated, bannerId]);
  useEffect(() => { if (!hydrated || bannerId) return; if (sliderSettings) AsyncStorage.setItem(STORAGE_KEYS.SLIDER_SETTINGS, JSON.stringify(sliderSettings)); }, [sliderSettings, hydrated, bannerId]);
  useEffect(() => { if (!hydrated || bannerId) return; AsyncStorage.setItem(STORAGE_KEYS.IMAGES, JSON.stringify(images)); }, [images, hydrated, bannerId]);
  useEffect(() => { if (!hydrated || bannerId) return; AsyncStorage.setItem(STORAGE_KEYS.CURRENT_STEP, String(step)); }, [step, hydrated, bannerId]);
  useEffect(() => { if (!hydrated || bannerId) return; AsyncStorage.setItem(STORAGE_KEYS.MAX_REACHED, String(maxReached)); }, [maxReached, hydrated, bannerId]);

  const goTo = (s: Step) => {
    setStep(s);
    if (s > maxReached) setMaxReached(s);
  };

  const handleSettingsChange = useCallback((s: AdminGridSettings | AdminCategorySettings | AdminSliderSettings) => {
    if (bannerType === "grid") setGridSettings(s as AdminGridSettings);
    else if (bannerType === "category") setCategorySettings(s as AdminCategorySettings);
    else if (bannerType === "slider") setSliderSettings(s as AdminSliderSettings);
  }, [bannerType]);

  if (!hydrated) {
    return (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#f7f8fa" }}>
        <span style={{ fontSize: 13, color: "#9ca3af" }}>Loading...</span>
      </div>
    );
  }

  if (loadError) {
    return (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#f7f8fa" }}>
        <span style={{ fontSize: 13, color: "#dc2626" }}>{loadError}</span>
      </div>
    );
  }

  return (
    <div style={{
      width: "100%", height: "calc(100vh - 65px)", display: "flex", flexDirection: "column",
      background: "#f7f8fa", overflow: "hidden",
      fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    }}>
      <Breadcrumb current={step} maxReached={maxReached} onChange={goTo} />
      <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {step === 1 && (
          <StepType
            selected={bannerType}
            onSelect={setBannerType}
            onNext={() => bannerType && goTo(2)}
          />
        )}
        {step === 2 && (
          <StepSettings
            bannerType={bannerType}
            gridSettings={gridSettings}
            categorySettings={categorySettings}
            sliderSettings={sliderSettings}
            onSettingsChange={handleSettingsChange}
            onNext={() => goTo(3)}
          />
        )}
        {step === 3 && (
          <StepImages
            bannerType={bannerType}
            gridSettings={gridSettings}
            categorySettings={categorySettings}
            sliderSettings={sliderSettings}
            images={images}
            onImagesChange={setImages}
            editBannerId={editBannerId}
          />
        )}
      </div>
    </div>
  );
}
