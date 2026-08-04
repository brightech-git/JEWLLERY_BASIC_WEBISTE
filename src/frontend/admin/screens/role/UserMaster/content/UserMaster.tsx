"use client";
import { useState } from "react";
import { Box, Flex, Text, Button, HStack, Spinner } from "@chakra-ui/react";
import { Plus, Trash2, Eye, EyeOff } from "lucide-react";
import { CapitalizedInput } from "@/frontend/admin/components/ui/CapitalizedInput";
import { NativeSelectWrapper } from "@/frontend/admin/components/ui/NativeSelectWrapper";
import { toaster } from "@/frontend/admin/components/ui/toaster";
import { useUserMaster } from "@/frontend/admin/screens/role/UserMaster/hook/useUserMaster";
import { AdminUser, AdminUserDto } from "@/frontend/admin/screens/role/UserMaster/service/UserMasterService";

const s = {
  card: { background: "#fff", borderRadius: 14, border: "1px solid #f1f5f9", boxShadow: "0 2px 12px rgba(0,0,0,0.05)" } as React.CSSProperties,
  header: { background: "linear-gradient(135deg,#0d9488,#0891b2)", padding: "12px 16px", borderRadius: "14px 14px 0 0" } as React.CSSProperties,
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
        <p style={{ fontSize: 15, fontWeight: 800, color: "#111827", margin: "0 0 6px" }}>Delete User</p>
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

export default function UserMasterPage() {
  const { getAll, createUser, deleteUser } = useUserMaster();

  const users: AdminUser[] = getAll?.data?.data ?? [];

  console.log(users,'users')

  const [form, setForm] = useState<AdminUserDto>({ name: "", password: "", active: "Y" });
  const [showPwd, setShowPwd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);

  const set = (f: keyof AdminUserDto, v: string) => setForm(p => ({ ...p, [f]: v }));

  const handleSubmit = () => {
    if (!form.name.trim()) return toaster.create({ title: "Name is required", type: "error", duration: 2500 });
    if (!form.password || form.password.length < 6) return toaster.create({ title: "Password must be at least 6 characters", type: "error", duration: 2500 });
    createUser.mutate(form, {
      onSuccess: () => { toaster.create({ title: "User created", type: "success", duration: 2000 }); setForm({ name: "", password: "", active: "Y" }); },
      onError: (e: Error) => toaster.create({ title: e.message, type: "error", duration: 3000 }),
    });
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteUser.mutate(deleteTarget.id, {
      onSuccess: () => { toaster.create({ title: "User deleted", type: "success", duration: 2000 }); setDeleteTarget(null); },
      onError: (e: Error) => { toaster.create({ title: e.message, type: "error", duration: 3000 }); setDeleteTarget(null); },
    });
  };

  return (
    <Box p={5} bg="#f8fafc" >
      {deleteTarget && <DeleteModal name={deleteTarget.name} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} loading={deleteUser.isPending} />}

      <Flex align="center" justify="space-between" mb={5}>
        <Box>
          <Text fontSize="18px" fontWeight="800" color="#0f172a">User Master</Text>
          <Text fontSize="12px" color="#94a3b8">Manage admin users</Text>
        </Box>
        <Box px={3} py={1} bg="rgba(13,148,136,0.08)" borderRadius={20} border="1px solid rgba(13,148,136,0.15)">
          <Text fontSize="11px" fontWeight="700" color="#0d9488">{users.length} Users</Text>
        </Box>
      </Flex>

      <Flex gap={5} align="flex-start">
        {/* Form */}
        <Box w="300px" flexShrink={0} style={s.card}>
          <div style={s.header}>
            <Text fontSize="13px" fontWeight="700" color="white">New User</Text>
            <Text fontSize="10px" color="rgba(255,255,255,0.7)">Create an admin account</Text>
          </div>
          <Box p={4} display="flex" flexDirection="column" gap={3}>
            <Box>
              <Text fontSize="11px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.06em" mb={1}>Username <span style={{ color: "#f43f5e" }}>*</span></Text>
              <CapitalizedInput field="name" value={form.name} onChange={(_, v) => set("name", v)} placeholder="Enter username" size="sm" />
            </Box>
            <Box>
              <Text fontSize="11px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.06em" mb={1}>Password <span style={{ color: "#f43f5e" }}>*</span></Text>
              <Box position="relative">
                <CapitalizedInput field="password" value={form.password} onChange={(_, v) => set("password", v)} placeholder="Min 6 characters" size="sm" type={showPwd ? "text" : "password"} />
                <button onClick={() => setShowPwd(p => !p)} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#94a3b8" }}>
                  {showPwd ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </Box>
            </Box>
            <Box>
              <Text fontSize="11px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.06em" mb={1}>Status</Text>
              <NativeSelectWrapper value={form.active} onChange={e => set("active", e.target.value)} items={[{ label: "Active", value: "Y" }, { label: "Inactive", value: "N" }]} size="sm" maxWidth="100%" />
            </Box>
            <Button size="sm" onClick={handleSubmit} loading={createUser.isPending} mt={1}
              style={{ background: "linear-gradient(135deg,#0d9488,#0891b2)", color: "#fff", border: "none" }}>
              <Plus size={13} />&nbsp;Create User
            </Button>
          </Box>
        </Box>

        {/* Table */}
        <Box flex={1} style={s.card} overflow="hidden">
          <Flex align="center" justify="space-between" px={4} py={3} borderBottom="1px solid #f1f5f9">
            <Text fontSize="14px" fontWeight="700" color="#0f172a">All Users</Text>
          </Flex>
          {getAll.isLoading && <Flex justify="center" py={12}><Spinner size="md" color="teal.500" /></Flex>}
          {!getAll.isLoading && users?.length === 0 && <Flex justify="center" py={14}><Text fontSize="13px" color="#94a3b8">No users yet.</Text></Flex>}
          {!getAll.isLoading && users.length > 0 && (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr style={{ background: "#f8fafc" }}>
                <th style={s.th}>#</th><th style={s.th}>Username</th><th style={s.th}>Status</th><th style={s.th}>Actions</th>
              </tr></thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u.id} onMouseEnter={e => (e.currentTarget.style.background = "#f8fafc")} onMouseLeave={e => (e.currentTarget.style.background = "#fff")}>
                    <td style={{ ...s.td, color: "#94a3b8", width: 40 }}>{i + 1}</td>
                    <td style={{ ...s.td, fontWeight: 600 }}>{u.name}</td>
                    <td style={s.td}>
                      <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: u.active === "Y" ? "#ecfdf5" : "#fef2f2", color: u.active === "Y" ? "#059669" : "#dc2626" }}>
                        {u.active === "Y" ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td style={s.td}>
                      <button onClick={() => setDeleteTarget({ id: u.id, name: u.name })}
                        style={{ padding: "5px 8px", borderRadius: 7, border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", cursor: "pointer", display: "flex", alignItems: "center", fontSize: 11, fontWeight: 600 }}>
                        <Trash2 size={12} />
                      </button>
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
