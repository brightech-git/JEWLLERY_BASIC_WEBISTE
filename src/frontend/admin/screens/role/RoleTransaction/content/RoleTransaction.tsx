"use client";
import { useState, useMemo } from "react";
import { Box, Flex, Text, Button, Spinner } from "@chakra-ui/react";
import { ShieldCheck, Plus, Save, Trash2, ChevronDown, ChevronRight, Eye } from "lucide-react";
import { SelectCombobox } from "@/frontend/admin/components/ui/SelectComboBox";
import { toaster } from "@/frontend/admin/components/ui/toaster";
import { useRoleMaster } from "@/frontend/admin/screens/role/RoleMaster/hook/useRoleMaster";
import { useModules } from "@/frontend/admin/screens/role/RolePermission/hook/useRolePermission";
import { useRoleTransaction } from "@/frontend/admin/screens/role/RoleTransaction/hook/useRoleTransaction";
import { Module } from "@/frontend/admin/screens/role/RolePermission/service/RolePermissionService";
import { RoleTransactionDto, RoleTransactionService } from "@/frontend/admin/screens/role/RoleTransaction/service/RoleTransactionService";

// ─── Permission Tree ───────────────────────────────────────────────────────────

function PermissionTree({ records, selected, onChange }: { records: Module[]; selected: number[]; onChange(ids: number[]): void }) {
  const [expMod, setExpMod] = useState<Record<number, boolean>>({});
  const [expSub, setExpSub] = useState<Record<number, boolean>>({});
  const toggle = (id: number) => onChange(selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]);
  const toggleGroup = (ids: number[]) => {
    const allIn = ids.every(id => selected.includes(id));
    onChange(allIn ? selected.filter(id => !ids.includes(id)) : [...new Set([...selected, ...ids])]);
  };

  if (records.length === 0) return <Text fontSize="11px" color="#94a3b8" p={3}>No permissions available</Text>;

  return (
    <Box display="flex" flexDirection="column" gap={1}>
      {records.map(mod => {
        const subs = mod.subModulel ?? [];
        const direct = mod.moduleContent ?? [];
        const allLeaves = [...direct.map(c => c.id), ...subs.flatMap(s => (s.moduleContent ?? []).map(c => c.id))];
        const allChecked = allLeaves.length > 0 && allLeaves.every(id => selected.includes(id));
        const someChecked = allLeaves.some(id => selected.includes(id));
        const isOpen = !!expMod[mod.id];
        return (
          <Box key={mod.id} style={{ borderRadius: 8, border: "1px solid #e2e8f0", overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 10px", background: "#f8fafc" }}>
              {allLeaves.length > 0 && (
                <input type="checkbox" checked={allChecked} onChange={() => toggleGroup(allLeaves)}
                  ref={el => { if (el) el.indeterminate = someChecked && !allChecked; }}
                  style={{ accentColor: "#0d9488", cursor: "pointer" }} />
              )}
              <button onClick={() => setExpMod(p => ({ ...p, [mod.id]: !p[mod.id] }))}
                style={{ flex: 1, display: "flex", alignItems: "center", gap: 4, background: "none", border: "none", cursor: "pointer", fontSize: 11, fontWeight: 700, color: "#334155", textAlign: "left" }}>
                <span>{mod.name}</span>
                {allLeaves.length > 0 && <span style={{ fontSize: 10, color: "#94a3b8" }}>({allLeaves.filter(id => selected.includes(id)).length}/{allLeaves.length})</span>}
                {isOpen ? <ChevronDown size={11} color="#94a3b8" /> : <ChevronRight size={11} color="#94a3b8" />}
              </button>
            </div>
            {isOpen && (
              <Box p={1.5} display="flex" flexDirection="column" gap={0.5}>
                {subs.map(sub => {
                  const subLeaves = (sub.moduleContent ?? []).map(c => c.id);
                  const subAll = subLeaves.length > 0 && subLeaves.every(id => selected.includes(id));
                  const subSome = subLeaves.some(id => selected.includes(id));
                  const isSubOpen = !!expSub[sub.id];
                  return (
                    <Box key={sub.id} style={{ borderRadius: 6, border: "1px solid #f1f5f9", overflow: "hidden" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 8px", background: "#f0fdf4" }}>
                        <input type="checkbox" checked={subAll} onChange={() => toggleGroup(subLeaves)}
                          ref={el => { if (el) el.indeterminate = subSome && !subAll; }}
                          style={{ accentColor: "#059669", cursor: "pointer" }} />
                        <button onClick={() => setExpSub(p => ({ ...p, [sub.id]: !p[sub.id] }))}
                          style={{ flex: 1, display: "flex", alignItems: "center", gap: 4, background: "none", border: "none", cursor: "pointer", fontSize: 11, fontWeight: 600, color: "#334155", textAlign: "left" }}>
                          <span>{sub.name}</span>
                          <span style={{ fontSize: 10, color: "#94a3b8" }}>({subLeaves.filter(id => selected.includes(id)).length}/{subLeaves.length})</span>
                          {isSubOpen ? <ChevronDown size={10} color="#94a3b8" /> : <ChevronRight size={10} color="#94a3b8" />}
                        </button>
                      </div>
                      {isSubOpen && (sub.moduleContent ?? []).map(leaf => (
                        <label key={leaf.id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", cursor: "pointer", background: selected.includes(leaf.id) ? "rgba(249,115,22,0.05)" : "white" }}>
                          <input type="checkbox" checked={selected.includes(leaf.id)} onChange={() => toggle(leaf.id)} style={{ accentColor: "#f97316" }} />
                          <span style={{ fontSize: 11, color: "#475569" }}>{leaf.name}</span>
                        </label>
                      ))}
                    </Box>
                  );
                })}
                {direct.map(leaf => (
                  <label key={leaf.id} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 8px", cursor: "pointer", borderRadius: 5, background: selected.includes(leaf.id) ? "rgba(249,115,22,0.05)" : "transparent" }}>
                    <input type="checkbox" checked={selected.includes(leaf.id)} onChange={() => toggle(leaf.id)} style={{ accentColor: "#f97316" }} />
                    <span style={{ fontSize: 11, color: "#475569" }}>{leaf.name}</span>
                  </label>
                ))}
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

interface StagedRow { roleId: string; roleName: string; permissions: number[]; active: boolean }

export default function RoleTransactionPage() {
  const { getRoles } = useRoleMaster();
  const { getList } = useModules();
  const roles = getRoles.data?.data ?? [];
  const contents = getList.data?.data ?? [];

  const [viewroleId, setViewroleId] = useState<number | null>(null);
  const { getByRoleId, saveBulk, remove } = useRoleTransaction(viewroleId);
  const existingRecords = getByRoleId.data?.data ?? [];

  const [form, setForm] = useState({ roleId: "", roleName: "", active: true, permissions: [] as number[] });
  const [staged, setStaged] = useState<(StagedRow & { _id: number })[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const roleItems = useMemo(() => roles.map(r => ({ label: r.roleName, value: String(r.roleId) })), [roles]);
  const viewItems = useMemo(() => roles.map(r => ({ label: r.roleName, value: String(r.roleId) })), [roles]);

  // content id → detail lookup
  const detailMap = useMemo(() => {
    const m: Record<number, { moduleId: number; moduleName: string; subModuleId?: number; subModuleName?: string; contentId: number; contentName: string }> = {};
    for (const mod of contents) {
      console.log(mod,'moduleindetails')
      for (const c of mod.moduleContent ?? []) {
        console.log(c,'contentindirect')
        m[c.id] = { moduleId: mod.id, moduleName: mod.name, contentId: c.id, contentName: c.name };
      }
      for (const sub of mod.subModulel ?? []) {
        for (const c of sub.moduleContent ?? []) {
          m[c.id] = { moduleId: mod.id, moduleName: mod.name, subModuleId: sub.id, subModuleName: sub.name, contentId: c.id, contentName: c.name };
        }
      }
    }
    return m;
  }, [contents]);

  console.log(detailMap,'detailMap')

  const contentLabelMap = useMemo(() => {
    const m: Record<number, string> = {};
    for (const [id, d] of Object.entries(detailMap)) m[Number(id)] = d.contentName;
    return m;
  }, [detailMap]);

  console.log(contentLabelMap,'contentLabelMap')

  const existingcontentIds = useMemo(() => new Set(existingRecords.map(r => r.contentId)), [existingRecords]);

  const handleAddRow = () => {
    if (!form.roleId || form.permissions.length === 0) return toaster.create({ title: "Select role and at least one permission", type: "error", duration: 2500 });

    // Content IDs already staged for this role
    const stagedIds = new Set(staged.filter(r => r.roleId === form.roleId).flatMap(r => r.permissions));
    // Content IDs already saved for this role (if the view role matches)
    const savedIds = Number(form.roleId) === viewroleId ? existingcontentIds : new Set<number>();

    const unique = form.permissions.filter(pid => !stagedIds.has(pid) && !savedIds.has(pid));
    const skipped = form.permissions.length - unique.length;

    if (unique.length === 0) return toaster.create({ title: "All selected permissions are already staged or saved for this role", type: "error", duration: 2500 });
    if (skipped > 0) toaster.create({ title: `${skipped} duplicate(s) skipped`, type: "warning", duration: 2500 });

    setStaged(p => [...p, { roleId: form.roleId, roleName: form.roleName, permissions: unique, active: form.active, _id: Date.now() }]);
    setForm(p => ({ ...p, permissions: [] }));
  };

  const handleSaveAll = async () => {
    if (staged.length === 0) return;
    setSubmitting(true);
    try {
      const payload: RoleTransactionDto[] = staged.flatMap(row =>
        row.permissions.filter(pid => detailMap[pid]).map(pid => {
          const d = detailMap[pid];
          return { roleId: Number(row.roleId), roleName: row.roleName, moduleId: d.moduleId, moduleName: d.moduleName, subModuleId: d.subModuleId ?? null, subModuleName: d.subModuleName ?? null, contentId: d.contentId, contentName: d.contentName, active: row.active };
        })
      );

      // Deduplicate within payload itself
      const seen = new Set<string>();
      const deduped = payload.filter(r => { const k = `${r.roleId}-${r.contentId}`; if (seen.has(k)) return false; seen.add(k); return true; });

      // Fetch existing records from DB for every unique roleId in the payload
      const uniqueRoleIds = [...new Set(deduped.map(r => r.roleId))];
      const dbResults = await Promise.all(uniqueRoleIds.map(id => RoleTransactionService.getByRoleId(id)));
      const dbExisting = new Set<string>();
      dbResults.forEach(res => {
        (res.data ?? []).forEach(r => dbExisting.add(`${r.roleId}-${r.contentId}`));
      });

      const fresh = deduped.filter(r => !dbExisting.has(`${r.roleId}-${r.contentId}`));

      if (fresh.length === 0) return toaster.create({ title: "All permissions already exist for the selected role(s)", type: "error", duration: 2500 });
      await saveBulk.mutateAsync(fresh);
      toaster.create({ title: `${fresh.length} permission(s) saved`, type: "success", duration: 2000 });
      setStaged([]);
    } catch (e: any) {
      toaster.create({ title: e.message, type: "error", duration: 3000 });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box p={5} bg="#f8fafc" >
      <Flex align="center" justify="space-between" mb={5}>
        <Box>
          <Text fontSize="18px" fontWeight="800" color="#0f172a">Role Transaction</Text>
          <Text fontSize="12px" color="#94a3b8">Assign permissions to roles</Text>
        </Box>
      </Flex>

      <Flex gap={4} align="flex-start">
        {/* ── Left: form panel ──────────────────────────────────────────── */}
        <Box w="260px" flexShrink={0} style={{ background: "#fff", borderRadius: 12, border: "1px solid #f1f5f9", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
          <div style={{ background: "linear-gradient(135deg,#0d9488,#0891b2)", padding: "10px 14px", display: "flex", alignItems: "center", gap: 7 }}>
            <ShieldCheck size={14} color="white" />
            <Text fontSize="12px" fontWeight="700" color="white">New Transaction</Text>
          </div>
          <Box p={3} display="flex" flexDirection="column" gap={3}>
            <Box>
              <Text fontSize="10px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.06em" mb={1}>Role <span style={{ color: "#f43f5e" }}>*</span></Text>
              <SelectCombobox value={form.roleId} onChange={v => { const r = roles.find(x => String(x.roleId) === v); setForm(p => ({ ...p, roleId: v, roleName: r?.roleName ?? "" })); }} items={roleItems} placeholder="Select role…" size="xs" />
            </Box>
            <label style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 8, background: form.active ? "#f0fdf4" : "#f8fafc", border: `1px solid ${form.active ? "#bbf7d0" : "#e2e8f0"}`, cursor: "pointer" }}>
              <input type="checkbox" checked={form.active} onChange={e => setForm(p => ({ ...p, active: e.target.checked }))} style={{ accentColor: "#059669" }} />
              <span style={{ fontSize: 12, fontWeight: 600, color: form.active ? "#059669" : "#64748b" }}>Active Permission</span>
            </label>
            <Box>
              <Text fontSize="10px" fontWeight="700" color="#64748b" textTransform="uppercase" letterSpacing="0.06em" mb={1}>Permissions {form.permissions.length > 0 && `(${form.permissions.length})`}</Text>
              {getList.isLoading ? <Flex justify="center" py={6}><Spinner size="xs" /></Flex> : (
                <Box maxH="260px" overflowY="auto" borderRadius={8} border="1px solid #e2e8f0" bg="#f8fafc" p={1.5}>
                  <PermissionTree records={contents} selected={form.permissions} onChange={ids => setForm(p => ({ ...p, permissions: ids }))} />
                </Box>
              )}
            </Box>
            <Button size="xs" onClick={handleAddRow} disabled={!form.roleId || form.permissions.length === 0}
              style={{ background: "#1e293b", color: "#fff", border: "none", borderRadius: 20 }}>
              <Plus size={12} />&nbsp;Add Row(s)
            </Button>
          </Box>
        </Box>

        {/* ── Right: staged + existing ──────────────────────────────────── */}
        <Box flex={1} minW={0} display="flex" flexDirection="column" gap={4}>

          {/* Staged */}
          <Box style={{ background: "#fff", borderRadius: 12, border: "1px solid #f1f5f9", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <Flex align="center" justify="space-between" px={4} py={2.5} borderBottom="1px solid #f8fafc">
              <Flex align="center" gap={2}>
                <Text fontSize="13px" fontWeight="700" color="#0f172a">Staged Transactions</Text>
                <span style={{ padding: "2px 8px", borderRadius: 20, fontSize: 10, fontWeight: 700, background: staged.length > 0 ? "rgba(249,115,22,0.1)" : "#f1f5f9", color: staged.length > 0 ? "#f97316" : "#94a3b8" }}>{staged.length}</span>
              </Flex>
              {staged.length > 0 && (
                <Button size="xs" loading={submitting} onClick={handleSaveAll}
                  style={{ background: "#4f46e5", color: "#fff", border: "none" }}>
                  <Save size={12} />&nbsp;Save All
                </Button>
              )}
            </Flex>
            {staged.length === 0 ? (
              <Flex justify="center" py={12}><Text fontSize="12px" color="#94a3b8">No rows added yet. Select role + permissions, then click Add Row(s).</Text></Flex>
            ) : (
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead><tr style={{ background: "#f8fafc" }}>
                  {["#", "Role", "Status", "Permissions", ""].map(h => <th key={h} style={{ padding: "9px 14px", fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.07em", textAlign: "left" }}>{h}</th>)}
                </tr></thead>
                <tbody>
                  {staged.map((row, i) => (
                    <tr key={row._id} onMouseEnter={e => (e.currentTarget.style.background = "#f8fafc")} onMouseLeave={e => (e.currentTarget.style.background = "#fff")}>
                      <td style={{ padding: "10px 14px", fontSize: 12, color: "#94a3b8" }}>{i + 1}</td>
                      <td style={{ padding: "10px 14px", fontSize: 12, fontWeight: 600, color: "#334155" }}>{row.roleName}</td>
                      <td style={{ padding: "10px 14px", fontSize: 12 }}>
                        <span style={{ padding: "2px 8px", borderRadius: 20, fontSize: 10, fontWeight: 600, background: row.active ? "#ecfdf5" : "#fef2f2", color: row.active ? "#059669" : "#dc2626" }}>{row.active ? "Active" : "Inactive"}</span>
                      </td>
                      <td style={{ padding: "10px 14px", fontSize: 12 }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                          {row.permissions.slice(0, 4).map(pid => (
                            <span key={pid} style={{ padding: "2px 7px", borderRadius: 20, fontSize: 10, fontWeight: 600, background: "rgba(249,115,22,0.08)", color: "#f97316", border: "1px solid rgba(249,115,22,0.2)" }}>{contentLabelMap[pid] ?? pid}</span>
                          ))}
                          {row.permissions.length > 4 && <span style={{ padding: "2px 7px", borderRadius: 20, fontSize: 10, background: "#f1f5f9", color: "#64748b" }}>+{row.permissions.length - 4}</span>}
                        </div>
                      </td>
                      <td style={{ padding: "10px 14px" }}>
                        <button onClick={() => setStaged(p => p.filter(r => r._id !== row._id))}
                          style={{ padding: "4px 7px", borderRadius: 6, border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", cursor: "pointer", display: "flex" }}>
                          <Trash2 size={12} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Box>

          {/* Existing records viewer */}
          <Box style={{ background: "#fff", borderRadius: 12, border: "1px solid #f1f5f9", overflow: "hidden", boxShadow: "0 2px 8px rgba(0,0,0,0.04)" }}>
            <Flex align="center" gap={3} px={4} py={2.5} borderBottom="1px solid #f8fafc">
              <Eye size={14} color="#94a3b8" />
              <Text fontSize="13px" fontWeight="700" color="#0f172a">Existing Records by Role</Text>
              <Box ml="auto" w="180px">
                <SelectCombobox value={String(viewroleId ?? "")} onChange={v => setViewroleId(v ? Number(v) : null)} items={viewItems} placeholder="Select role…" size="xs" />
              </Box>
            </Flex>
            {getByRoleId.isLoading ? <Flex justify="center" py={8}><Spinner size="sm" color="teal.500" /></Flex>
              : existingRecords.length === 0 ? <Flex justify="center" py={8}><Text fontSize="12px" color="#94a3b8">{viewroleId ? "No records for this role." : "Select a role to view records."}</Text></Flex>
                : (
                  <Box maxH="260px" overflowY="auto">
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                      <thead><tr style={{ background: "#f8fafc", position: "sticky", top: 0 }}>
                        {["#", "Role", "Module", "Sub-Module", "Content", "Status"].map(h => <th key={h} style={{ padding: "9px 14px", fontSize: 10, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.07em", textAlign: "left" }}>{h}</th>)}
                      </tr></thead>
                      <tbody>
                        {existingRecords.map((r, i) => (
                          <tr key={r.sno} onMouseEnter={e => (e.currentTarget.style.background = "#f8fafc")} onMouseLeave={e => (e.currentTarget.style.background = "#fff")}>
                            <td style={{ padding: "9px 14px", fontSize: 12, color: "#94a3b8" }}>{i + 1}</td>
                            <td style={{ padding: "9px 14px", fontSize: 12, fontWeight: 600 }}>{r.roleName}</td>
                            <td style={{ padding: "9px 14px", fontSize: 12 }}>{r.moduleName}</td>
                            <td style={{ padding: "9px 14px", fontSize: 12, color: "#64748b" }}>{r.subModuleName ?? "–"}</td>
                            <td style={{ padding: "9px 14px", fontSize: 12 }}>{r.contentName}</td>
                            <td style={{ padding: "9px 14px", fontSize: 12 }}>
                              <span style={{ padding: "2px 8px", borderRadius: 20, fontSize: 10, fontWeight: 600, background: r.active ? "#ecfdf5" : "#fef2f2", color: r.active ? "#059669" : "#dc2626" }}>{r.active ? "Active" : "Inactive"}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Box>
                )}
          </Box>
        </Box>
      </Flex>
    </Box>
  );
}
