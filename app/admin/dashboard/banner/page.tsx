"use client";

import { Fragment, useEffect, useState } from "react";
import { Box, Button } from '@chakra-ui/react'
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  Settings,
  ImageIcon,
  Trash2,
  Pencil,
} from "lucide-react";
import {
  deleteBanner,
  getAllBanners,
  toggleBannerActive,
} from "@/frontend/admin/screens/banners/service/AdminBannerService";

// ─── Types ────────────────────────────────────────────────────────────────────

interface BannerRow {
  id: number;
  bannerName: string;
  bannerType: string;
  active: string;
  displayOrder: number;
  showApp:boolean;
  showMobile:boolean;
  showDesktop:boolean;
}

// ─── Status helpers ───────────────────────────────────────────────────────────

function statusLabel(active: string) {
  if (active === "Y") return "Published";
  if (active === "D") return "Draft";
  return "Inactive";
}

function statusColors(active: string): { bg: string; color: string } {
  if (active === "Y") return { bg: "#ecfdf5", color: "#059669" };
//  if (active === "D") return { bg: "#fffbeb", color: "#d97706" };
  return { bg: "#fef2f2", color: "#dc2626" };
}

interface EditModalProps {
  banner: BannerRow;
  onClose: () => void;
  onSave: (id: number, active: "Y" | "N", displayOrder: number ,showApp:boolean ,showMobile:boolean ,showDesktop :boolean) => Promise<void>;
}

interface Screens{
  desktop: boolean;
  mobile: boolean;
  app: boolean;
}

