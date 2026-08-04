"use client";
import { useState } from "react";
import { Box, Flex, Text, Button, HStack, Spinner } from "@chakra-ui/react";
import { Plus, Save, X, Pencil, Trash2 } from "lucide-react";
import { CapitalizedInput } from "@/frontend/admin/components/ui/CapitalizedInput";
import { NativeSelectWrapper } from "@/frontend/admin/components/ui/NativeSelectWrapper";
import { toaster } from "@/frontend/admin/components/ui/toaster";
import { useRoleMaster } from "@/frontend/admin/screens/role/RoleMaster/hook/useRoleMaster";
import { RoleMasterDto } from "@/frontend/admin/screens/role/RoleMaster/service/RoleMasterService";

const ACTIVE_OPTIONS = [{ label: "Active", value: "Y" }, { label: "Inactive", value: "N" }];

const s = {
  card: { background: "#fff", borderRadius: 14, border: "1px solid #f1f5f9", boxShadow: "0 2px 12px rgba(0,0,0,0.05)" } as React.CSSProperties,
  header: { background: "linear-gradient(135deg,#0d9488,#0891b2)", padding: "12px 16px", borderRadius: "14px 14px 0 0" } as React.CSSProperties,
  th: { padding: "10px 16px", fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase" as const, letterSpacing: "0.06em", textAlign: "left" as const },
  td: { padding: "11px 16px", fontSize: 13, color: "#334155", borderBottom: "1px solid #f8fafc" } as React.CSSProperties,
};

function DeleteModal({ name, onConfirm, onCancel, loading }: { name: string; onConfirm: () => void; onCancel: () => void; loading: boolean }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(2px)" }}>
      <div style={{ background: "#fff", borderRadius: 16, width: 360, padding: 24, boxShadow: "0 16px 48px rgba(0,0,0,0.18)" }}>
        <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#fef2f2", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
          <Trash2 size={20} color="#dc2626" />
        </div>
        <p style={{ fontSize: 15, fontWeight: 800, color: "#111827", margin: "0 0 6px" }}>Delete Role</p>
        <p style={{ fontSize: 13, color: "#6b7280", margin: "0 0 20px" }}>Delete <strong>"{name}"</strong>? This cannot be undone.</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button onClick={onCancel} style={{ padding: "8px 20px", borderRadius: 8, border: "1.5px solid #e5e7eb", background: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" }}>Cancel</button>
          <button onClick={onConfirm} disabled={loading} style={{ padding: "8px 22px", borderRadius: 8, border: "none", background: "#dc2626", color: "#fff", fontSize: 12, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer" }}>
            {loading ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RoleMasterPage() {
  const { getRoles, createRole, updateRole, deleteRole } = useRoleMaster();
  const roles = getRoles.data?.data ?? [];

  console.log(roles,'roles');

  const [form, setForm] = useState<RoleMasterDto>({ roleName: "", active: "Y" });
  const [editId, setEditId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);

  const set = (f: keyof RoleMasterDto, v: string) => setForm(p => ({ ...p, [f]: v }));
  const reset = () => { setForm({ roleName: "", active: "Y" }); setEditId(null); };

  const handleSubmit = () => {
    if (!form.roleName.trim()) return toaster.create({ title: "Role name is required", type: "error", duration: 2500 });
    const cbs = {
      onSuccess: () => { toaster.create({ title: editId ? "Role updated" : "Role created", type: "success", duration: 2000 }); reset(); },
      onError: (e: Error) => toaster.create({ title: e.message, type: "error", duration: 3000 }),
    };
    if (editId) updateRole.mutate({ id: editId, data: form }, cbs);
    else createRole.mutate(form, cbs);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteRole.mutate(deleteTarget.id, {
      onSuccess: () => { toaster.create({ title: "Role deleted", type: "success", duration: 2000 }); setDeleteTarget(null); },
      onError: (e: Error) => { toaster.create({ title: e.message, type: "error", duration: 3000 }); setDeleteTarget(null); },
    });
  };

  const isBusy = createRole.isPending || updateRole.isPending;

  return (
    <Box p={5} bg="#f8fafc" >
      {deleteTarget && <DeleteModal name={deleteTarget.name} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} loading={deleteRole.isPending} />}

      {/* Page header */}
      <Flex align="center" justify="space-between" mb={5}>
        <Box>
          <Text fontSize="18px" fontWeight="800" color="#0f172a">Role Master</Text>
          <Text fontSize="12px" color="#94a3b8">Create and manage system roles</Text>
        </Box>
        <Box px={3} py={1} bg="rgba(13,148,136,0.08)" borderRadius={20} border="1px solid rgba(13,148,136,0.15)">
          <Text fontSize="11px" fontWeight="700" color="#0d9488">{roles.length} Roles</Text>
        </Box>
      </Flex>

      <Flex gap={5} align="flex-start">
        {/* ── Form Panel ─────────────────────────────────────────────────── */}
        <Box w="300px" flexShrink={0} style={s.card}>
          <div style={s.header}>
            <Text fontSize="13px" fontWeight="700" color="white">{editId ? "Edit Role" : "New Role"}</Text>
            <Text fontSize="10px" color="rgba(255,255,255,0.7)">{editId ? "Update existing role" : "Add a new system role"}</Text>
          </div>
          <Box p={4} display="flex" flexDirection="column" gap={3}>
            <Box>
              <Text fontSize="11px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.06em" mb={1}>Role Name <span style={{ color: "#f43f5e" }}>*</span></Text>
              <CapitalizedInput field="roleName" value={form.roleName} onChange={(_, v) => set("roleName", v)} placeholder="e.g. MANAGER" size="sm" />
            </Box>
            <Box>
              <Text fontSize="11px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.06em" mb={1}>Status</Text>
              <NativeSelectWrapper value={form.active} onChange={e => set("active", e.target.value)} items={ACTIVE_OPTIONS} size="sm" maxWidth="100%" />
            </Box>
            <Flex gap={2} mt={1}>
              {editId && <Button size="sm" variant="outline" onClick={reset} flex={1}><X size={13} />&nbsp;Cancel</Button>}
              <Button size="sm" onClick={handleSubmit} loading={isBusy} flex={1}
                style={{ background: "linear-gradient(135deg,#0d9488,#0891b2)", color: "#fff", border: "none" }}>
                {editId ? <><Save size={13} />&nbsp;Update</> : <><Plus size={13} />&nbsp;Create</>}
              </Button>
            </Flex>
          </Box>
        </Box>

        {/* ── Table Panel ─────────────────────────────────────────────────── */}
        <Box flex={1} style={s.card} overflow="hidden">
          <Flex align="center" justify="space-between" px={4} py={3} borderBottom="1px solid #f1f5f9">
            <Text fontSize="14px" fontWeight="700" color="#0f172a">All Roles</Text>
          </Flex>

          {getRoles.isLoading && <Flex justify="center" py={12}><Spinner size="md" color="teal.500" /></Flex>}
          {!getRoles.isLoading && roles.length === 0 && (
            <Flex justify="center" py={14}><Text fontSize="13px" color="#94a3b8">No roles yet. Create one on the left.</Text></Flex>
          )}
          {!getRoles.isLoading && roles.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead><tr style={{ background: "#f8fafc" }}>
                  <th style={s.th}>#</th><th style={s.th}>Role Name</th><th style={s.th}>Status</th><th style={s.th}>Actions</th>
                </tr></thead>
                <tbody>
                  {roles.map((r, i) => (
                    <tr key={r.roleId} style={{ background: "#fff" }}
                      onMouseEnter={e => (e.currentTarget.style.background = "#f8fafc")}
                      onMouseLeave={e => (e.currentTarget.style.background = "#fff")}>
                      <td style={{ ...s.td, color: "#94a3b8", width: 40 }}>{i + 1}</td>
                      <td style={{ ...s.td, fontWeight: 600 }}>{r.roleName}</td>
                      <td style={s.td}>
                        <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: r.active === "Y" ? "#ecfdf5" : "#fef2f2", color: r.active === "Y" ? "#059669" : "#dc2626" }}>
                          {r.active === "Y" ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td style={s.td}>
                        <HStack gap={2}>
                          <button onClick={() => { setForm({ roleName: r.roleName, active: r.active }); setEditId(r.roleId); }}
                            style={{ padding: "5px 8px", borderRadius: 7, border: "1px solid #e0f2fe", background: "#f0f9ff", color: "#0891b2", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600 }}>
                            <Pencil size={12} /> Edit
                          </button>
                          <button onClick={() => setDeleteTarget({ id: r.roleId, name: r.roleName })}
                            style={{ padding: "5px 8px", borderRadius: 7, border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", cursor: "pointer", display: "flex", alignItems: "center", fontSize: 11, fontWeight: 600 }}>
                            <Trash2 size={12} />
                          </button>
                        </HStack>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Box>
      </Flex>
    </Box>
  );
}
