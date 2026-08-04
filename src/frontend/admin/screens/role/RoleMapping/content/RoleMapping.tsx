"use client";
import { useState, useMemo } from "react";
import { Box, Flex, Text, Button, HStack, Spinner } from "@chakra-ui/react";
import { Save, X, Pencil, Trash2 } from "lucide-react";
import { SelectCombobox } from "@/frontend/admin/components/ui/SelectComboBox";
import { toaster } from "@/frontend/admin/components/ui/toaster";
import { useRoleMapping } from "@/frontend/admin/screens/role/RoleMapping/hook/useRoleMapping";
import { useRoleMaster } from "@/frontend/admin/screens/role/RoleMaster/hook/useRoleMaster";
import { useUserMaster } from "@/frontend/admin/screens/role/UserMaster/hook/useUserMaster";
import { RoleMappingDto } from "@/frontend/admin/screens/role/RoleMapping/service/RoleMappingService";

const s = {
    card: { background: "#fff", borderRadius: 14, border: "1px solid #f1f5f9", boxShadow: "0 2px 12px rgba(0,0,0,0.05)" } as React.CSSProperties,
    hdr: { background: "linear-gradient(135deg,#0d9488,#0891b2)", padding: "12px 16px", borderRadius: "14px 14px 0 0" } as React.CSSProperties,
    th: { padding: "10px 16px", fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase" as const, letterSpacing: "0.06em", textAlign: "left" as const },
    td: { padding: "11px 16px", fontSize: 13, color: "#334155", borderBottom: "1px solid #f8fafc" } as React.CSSProperties,
};

function DeleteModal({ name, onConfirm, onCancel, loading }: { name: string; onConfirm(): void; onCancel(): void; loading: boolean }) {
    return (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(2px)" }}>
            <div style={{ background: "#fff", borderRadius: 16, width: 360, padding: 24, boxShadow: "0 16px 48px rgba(0,0,0,0.18)" }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#fef2f2", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 14 }}>
                    <Trash2 size={20} color="#dc2626" />
                </div>
                <p style={{ fontSize: 15, fontWeight: 800, color: "#111827", margin: "0 0 6px" }}>Delete Mapping</p>
                <p style={{ fontSize: 13, color: "#6b7280", margin: "0 0 20px" }}>Remove mapping for <strong>"{name}"</strong>? Cannot be undone.</p>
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

export default function RoleMappingPage() {
    const { getMappings, createMapping, updateMapping, deleteMapping } = useRoleMapping();
    const { getRoles } = useRoleMaster();
    const { getAll: getUsers } = useUserMaster();

    const mappings = getMappings.data?.data ?? [];
    const roles = getRoles.data?.data ?? [];
    const users = getUsers.data?.data ?? [];

    const roleItems = useMemo(() => roles.map(r => ({ label: r.roleName, value: String(r.roleId) })), [roles]);
    const userItems = useMemo(() => users.map(u => ({ label: u.name, value: String(u.id) })), [users]);

    const [form, setForm] = useState<RoleMappingDto>({ userId: "", roleId: "" });
    const [editId, setEditId] = useState<number | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);

    const reset = () => { setForm({ userId: "", roleId: "" }); setEditId(null); };

    const handleSubmit = () => {
        if (!form.userId || !form.roleId) return toaster.create({ title: "Select both user and role", type: "error", duration: 2500 });
        const cbs = {
            onSuccess: () => { toaster.create({ title: editId ? "Mapping updated" : "Mapping saved", type: "success", duration: 2000 }); reset(); },
            onError: (e: Error) => toaster.create({ title: e.message, type: "error", duration: 3000 }),
        };
        if (editId) updateMapping.mutate({ id: editId, data: form }, cbs);
        else createMapping.mutate(form, cbs);
    };

    const handleDelete = () => {
        if (!deleteTarget) return;
        deleteMapping.mutate(deleteTarget.id, {
            onSuccess: () => { toaster.create({ title: "Mapping deleted", type: "success", duration: 2000 }); setDeleteTarget(null); },
            onError: (e: Error) => { toaster.create({ title: e.message, type: "error", duration: 3000 }); setDeleteTarget(null); },
        });
    };

    const isBusy = createMapping.isPending || updateMapping.isPending;

    return (
        <Box p={5} bg="#f8fafc" >
            {deleteTarget && <DeleteModal name={deleteTarget.name} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} loading={deleteMapping.isPending} />}

            <Flex align="center" justify="space-between" mb={5}>
                <Box>
                    <Text fontSize="18px" fontWeight="800" color="#0f172a">Role Mapping</Text>
                    <Text fontSize="12px" color="#94a3b8">Assign roles to users</Text>
                </Box>
                <Box px={3} py={1} bg="rgba(13,148,136,0.08)" borderRadius={20} border="1px solid rgba(13,148,136,0.15)">
                    <Text fontSize="11px" fontWeight="700" color="#0d9488">{mappings.length} Mappings</Text>
                </Box>
            </Flex>

            <Flex gap={5} align="flex-start">
                {/* Form */}
                <Box w="300px" flexShrink={0} style={s.card}>
                    <div style={s.hdr}>
                        <Text fontSize="13px" fontWeight="700" color="white">{editId ? "Edit Mapping" : "Map Role"}</Text>
                        <Text fontSize="10px" color="rgba(255,255,255,0.7)">Assign a role to a user</Text>
                    </div>
                    <Box p={4} display="flex" flexDirection="column" gap={3}>
                        <Box>
                            <Text fontSize="11px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.06em" mb={1}>User <span style={{ color: "#f43f5e" }}>*</span></Text>
                            <SelectCombobox value={form.userId} onChange={v => setForm(p => ({ ...p, userId: v }))} items={userItems} placeholder="Search user…" size="xs" disable={!!editId} />
                        </Box>
                        <Box>
                            <Text fontSize="11px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.06em" mb={1}>Role <span style={{ color: "#f43f5e" }}>*</span></Text>
                            <SelectCombobox value={form.roleId} onChange={v => setForm(p => ({ ...p, roleId: v }))} items={roleItems} placeholder="Search role…" size="xs" />
                        </Box>
                        <Flex gap={2} mt={1}>
                            {editId && <Button size="sm" variant="outline" onClick={reset} flex={1}><X size={13} />&nbsp;Cancel</Button>}
                            <Button size="sm" onClick={handleSubmit} loading={isBusy} flex={1}
                                style={{ background: "linear-gradient(135deg,#0d9488,#0891b2)", color: "#fff", border: "none" }}>
                                <Save size={13} />&nbsp;{editId ? "Update" : "Save"}
                            </Button>
                        </Flex>
                    </Box>
                </Box>

                {/* Table */}
                <Box flex={1} style={s.card} overflow="hidden">
                    <Flex align="center" px={4} py={3} borderBottom="1px solid #f1f5f9">
                        <Text fontSize="14px" fontWeight="700" color="#0f172a">All Mappings</Text>
                    </Flex>
                    {getMappings.isLoading && <Flex justify="center" py={12}><Spinner size="md" color="teal.500" /></Flex>}
                    {!getMappings.isLoading && mappings.length === 0 && <Flex justify="center" py={14}><Text fontSize="13px" color="#94a3b8">No mappings yet.</Text></Flex>}
                    {!getMappings.isLoading && mappings.length > 0 && (
                        <table style={{ width: "100%", borderCollapse: "collapse" }}>
                            <thead><tr style={{ background: "#f8fafc" }}>
                                <th style={s.th}>#</th><th style={s.th}>User</th><th style={s.th}>Role</th><th style={s.th}>Actions</th>
                            </tr></thead>
                            <tbody>
                                {mappings.map((m, i) => (
                                    <tr key={m.id} onMouseEnter={e => (e.currentTarget.style.background = "#f8fafc")} onMouseLeave={e => (e.currentTarget.style.background = "#fff")}>
                                        <td style={{ ...s.td, color: "#94a3b8", width: 40 }}>{i + 1}</td>
                                        <td style={{ ...s.td, fontWeight: 600 }}>{m.userName ?? `User #${m.userId}`}</td>
                                        <td style={s.td}>
                                            <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: "rgba(13,148,136,0.08)", color: "#0d9488" }}>{m.roleName ?? `Role #${m.roleId}`}</span>
                                        </td>
                                        <td style={s.td}>
                                            <HStack gap={2}>
                                                <button onClick={() => { setForm({ userId: String(m.userId), roleId: String(m.roleId) }); setEditId(m.id); }}
                                                    style={{ padding: "5px 8px", borderRadius: 7, border: "1px solid #e0f2fe", background: "#f0f9ff", color: "#0891b2", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontSize: 11, fontWeight: 600 }}>
                                                    <Pencil size={12} /> Edit
                                                </button>
                                                <button onClick={() => setDeleteTarget({ id: m.id, name: m.userName ?? String(m.userId) })}
                                                    style={{ padding: "5px 8px", borderRadius: 7, border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", cursor: "pointer", display: "flex", alignItems: "center", fontSize: 11 }}>
                                                    <Trash2 size={12} />
                                                </button>
                                            </HStack>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </Box>
            </Flex>
        </Box>
    );
}