function EditSummaryModal({ banner, onClose, onSave }: EditModalProps) {

  console.log(banner,'bannerinedit')

  const [active, setActive] = useState<"Y" | "N">(banner.active as "Y" | "N");
  const [displayOrder, setOrder] = useState<number>(banner.displayOrder ?? 1);

  const screens = [
    {id:1 , name:"desktop" ,label:"Desktop"},
    {id:2 , name:"mobile",label:"Mobile"},
    {id:3 , name:"app",label:"App"},
  ]

  const [selectedScreens, setSelectedScreens] = useState<Screens>({
    desktop: banner.showDesktop ?? false,
    mobile: banner.showMobile ?? false,
    app: banner.showApp ?? false,
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");


  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      await onSave(banner.id, active, displayOrder, selectedScreens.app ,selectedScreens.mobile ,selectedScreens.desktop );
      onClose();
    } catch (e: any) {
      setError(e?.message ?? "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const inputBase: React.CSSProperties = {
    width: "100%", boxSizing: "border-box", padding: "8px 12px",
    border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 13,
    outline: "none", background: "#fafafa", color: "#111827",
  };
  const labelStyle: React.CSSProperties = {
    fontSize: 11, fontWeight: 700, color: "#6b7280",
    textTransform: "uppercase", letterSpacing: "0.06em",
    display: "block", marginBottom: 6,
  };
  const ACTIVE_OPTIONS: { value: "Y" | "N"; label: string; color: string }[] = [
    { value: "Y", label: "Published", color: "#059669" },
    // { value: "D", label: "Draft",     color: "#d97706" },
    { value: "N", label: "Inactive", color: "#dc2626" },
  ];

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)",
        zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center",
        backdropFilter: "blur(2px)",
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#fff", borderRadius: 16, width: 440, maxWidth: "95vw",
          boxShadow: "0 20px 60px rgba(0,0,0,0.22)",
          animation: "modalIn 0.18s ease",
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          display: "flex", alignItems: "flex-start", justifyContent: "space-between",
          padding: "18px 20px 14px", borderBottom: "1px solid #f3f4f6",
        }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 800, color: "#111827", margin: 0 }}>
              Edit Banner
            </h3>
            <p style={{ fontSize: 11, color: "#9ca3af", margin: "3px 0 0" }}>
              ID #{banner.id} · {banner.bannerType}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", padding: 2, lineHeight: 1, fontSize: 20 }}
          >×</button>
        </div>

        {/* Body */}
        <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Banner name — read-only, edit via wizard */}
          <div>
            <label style={labelStyle}>Banner Name</label>
            <div style={{
              ...inputBase,
              background: "#f3f4f6", color: "#6b7280",
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {banner.bannerName}
              </span>
              <Link
                href={`/dashboard/banner/create?id=${banner.id}&step=2`}
                style={{ fontSize: 10, color: "#0d9488", fontWeight: 600, whiteSpace: "nowrap", marginLeft: 8, textDecoration: "none" }}
              >
                Edit in Wizard →
              </Link>
            </div>
            <p style={{ fontSize: 10, color: "#9ca3af", margin: "4px 0 0" }}>
              To rename, use the Settings wizard (step 2).
            </p>
          </div>

          {/* Display Order */}
          <div>
            <label style={labelStyle}>Display Order</label>
            <input
              type="number"
              min={1}
              value={displayOrder}
              onChange={e => setOrder(Math.max(1, Number(e.target.value)))}
              style={{ ...inputBase, width: 120 }}
            />
            <p style={{ fontSize: 10, color: "#9ca3af", margin: "4px 0 0" }}>
              Lower numbers appear first on the homepage.
            </p>
          </div>


          <div>
            <label style={labelStyle}>Screens</label>

            <div style={{ display: "flex", gap: 5 }}>
              {screens.map((screen) => (
                <button
                  key={screen.name}
                  type="button"
                  onClick={() =>
                    setSelectedScreens((prev) => ({
                      ...prev,
                      [screen.name]: !prev[screen.name as keyof typeof prev],
                    }))
                  }
                  style={{
                    flex: 1,
                    padding: "8px 0",
                    borderRadius: 8,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 0.15s",
                    border: `1.5px solid ${selectedScreens[screen.name as keyof typeof selectedScreens]
                        ? "#25eb88"
                        : "#e5e7eb"
                      }`,
                    background: selectedScreens[
                      screen.name as keyof typeof selectedScreens
                    ]
                      ? "#dbfee3"
                      : "#fff",
                    color: selectedScreens[
                      screen.name as keyof typeof selectedScreens
                    ]
                      ? "#085a1a"
                      : "#6b7280",
                  }}
                >
                  {screen.label}
                </button>
              ))}
            </div>
          </div>

          {/* Status */}
          <div>
            <label style={labelStyle}>Status</label>
            <div style={{ display: "flex", gap: 8 }}>
              {ACTIVE_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setActive(opt.value)}
                  style={{
                    flex: 1, padding: "8px 0", borderRadius: 8, fontSize: 12, fontWeight: 600,
                    cursor: "pointer", transition: "all 0.15s",
                    border: `1.5px solid ${active === opt.value ? opt.color : "#e5e7eb"}`,
                    background: active === opt.value ? (opt.value === "Y" ? "#ecfdf5" : "#fef2f2") : "#fff",
                    color: active === opt.value ? opt.color : "#9ca3af",
                  }}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div style={{ padding: "8px 12px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, fontSize: 12, color: "#dc2626" }}>
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          display: "flex", gap: 10, padding: "14px 20px",
          borderTop: "1px solid #f3f4f6", justifyContent: "flex-end",
        }}>
          <button
            onClick={onClose}
            style={{
              padding: "8px 20px", borderRadius: 8, border: "1.5px solid #e5e7eb",
              background: "#fff", color: "#374151", fontSize: 12, fontWeight: 600, cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            style={{
              padding: "8px 24px", borderRadius: 8, border: "none",
              background: saving ? "#e5e7eb" : "#0d9488",
              color: saving ? "#9ca3af" : "#fff",
              fontSize: 12, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer",
              boxShadow: saving ? "none" : "0 2px 10px rgba(13,148,136,0.30)",
            }}
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.97) translateY(6px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}


// ─── Delete Confirm Modal ─────────────────────────────────────────────────────

function DeleteModal({ banner, onClose, onConfirm }: {
  banner: BannerRow; onClose: () => void; onConfirm: () => void;
}) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(2px)",
    }} onClick={onClose}>
      <div style={{
        background: "#fff", borderRadius: 14, width: 380, maxWidth: "95vw",
        padding: "24px 24px 20px", boxShadow: "0 16px 48px rgba(0,0,0,0.2)",
        animation: "modalIn 0.18s ease",
      }} onClick={e => e.stopPropagation()}>
        <div style={{
          width: 44, height: 44, borderRadius: "50%", background: "#fef2f2",
          display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14,
        }}>
          <Trash2 size={20} color="#dc2626" />
        </div>
        <h3 style={{ fontSize: 15, fontWeight: 800, color: "#111827", margin: "0 0 6px" }}>Delete Banner</h3>
        <p style={{ fontSize: 13, color: "#6b7280", margin: "0 0 20px", lineHeight: 1.6 }}>
          Are you sure you want to delete <strong>"{banner.bannerName}"</strong>?
          This cannot be undone.
        </p>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{
            padding: "8px 20px", borderRadius: 8, border: "1.5px solid #e5e7eb",
            background: "#fff", color: "#374151", fontSize: 12, fontWeight: 600, cursor: "pointer",
          }}>Cancel</button>
          <button onClick={onConfirm} style={{
            padding: "8px 22px", borderRadius: 8, border: "none",
            background: "#dc2626", color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer",
          }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BannerListPage() {
  const [banners, setBanners]       = useState<BannerRow[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const [editBanner, setEditBanner] = useState<BannerRow | null>(null);
  const [deleteBannerRow, setDeleteBannerRow] = useState<BannerRow | null>(null);

  // Per-row loading state (for order arrows)
  const [orderLoading, setOrderLoading] = useState<number | null>(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAllBanners();
      const payload = res?.data ?? res;
      const rows = (payload?.banners ?? payload ?? []) as BannerRow[];

      console.log(payload,"data");
      // Sort by displayOrder so arrows reflect actual order on screen
      const sorted = Array.isArray(rows)
        ? [...rows].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
        : [];
      setBanners(sorted);
    } catch {
      setError("Could not load banners. Is the backend running ?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleDelete = async (b: BannerRow) => {
    const result = await deleteBanner(b.id);
    if (result.success) {
      setDeleteBannerRow(null);
      load();
    } else {
      alert(result.error ?? "Delete failed");
    }
  };

  // Called from EditSummaryModal — updates active status AND displayOrder in one PATCH
  const handleEditSave = async (id: number, active: "Y" | "D" | "N", displayOrder: number , showApp:boolean , showDesktop:boolean ,showMobile:boolean) => {
    const result = await toggleBannerActive(id, active, displayOrder ,showApp ,showMobile ,showDesktop);
    if (!result.success) throw new Error(result.error ?? "Update failed");
    load();
  };


  // Move a banner up or down in display order — swaps displayOrder values with neighbour
  const handleMoveOrder = async (idx: number, dir: -1 | 1) => {
    const target   = banners[idx];
    const neighbour = banners[idx + dir];
    if (!neighbour) return;

    setOrderLoading(target.id);

    // Swap the displayOrder values between the two rows
    const [resA, resB] = await Promise.all([
      toggleBannerActive(target.id,    target.active    as "Y"|"D"|"N", neighbour.displayOrder ?? idx + 2),
      toggleBannerActive(neighbour.id, neighbour.active as "Y"|"D"|"N", target.displayOrder    ?? idx + 1),
    ]);

    setOrderLoading(null);

    if (resA.success && resB.success) {
      load();
    } else {
      alert(resA.error ?? resB.error ?? "Order update failed");
    }
  };

  // ── Styles ──────────────────────────────────────────────────────────────────

  const actionBtn = (color?: string, bg?: string, borderColor?: string): React.CSSProperties => ({
    display: "inline-flex", alignItems: "center", gap: 5,
    padding: "5px 11px", borderRadius: 7,
    border: `1px solid ${borderColor ?? "#e5e7eb"}`,
    background: bg ?? "#fff",
    color: color ?? "#374151",
    fontSize: 11, fontWeight: 600,
    cursor: "pointer", textDecoration: "none",
    whiteSpace: "nowrap", transition: "all 0.15s",
  });

  const iconOnlyBtn: React.CSSProperties = {
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    width: 30, height: 30, borderRadius: 7,
    border: "1px solid #e5e7eb", background: "#fff",
    color: "#6b7280", cursor: "pointer",
    transition: "all 0.15s",
  };

  return (
    <Box width={'100%'}>
 
      {/* Modals */}
      {editBanner && (
        <EditSummaryModal
          banner={editBanner}
          onClose={() => setEditBanner(null)}
          onSave={handleEditSave}
        />
      )}

      {/* Modals */}
      {deleteBannerRow && (
        <DeleteModal
          banner={deleteBannerRow}
          onClose={() => setDeleteBannerRow(null)}
          onConfirm={() => handleDelete(deleteBannerRow)}
        />
      )}

      <main style={{ flex: 1, overflow: "auto", padding: 12 }}>
        {/* Top bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <p style={{ margin: 0, fontSize: 13, color: "#8a8278" }}>
            Grid, category strip, and slider banners. Published banners appear on the homepage.
          </p>
          <Link
            href="/admin/dashboard/banner/create"
            style={{
              padding: "10px 18px", borderRadius: 10,
              background: "#0d9488", color: "#fff",
              fontSize: 12, fontWeight: 700, textDecoration: "none",
              display: "inline-flex", alignItems: "center", gap: 6,
            }}
          >
            + Create Banner
          </Link>
        </div>

        {/* Table card */}
        <div style={{ background: "#fff", borderRadius: 14, border: "1px solid #ece8df", overflow: "hidden" }}>

          {loading && (
            <div style={{ padding: 48, textAlign: "center", color: "#8a8278", fontSize: 13 }}>
              Loading banners…
            </div>
          )}

          {error && (
            <div style={{ padding: 20, color: "#dc2626", fontSize: 13 }}>{error}</div>
          )}

          {!loading && !error && banners.length === 0 && (
            <div style={{ padding: 48, textAlign: "center", color: "#8a8278", fontSize: 13 }}>
              No banners yet.{" "}
              <Link href="/AdminPanel/Pages/banners/create" style={{ color: "#0d9488", fontWeight: 600 }}>
                Create your first banner
              </Link>
            </div>
          )}

          {!loading && banners.length > 0 && (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#faf8f4", borderBottom: "1px solid #ece8df" }}>
                  {[
                    { label: "",       width: 36  },  // expand toggle
                    { label: "Order",  width: 80  },  // display order + arrows
                    { label: "ID",     width: 60  },
                    { label: "Name",   width: undefined },
                    { label: "Type",   width: 110 },
                    { label: "Status", width: 110 },
                    { label: "Actions", width: 230 },
                  ].map(h => (
                    <th key={h.label || "_exp"} style={{
                      textAlign: "left", padding: "11px 14px",
                      fontSize: 10, fontWeight: 700, color: "#8a8278",
                      textTransform: "uppercase", letterSpacing: "0.07em",
                      width: h.width,
                    }}>
                      {h.label}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {banners.map((b, idx) => {
                  const expanded = expandedId === b.id;
                  const colors   = statusColors(b.active);
                  const isMoving = orderLoading === b.id;

                  return (
                    <Fragment key={b.id}>
                      <tr style={{
                        borderBottom: expanded ? "none" : "1px solid #f3f0ea",
                        background: isMoving ? "#f0fdfa" : "#fff",
                        transition: "background 0.2s",
                      }}>

                        {/* Expand toggle */}
                        <td style={{ padding: "12px 8px 12px 14px" }}>
                          <button
                            onClick={() => setExpandedId(expanded ? null : b.id)}
                            style={{ ...iconOnlyBtn, border: "none", background: "transparent", color: "#8a8278" }}
                            title={expanded ? "Collapse" : "Expand"}
                          >
                            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                          </button>
                        </td>

                        {/* Display Order + arrows */}
                        <td style={{ padding: "12px 14px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                            {/* Order number badge */}
                            <span style={{
                              minWidth: 28, height: 28, borderRadius: 7,
                              background: "#f3f4f6", border: "1px solid #e5e7eb",
                              display: "inline-flex", alignItems: "center", justifyContent: "center",
                              fontSize: 12, fontWeight: 700, color: "#374151",
                            }}>
                              {b.displayOrder ?? "–"}
                            </span>
                            {/* Up / Down */}
                            <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
                              <button
                                onClick={() => handleMoveOrder(idx, -1)}
                                disabled={idx === 0 || isMoving}
                                title="Move up"
                                style={{
                                  background: "none", border: "none",
                                  cursor: idx === 0 || isMoving ? "default" : "pointer",
                                  color: idx === 0 ? "#e5e7eb" : "#9ca3af",
                                  padding: "1px", lineHeight: 1, display: "flex",
                                }}
                              >
                                <ChevronUp size={13} />
                              </button>
                              <button
                                onClick={() => handleMoveOrder(idx, 1)}
                                disabled={idx === banners.length - 1 || isMoving}
                                title="Move down"
                                style={{
                                  background: "none", border: "none",
                                  cursor: idx === banners.length - 1 || isMoving ? "default" : "pointer",
                                  color: idx === banners.length - 1 ? "#e5e7eb" : "#9ca3af",
                                  padding: "1px", lineHeight: 1, display: "flex",
                                }}
                              >
                                <ChevronDown size={13} />
                              </button>
                            </div>
                          </div>
                        </td>

                        {/* ID */}
                        <td style={{ padding: "12px 14px", color: "#9ca3af", fontSize: 12 }}>
                          {b.id}
                        </td>

                        {/* Name */}
                        <td style={{ padding: "12px 14px", fontWeight: 600, color: "#1a1520", maxWidth: 260 }}>
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" }}>
                            {b.bannerName}
                          </span>
                        </td>

                        {/* Type badge */}
                        <td style={{ padding: "12px 14px" }}>
                          <span style={{
                            padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600,
                            background: "#f0fdfa", color: "#0d9488", textTransform: "capitalize",
                          }}>
                            {b.bannerType}
                          </span>
                        </td>

                        {/* Status badge */}
                        <td style={{ padding: "12px 14px" }}>
                          <span style={{
                            padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600,
                            background: colors.bg, color: colors.color,
                          }}>
                            {statusLabel(b.active)}
                          </span>
                        </td>

                        {/* Actions — 3 labelled buttons + delete */}
                        <td style={{ padding: "1px 5px" }}>
                          <div style={{ display: "flex", gap: 6, alignItems: "center" }}>

                            {/* Edit — opens wizard at step 2 (settings) */}
                            <Button
                              variant={'ghost'}
                              onClick={() => setEditBanner(b)}
                              style={{ ...actionBtn("#374151"), fontSize: 11 }}
                              size={'sm'}
                            >
                              <Pencil size={10} /> Edit 
                            </Button>

                            {/* Settings — wizard step 2 */}
                            {/* <Link
                              href={`/banner/create?id=${b.id}&step=2`}
                              style={actionBtn("#0d9488", "#f0fdfa", "#99f6e4")}
                              title="Edit layout & settings"
                            >
                              <Settings size={12} />
                              Settings
                            </Link>

                            {/* Images — wizard step 3 */}
                            {/* <Link
                              href={`/banner/create?id=${b.id}&step=3`}
                              style={actionBtn("#0891b2", "#ecfeff", "#a5f3fc")}
                              title="Edit images"
                            >
                              <ImageIcon size={12} />
                              Images
                            </Link>  */}

                            {/* Delete */}
                            <button
                              onClick={() => setDeleteBannerRow(b)}
                              style={{ ...iconOnlyBtn, color: "#dc2626", borderColor: "#fecaca" }}
                              title="Delete banner"
                            >
                              <Trash2 size={14} />
                            </button>

                          </div>
                        </td>
                      </tr>

                      {/* Expanded detail row */}
                      {expanded && (
                        <tr style={{ borderBottom: "1px solid #f3f0ea", background: "#faf8f4" }}>
                          <td colSpan={7} style={{ padding: "10px 14px 14px 56px" }}>
                            <div style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.8 }}>
                              <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
                                <span><strong style={{ color: "#374151" }}>ID:</strong> {b.id}</span>
                                <span><strong style={{ color: "#374151" }}>Type:</strong> {b.bannerType}</span>
                                <span><strong style={{ color: "#374151" }}>Display Order:</strong> {b.displayOrder ?? "–"}</span>
                                <span>
                                  <strong style={{ color: "#374151" }}>Status:</strong>{" "}
                                  <span style={{ color: statusColors(b.active).color, fontWeight: 600 }}>
                                    {statusLabel(b.active)}
                                  </span>
                                </span>
                              </div>
                              <div style={{ marginTop: 8, display: "flex", gap: 10 }}>
                                <Button
                                  variant={'outline'}
                                  onClick={() => setEditBanner(b)}
                                  style={{ ...actionBtn("#374151"), fontSize: 11 }}
                                >
                                  <Pencil size={11} /> Edit Banner
                                </Button>
                                <Link
                                  href={`/banner/create?id=${b.id}&step=2`}
                                  style={{ ...actionBtn("#0d9488", "#f0fdfa", "#99f6e4"), fontSize: 11 }}
                                >
                                  <Settings size={11} /> Settings
                                </Link>
                                <Link
                                  href={`/banner/create?id=${b.id}&step=3`}
                                  style={{ ...actionBtn("#0891b2", "#ecfeff", "#a5f3fc"), fontSize: 11 }}
                                >
                                  <ImageIcon size={11} /> Images
                                </Link>
                              </div>
                              {b.active === "Y" && (
                                <p style={{ marginTop: 8, color: "#059669", fontWeight: 600, fontSize: 11 }}>
                                  ✓ This banner is live on the homepage.
                                </p>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </Box>
  );
}