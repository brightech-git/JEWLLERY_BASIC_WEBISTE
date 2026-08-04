"use client";
import { useState, useMemo } from "react";
import { Box, Flex, Text, Button, Spinner, Tabs } from "@chakra-ui/react";
import {
    Layers, LayoutGrid, FileText, Eye, Plus, Trash2,
    Pencil, Save, X, ChevronDown, ChevronRight, ShieldCheck,
} from "lucide-react";
import { SelectCombobox } from "@/frontend/admin/components/ui/SelectComboBox";
import { toaster } from "@/frontend/admin/components/ui/toaster";
import { useModules, useSubModules, useContents } from "@/frontend/admin/screens/role/RolePermission/hook/useRolePermission";
import { Module, SubModule, Content } from "@/frontend/admin/screens/role/RolePermission/service/RolePermissionService";
import { MENU_CONFIG } from "@/frontend/admin/component/admin/sidebar/menuConfig";

// ─── Brand gradient (violet.600 → violet.800) ─────────────────────────────────
const BRAND_GRAD = "linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)";

// ─── Static menu option helpers ───────────────────────────────────────────────
const moduleOptions = MENU_CONFIG.map(m => ({ label: m.title, value: m.id }));

const subModuleOptions = MENU_CONFIG.flatMap(p =>
    (p.children ?? []).filter(c => c.children?.length)
        .map(c => ({ label: c.title, value: c.id, parentId: p.id }))
);

const leafOptions = (parentId: string, subId?: string): { label: string; value: string }[] => {
    const parent = MENU_CONFIG.find(m => m.id === parentId);
    if (!parent) return [];
    if (subId) {
        const sub = parent.children?.find(c => c.id === subId);
        return (sub?.children ?? []).filter(l => l.path).map(l => ({ label: l.title, value: l.id }));
    }
    return (parent.children ?? []).filter(l => l.path).map(l => ({ label: l.title, value: l.id }));
};

// ─── FieldLabel ───────────────────────────────────────────────────────────────
function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
    return (
        <Text
            fontFamily="ui" fontSize="10px" fontWeight="700" letterSpacing="wider"
            textTransform="uppercase" color="text.muted" mb={1}
        >
            {children}
            {required && <span style={{ color: "#ef4444", marginLeft: 2 }}>*</span>}
        </Text>
    );
}

// ─── SectionBadge ─────────────────────────────────────────────────────────────
function SectionBadge({ count, color = "#7c3aed" }: { count: number; color?: string }) {
    return (
        <span style={{
            display: "inline-flex", alignItems: "center",
            padding: "2px 10px", borderRadius: 999,
            fontSize: 10, fontWeight: 700, letterSpacing: "0.04em",
            background: `${color}18`, color,
            fontFamily: "var(--font-plus-jakarta-sans, system-ui)",
        }}>
            {count}
        </span>
    );
}

// ─── StatusPill ───────────────────────────────────────────────────────────────
function StatusPill({ label, bg, color }: { label: string; bg: string; color: string }) {
    return (
        <span style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            padding: "2px 10px", borderRadius: 999, fontSize: 10, fontWeight: 600,
            background: bg, color,
            fontFamily: "var(--font-plus-jakarta-sans, system-ui)",
        }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: color, flexShrink: 0 }} />
            {label}
        </span>
    );
}

// ─── ActionButtons (edit + delete) ────────────────────────────────────────────
function ActionButtons({ onEdit, onDelete }: { onEdit(): void; onDelete(): void }) {
    return (
        <Flex gap={1.5}>
            <button onClick={onEdit} style={{
                padding: "5px 7px", borderRadius: 7, cursor: "pointer", display: "flex", alignItems: "center",
                border: "1px solid #ddd6fe", background: "#f5f3ff", color: "#7c3aed", transition: "background 0.15s",
            }}>
                <Pencil size={11} />
            </button>
            <button onClick={onDelete} style={{
                padding: "5px 7px", borderRadius: 7, cursor: "pointer", display: "flex", alignItems: "center",
                border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", transition: "background 0.15s",
            }}>
                <Trash2 size={11} />
            </button>
        </Flex>
    );
}

// ─── DeleteModal ──────────────────────────────────────────────────────────────
function DeleteModal({ open, onConfirm, onCancel, loading }: {
    open: boolean; onConfirm(): void; onCancel(): void; loading: boolean;
}) {
    if (!open) return null;
    return (
        <div style={{
            position: "fixed", inset: 0, zIndex: 1400,
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "rgba(15,15,15,0.35)", backdropFilter: "blur(4px)",
        }}>
            <Box
                bg="bg.card" borderRadius="xl"
                boxShadow="0 20px 60px rgba(0,0,0,0.18)"
                p={6} w="300px"
                border="1px solid" borderColor="border.default"
            >
                <Flex align="center" gap={3} mb={5}>
                    <Box
                        w={10} h={10} borderRadius="full"
                        bg="#fef2f2" display="flex" alignItems="center" justifyContent="center" flexShrink={0}
                    >
                        <Trash2 size={17} color="#dc2626" />
                    </Box>
                    <Box>
                        <Text fontFamily="ui" fontSize="sm" fontWeight="700" color="text.primary">
                            Delete Record
                        </Text>
                        <Text fontFamily="ui" fontSize="xs" color="text.muted" mt={0.5}>
                            This action cannot be undone.
                        </Text>
                    </Box>
                </Flex>
                <Flex gap={2}>
                    <Button
                        flex={1} size="sm" variant="outline"
                        fontFamily="ui" fontSize="xs" fontWeight="600"
                        borderRadius="full" onClick={onCancel}
                    >
                        Cancel
                    </Button>
                    <Button
                        flex={1} size="sm" fontFamily="ui" fontSize="xs" fontWeight="600"
                        borderRadius="full" loading={loading} onClick={onConfirm}
                        style={{ background: "#dc2626", color: "#fff", border: "none" }}
                    >
                        Delete
                    </Button>
                </Flex>
            </Box>
        </div>
    );
}

// ─── FormCard ────────────────────────────────────────────────────────────────
function FormCard({ title, icon, children, onSubmit, onCancel, loading, editMode }: {
    title: string; icon: React.ReactNode; children: React.ReactNode;
    onSubmit(): void; onCancel?(): void; loading: boolean; editMode?: boolean;
}) {
    return (
        <Box
            w="270px" flexShrink={0}
            bg="bg.card" borderRadius="xl"
            border="1px solid" borderColor="border.default"
            boxShadow="sm" overflow="hidden"
        >
            {/* Header */}
            <Flex align="center" gap={2.5} px={4} py={3} style={{ background: BRAND_GRAD }}>
                <Box color="white" opacity={0.85} display="flex">{icon}</Box>
                <Text fontFamily="ui" fontSize="xs" fontWeight="700" color="white" letterSpacing="wide">
                    {title}
                </Text>
            </Flex>

            {/* Body */}
            <Box p={4} display="flex" flexDirection="column" gap={3}>
                {children}
                <Flex gap={2} mt={0.5}>
                    <Button
                        flex={1} size="xs" loading={loading} onClick={onSubmit}
                        borderRadius="full" fontFamily="ui" fontSize="xs" fontWeight="700"
                        style={{ background: BRAND_GRAD, color: "#fff", border: "none" }}
                        _hover={{ opacity: 0.9 }}
                    >
                        {editMode
                            ? <><Save size={11} style={{ marginRight: 4 }} />Update</>
                            : <><Plus size={11} style={{ marginRight: 4 }} />Create</>}
                    </Button>
                    {editMode && onCancel && (
                        <button onClick={onCancel} style={{
                            padding: "4px 12px", borderRadius: 999, cursor: "pointer", display: "flex",
                            alignItems: "center", border: "1px solid #e5e7eb",
                            background: "#f9fafb", color: "#6b7280", fontSize: 12,
                        }}>
                            <X size={12} />
                        </button>
                    )}
                </Flex>
            </Box>
        </Box>
    );
}

// ─── DataTable ────────────────────────────────────────────────────────────────
function DataTable({ cols, rows, loading, title, count }: {
    cols: string[]; rows: React.ReactNode[][]; loading: boolean; title?: string; count?: number;
}) {
    return (
        <Box flex={1} bg="bg.card" borderRadius="xl" border="1px solid" borderColor="border.default" boxShadow="sm" overflow="hidden">
            {title && (
                <Flex align="center" justify="space-between" px={4} py={3} borderBottom="1px solid" borderColor="border.default">
                    <Text fontFamily="ui" fontSize="xs" fontWeight="700" color="text.secondary"
                        textTransform="uppercase" letterSpacing="wider">
                        {title}
                    </Text>
                    {count !== undefined && <SectionBadge count={count} />}
                </Flex>
            )}
            {loading ? (
                <Flex justify="center" py={12}><Spinner size="sm" color="violet.500" /></Flex>
            ) : rows.length === 0 ? (
                <Flex direction="column" align="center" justify="center" py={12} gap={2}>
                    <Box color="text.muted" opacity={0.4}><FileText size={28} /></Box>
                    <Text fontFamily="ui" fontSize="xs" color="text.muted">No records yet.</Text>
                </Flex>
            ) : (
                <Box overflowY="auto" maxH="420px">
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr style={{ background: "#f7f5f1" }}>
                                {cols.map(c => (
                                    <th key={c} style={{
                                        padding: "9px 16px", textAlign: "left", fontSize: 10,
                                        fontWeight: 700, color: "#9ca3af", textTransform: "uppercase",
                                        letterSpacing: "0.08em", whiteSpace: "nowrap",
                                        fontFamily: "var(--font-plus-jakarta-sans, system-ui)",
                                    }}>
                                        {c}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row, i) => (
                                <tr key={i}
                                    onMouseEnter={e => (e.currentTarget.style.background = "#f9fafb")}
                                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                                    style={{ transition: "background 0.1s" }}
                                >
                                    {row.map((cell, j) => (
                                        <td key={j} style={{
                                            padding: "10px 16px", fontSize: 12, color: "#374151",
                                            borderBottom: "1px solid #f3f4f6",
                                            fontFamily: "var(--font-geist-sans, system-ui)",
                                        }}>
                                            {cell}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </Box>
            )}
        </Box>
    );
}

// ─── PageCheckbox ─────────────────────────────────────────────────────────────
function PageCheckbox({ options, selected, onChange }: {
    options: { label: string; value: string }[];
    selected: string[];
    onChange: (v: string[]) => void;
}) {
    return (
        <Box
            maxH="156px" overflowY="auto"
            bg="bg.subtle" borderRadius="lg" border="1px solid" borderColor="border.default"
            p={2} display="flex" flexDirection="column" gap={0.5}
        >
            {options.map(opt => {
                const checked = selected.includes(opt.value);
                return (
                    <label key={opt.value} style={{
                        display: "flex", alignItems: "center", gap: 8, cursor: "pointer",
                        padding: "5px 8px", borderRadius: 8,
                        background: checked ? "rgba(124,58,237,0.07)" : "transparent",
                        transition: "background 0.12s",
                    }}>
                        <input
                            type="checkbox"
                            checked={checked}
                            onChange={e => onChange(e.target.checked
                                ? [...selected, opt.value]
                                : selected.filter(p => p !== opt.value)
                            )}
                            style={{ accentColor: "#7c3aed", width: 13, height: 13 }}
                        />
                        <span style={{
                            fontSize: 11, color: "#374151",
                            fontFamily: "var(--font-geist-sans, system-ui)",
                        }}>
                            {opt.label}
                        </span>
                    </label>
                );
            })}
        </Box>
    );
}

// ─── Tab 1: Module ────────────────────────────────────────────────────────────
function ModuleTab() {
    const { getAll, create, update, remove } = useModules();
    const modules = (Array.isArray(getAll.data) ? getAll.data : (getAll.data as { data?: Module[] })?.data ?? []) as Module[];

    const [selected, setSelected] = useState("");
    const [editId, setEditId] = useState<number | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const reset = () => { setSelected(""); setEditId(null); };

    const handleSubmit = () => {
        if (!selected) return toaster.create({ title: "Select a module", type: "error", duration: 2000 });
        const node = MENU_CONFIG.find(m => m.id === selected);
        if (!node) return;
        const isDup = modules.some(m => m.name.toLowerCase() === node.title.toLowerCase() && m.id !== editId);
        if (isDup) return toaster.create({ title: "Module already exists", type: "error", duration: 2000 });

        const cbs = {
            onSuccess: () => { toaster.create({ title: editId ? "Module updated" : "Module created", type: "success", duration: 2000 }); reset(); },
            onError: (e: Error) => toaster.create({ title: e.message, type: "error", duration: 3000 }),
        };
        editId
            ? update.mutate({ id: editId, data: { name: selected, displayOrder: 1, active: true } }, cbs)
            : create.mutate({ name: selected, displayOrder: 1, active: true }, cbs);
    };

    const handleEdit = (row: { id: number; name: string }) => { setSelected(row.name); setEditId(row.id); };
    const handleDelete = () => remove.mutate(deleteId!, {
        onSuccess: () => { toaster.create({ title: "Module deleted", type: "success", duration: 2000 }); setDeleteId(null); },
        onError: (e: Error) => { toaster.create({ title: e.message, type: "error", duration: 3000 }); setDeleteId(null); },
    });

    return (
        <>
            <DeleteModal open={!!deleteId} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} loading={remove.isPending} />
            <Flex gap={3} align="flex-start">
                <FormCard
                    title={editId ? "Edit Module" : "New Module"}
                    icon={<Layers size={14} />}
                    onSubmit={handleSubmit} onCancel={reset}
                    loading={create.isPending || update.isPending} editMode={!!editId}
                >
                    <Box>
                        <FieldLabel required>Module</FieldLabel>
                        <SelectCombobox value={selected} onChange={setSelected} items={moduleOptions} placeholder="Select module…" size="xs" />
                    </Box>
                </FormCard>

                <DataTable
                    title="All Modules" count={modules.length}
                    cols={["#", "Module Name", "Status", "Actions"]}
                    loading={getAll.isLoading}
                    rows={modules.map((m, i) => [
                        <span style={{ color: "#9ca3af", fontWeight: 500 }}>{i + 1}</span>,
                        <span style={{ fontWeight: 600, color: "#111827" }}>{m.name}</span>,
                        <StatusPill label="Active" bg="#f0fdf4" color="#16a34a" />,
                        <ActionButtons onEdit={() => handleEdit(m)} onDelete={() => setDeleteId(m.id)} />,
                    ])}
                />
            </Flex>
        </>
    );
}

// ─── Tab 2: Sub Module ────────────────────────────────────────────────────────
function SubModuleTab() {
    const { getAll: mods } = useModules();
    const modules = (Array.isArray(mods.data) ? mods.data : (mods.data as { data?: Module[] })?.data ?? []) as Module[];

    const [modId, setModId] = useState("");
    const [subSel, setSubSel] = useState("");
    const [editId, setEditId] = useState<number | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const dbMod = modules.find(m => m.name === modId);
    const { getAll: subAll, create, update, remove } = useSubModules(dbMod?.id ?? null);
    const subs = (Array.isArray(subAll.data) ? subAll.data : (subAll.data as { data?: SubModule[] })?.data ?? []) as SubModule[];

    const filteredSubs = useMemo(() => subModuleOptions.filter(o => o.parentId === modId), [modId]);
    const modItems = useMemo(() => modules.map(m => ({ label: m.name, value: m.name })), [modules]);

    const reset = () => { setSubSel(""); setEditId(null); };

    const handleSubmit = () => {
        if (!modId || !subSel) return toaster.create({ title: "Select module and sub-module", type: "error", duration: 2000 });
        const isDup = subs.some(s => s.name.toLowerCase() === subSel.toLowerCase() && s.id !== editId);
        if (isDup) return toaster.create({ title: "Sub-module already exists", type: "error", duration: 2000 });

        const payload = { name: subSel, displayOrder: 1, active: true };
        const cbs = {
            onSuccess: () => { toaster.create({ title: editId ? "Sub-module updated" : "Sub-module created", type: "success", duration: 2000 }); reset(); },
            onError: (e: Error) => toaster.create({ title: e.message, type: "error", duration: 3000 }),
        };
        editId
            ? update.mutate({ id: editId, data: payload }, cbs)
            : create.mutate(payload, cbs);
    };

    const handleEdit = (row: { id: number; name: string; module?: { name: string } }) => {
        setModId(row.module?.name ?? ""); setSubSel(row.name); setEditId(row.id);
    };
    const handleDelete = () => remove.mutate(deleteId!, {
        onSuccess: () => { toaster.create({ title: "Sub-module deleted", type: "success", duration: 2000 }); setDeleteId(null); },
        onError: (e: Error) => { toaster.create({ title: e.message, type: "error", duration: 3000 }); setDeleteId(null); },
    });

    return (
        <>
            <DeleteModal open={!!deleteId} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} loading={remove.isPending} />
            <Flex gap={3} align="flex-start">
                <FormCard
                    title={editId ? "Edit Sub-Module" : "New Sub-Module"}
                    icon={<LayoutGrid size={14} />}
                    onSubmit={handleSubmit} onCancel={reset}
                    loading={create.isPending || update.isPending} editMode={!!editId}
                >
                    <Box>
                        <FieldLabel required>Parent Module</FieldLabel>
                        <SelectCombobox value={modId} onChange={v => { setModId(v); setSubSel(""); }}
                            items={modItems} placeholder="Select module…" size="xs" />
                    </Box>
                    {modId && (
                        <Box>
                            <FieldLabel required>Sub-Module</FieldLabel>
                            <SelectCombobox value={subSel} onChange={setSubSel}
                                items={filteredSubs} placeholder="Select sub-module…" size="xs" />
                        </Box>
                    )}
                </FormCard>

                <DataTable
                    title="All Sub-Modules" count={subs.length}
                    cols={["#", "Sub-Module", "Parent Module", "Status", "Actions"]}
                    loading={subAll.isLoading}
                    rows={subs.map((s, i) => [
                        <span style={{ color: "#9ca3af", fontWeight: 500 }}>{i + 1}</span>,
                        <span style={{ fontWeight: 600, color: "#111827" }}>{s.name}</span>,
                        <StatusPill label={s.module?.name ?? "–"} bg="#f5f3ff" color="#7c3aed" />,
                        <StatusPill label="Active" bg="#f0fdf4" color="#16a34a" />,
                        <ActionButtons onEdit={() => handleEdit(s)} onDelete={() => setDeleteId(s.id)} />,
                    ])}
                />
            </Flex>
        </>
    );
}

// ─── Tab 3: Content ───────────────────────────────────────────────────────────
function ContentTab() {
    const { getAll: mods } = useModules();
    const modules = (Array.isArray(mods.data) ? mods.data : (mods.data as { data?: Module[] })?.data ?? []) as Module[];

    const [modId, setModId] = useState("");
    const [subId, setSubId] = useState("");
    const [pages, setPages] = useState<string[]>([]);
    const [editId, setEditId] = useState<number | null>(null);
    const [deleteId, setDeleteId] = useState<number | null>(null);

    const dbMod = modules.find(m => m.name === modId);
    const { getAll: subAll } = useSubModules(dbMod?.id ?? null);
    const subs = (Array.isArray(subAll.data) ? subAll.data : (subAll.data as { data?: SubModule[] })?.data ?? []) as SubModule[];
    const dbSub = subs.find(s => s.name === subId);

    const { getByModule, getBySubModule, createUnderModule, createUnderSubModule, update, remove } =
        useContents(dbMod?.id ?? null, dbSub?.id ?? null);

    const toArr = (d: unknown) => (Array.isArray(d) ? d : (d as { data?: Content[] })?.data ?? []) as Content[];
    const rows = dbSub ? toArr(getBySubModule.data) : toArr(getByModule.data);
    const tableLoading = dbSub ? getBySubModule.isLoading : getByModule.isLoading;

    const filteredSubs = useMemo(() => subs.map(s => ({ label: s.name, value: s.name })), [subs]);
    const modItems = useMemo(() => modules.map(m => ({ label: m.name, value: m.name })), [modules]);
    const availableLeaves = leafOptions(modId, subId || undefined);
    const hasSubs = filteredSubs.length > 0;

    const reset = () => { setPages([]); setEditId(null); };

    const handleSubmit = () => {
        if (!modId || pages.length === 0) return toaster.create({ title: "Select module and at least one page", type: "error", duration: 2000 });

        const existingRows = dbSub ? toArr(getBySubModule.data) : toArr(getByModule.data);
        const isDup = existingRows.some(item => pages.includes(item.name) && item.id !== editId);
        if (isDup) return toaster.create({
            title: dbSub ? "Content already exists for this sub-module" : "Content already exists for this module",
            type: "error", duration: 2000,
        });

        if (editId) {
            update.mutate({ id: editId, data: { name: pages[0], displayOrder: 1, active: true } }, {
                onSuccess: () => { toaster.create({ title: "Content updated", type: "success", duration: 2000 }); reset(); },
                onError: (e: Error) => toaster.create({ title: e.message, type: "error", duration: 3000 }),
            });
            return;
        }

        const mutation = dbSub ? createUnderSubModule : createUnderModule;
        let done = 0;
        pages.forEach(pid => {
            mutation.mutate({ name: pid, displayOrder: 1, active: true }, {
                onSuccess: () => { done++; if (done === pages.length) { toaster.create({ title: `${done} content(s) created`, type: "success", duration: 2000 }); reset(); } },
                onError: (e: Error) => toaster.create({ title: e.message, type: "error", duration: 3000 }),
            });
        });
    };

    const handleEdit = (row: { id: number; name: string; module?: { name: string }; subModule?: { name: string } }) => {
        setModId(row.module?.name ?? ""); setSubId(row.subModule?.name ?? "");
        setPages([row.name]); setEditId(row.id);
    };
    const handleDelete = () => remove.mutate(deleteId!, {
        onSuccess: () => { toaster.create({ title: "Content deleted", type: "success", duration: 2000 }); setDeleteId(null); },
        onError: (e: Error) => { toaster.create({ title: e.message, type: "error", duration: 3000 }); setDeleteId(null); },
    });

    return (
        <>
            <DeleteModal open={!!deleteId} onConfirm={handleDelete} onCancel={() => setDeleteId(null)} loading={remove.isPending} />
            <Flex gap={3} align="flex-start">
                <FormCard
                    title={editId ? "Edit Content" : "New Content"}
                    icon={<FileText size={14} />}
                    onSubmit={handleSubmit} onCancel={reset}
                    loading={createUnderModule.isPending || createUnderSubModule.isPending || update.isPending}
                    editMode={!!editId}
                >
                    <Box>
                        <FieldLabel required>Module</FieldLabel>
                        <SelectCombobox value={modId} onChange={v => { setModId(v); setSubId(""); setPages([]); }}
                            items={modItems} placeholder="Select module…" size="xs" />
                    </Box>
                    {modId && hasSubs && (
                        <Box>
                            <FieldLabel>Sub-Module</FieldLabel>
                            <SelectCombobox value={subId} onChange={v => { setSubId(v); setPages([]); }}
                                items={filteredSubs} placeholder="Select sub-module…" size="xs" />
                        </Box>
                    )}
                    {modId && (!hasSubs || subId) && availableLeaves.length > 0 && (
                        <Box>
                            <FieldLabel required>
                                Pages{pages.length > 0 && (
                                    <span style={{ color: "#7c3aed", fontWeight: 600, marginLeft: 4 }}>
                                        ({pages.length} selected)
                                    </span>
                                )}
                            </FieldLabel>
                            <PageCheckbox options={availableLeaves} selected={pages} onChange={setPages} />
                        </Box>
                    )}
                    {modId && hasSubs && !subId && (
                        <Text fontFamily="ui" fontSize="10px" color="text.muted" fontStyle="italic">
                            Select a sub-module to see available pages.
                        </Text>
                    )}
                </FormCard>

                <DataTable
                    title="All Contents" count={rows.length}
                    cols={["#", "Content", "Module", "Sub-Module", "Status", "Actions"]}
                    loading={tableLoading}
                    rows={rows.map((c, i) => [
                        <span style={{ color: "#9ca3af", fontWeight: 500 }}>{i + 1}</span>,
                        <span style={{ fontWeight: 600, color: "#111827" }}>{c.name}</span>,
                        <StatusPill label={c.module?.name ?? "–"} bg="#f5f3ff" color="#7c3aed" />,
                        <span style={{ fontSize: 11, color: "#9ca3af" }}>{c.subModule?.name ?? "–"}</span>,
                        <StatusPill label="Active" bg="#f0fdf4" color="#16a34a" />,
                        <ActionButtons onEdit={() => handleEdit(c)} onDelete={() => setDeleteId(c.id)} />,
                    ])}
                />
            </Flex>
        </>
    );
}

// ─── Tab 4: View ──────────────────────────────────────────────────────────────
function ViewTab() {
    const { getList } = useModules();
    const data = (Array.isArray(getList.data) ? getList.data : (getList.data as { data?: Module[] })?.data ?? []) as Module[];
    const [expanded, setExpanded] = useState<Record<number, boolean>>({});
    const [expandedSub, setExpandedSub] = useState<Record<number, boolean>>({});

    if (getList.isLoading) return (
        <Flex justify="center" align="center" py={20}>
            <Spinner size="md" color="violet.500" />
        </Flex>
    );

    return (
        <Box display="flex" flexDirection="column" gap={2.5}>
            {data.length === 0 && (
                <Flex direction="column" align="center" justify="center" py={20} gap={3}>
                    <Box color="text.muted" opacity={0.3}><ShieldCheck size={40} /></Box>
                    <Text fontFamily="ui" fontSize="sm" color="text.muted">No modules configured yet.</Text>
                </Flex>
            )}
            {data.map(mod => {
                const isOpen = !!expanded[mod.id];
                const subs = mod.subModulel ?? [];
                const direct = mod.moduleContent ?? [];
                const total = direct.length + subs.reduce((acc, s) => acc + (s.moduleContent?.length ?? 0), 0);

                return (
                    <Box
                        key={mod.id}
                        bg="bg.card" borderRadius="xl"
                        border="1px solid" borderColor={isOpen ? "violet.200" : "border.default"}
                        boxShadow={isOpen ? "0 4px 20px rgba(124,58,237,0.08)" : "sm"}
                        overflow="hidden"
                        style={{ transition: "box-shadow 0.2s, border-color 0.2s" }}
                    >
                        {/* Module row */}
                        <button
                            onClick={() => setExpanded(p => ({ ...p, [mod.id]: !p[mod.id] }))}
                            style={{
                                width: "100%", display: "flex", alignItems: "center", gap: 12,
                                padding: "12px 16px", background: "none", border: "none",
                                cursor: "pointer", textAlign: "left",
                            }}
                        >
                            <span style={{
                                width: 34, height: 34, borderRadius: 10, flexShrink: 0,
                                background: isOpen ? "#7c3aed" : "#f5f3ff",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                transition: "background 0.2s",
                            }}>
                                <Layers size={15} color={isOpen ? "#fff" : "#7c3aed"} />
                            </span>
                            <span style={{
                                flex: 1, fontSize: 13, fontWeight: 700, color: "#111827",
                                fontFamily: "var(--font-plus-jakarta-sans, system-ui)",
                            }}>
                                {mod.name}
                            </span>
                            {total > 0 && <SectionBadge count={total} />}
                            <span style={{ color: "#9ca3af", display: "flex" }}>
                                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                            </span>
                        </button>

                        {/* Expanded body */}
                        {isOpen && (
                            <Box
                                borderTop="1px solid" borderColor="border.default"
                                bg="bg.subtle" p={3}
                                display="flex" flexDirection="column" gap={2}
                            >
                                {/* Sub-modules */}
                                {subs.map(sub => {
                                    const isSubOpen = !!expandedSub[sub.id];
                                    const leaves = sub.moduleContent ?? [];
                                    return (
                                        <Box
                                            key={sub.id} bg="bg.card" borderRadius="lg"
                                            border="1px solid" borderColor="border.default" overflow="hidden"
                                        >
                                            <button
                                                onClick={() => setExpandedSub(p => ({ ...p, [sub.id]: !p[sub.id] }))}
                                                style={{
                                                    width: "100%", display: "flex", alignItems: "center", gap: 10,
                                                    padding: "9px 14px", background: "none", border: "none",
                                                    cursor: "pointer", textAlign: "left",
                                                }}
                                            >
                                                <span style={{
                                                    width: 26, height: 26, borderRadius: 7,
                                                    background: "#f0fdf4", display: "flex", alignItems: "center", justifyContent: "center",
                                                }}>
                                                    <LayoutGrid size={13} color="#16a34a" />
                                                </span>
                                                <span style={{
                                                    flex: 1, fontSize: 12, fontWeight: 600, color: "#374151",
                                                    fontFamily: "var(--font-plus-jakarta-sans, system-ui)",
                                                }}>
                                                    {sub.name}
                                                </span>
                                                {leaves.length > 0 && <SectionBadge count={leaves.length} color="#16a34a" />}
                                                <span style={{ color: "#9ca3af", display: "flex" }}>
                                                    {isSubOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                                                </span>
                                            </button>
                                            {isSubOpen && leaves.length > 0 && (
                                                <Box
                                                    borderTop="1px solid" borderColor="border.default"
                                                    bg="bg.subtle" p={2.5}
                                                    display="grid" style={{ gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}
                                                >
                                                    {leaves.map(l => (
                                                        <Box
                                                            key={l.id} display="flex" alignItems="center" gap={2}
                                                            px={2.5} py={1.5} borderRadius="md"
                                                            border="1px solid" borderColor="border.default" bg="bg.card"
                                                        >
                                                            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#a78bfa", flexShrink: 0 }} />
                                                            <span style={{
                                                                fontSize: 11, color: "#4b5563",
                                                                overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                                                                fontFamily: "var(--font-geist-sans, system-ui)",
                                                            }}>
                                                                {l.name}
                                                            </span>
                                                        </Box>
                                                    ))}
                                                </Box>
                                            )}
                                        </Box>
                                    );
                                })}

                                {/* Direct leaf content */}
                                {direct.length > 0 && (
                                    <Box
                                        display="grid" style={{ gridTemplateColumns: "repeat(3,1fr)", gap: 8 }}
                                    >
                                        {direct.map(l => (
                                            <Box
                                                key={l.id} display="flex" alignItems="center" gap={2}
                                                px={3} py={1.5} borderRadius="md"
                                                border="1px solid" borderColor="border.default" bg="bg.card"
                                            >
                                                <FileText size={12} color="#9ca3af" style={{ flexShrink: 0 }} />
                                                <span style={{
                                                    fontSize: 11, color: "#4b5563",
                                                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                                                    fontFamily: "var(--font-geist-sans, system-ui)",
                                                }}>
                                                    {l.name}
                                                </span>
                                            </Box>
                                        ))}
                                    </Box>
                                )}
                            </Box>
                        )}
                    </Box>
                );
            })}
        </Box>
    );
}

// ─── Tab config ───────────────────────────────────────────────────────────────
const TABS = [
    { value: "module",    label: "Module",     icon: <Layers size={14} /> },
    { value: "submodule", label: "Sub Module", icon: <LayoutGrid size={14} /> },
    { value: "content",   label: "Content",    icon: <FileText size={14} /> },
    { value: "view",      label: "View",       icon: <Eye size={14} /> },
];

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function RolePermissionPage() {
    return (
        <Box p={6} bg="bg.surface" minH="100vh">

            {/* ── Page header ─────────────────────────────────────────────── */}
            <Flex align="center" gap={3} mb={6}>
                <Box
                    w={10} h={10} borderRadius="xl" flexShrink={0}
                    display="flex" alignItems="center" justifyContent="center"
                    style={{ background: BRAND_GRAD }}
                >
                    <ShieldCheck size={18} color="#fff" />
                </Box>
                <Box>
                    <Text fontFamily="heading" fontSize="lg" fontWeight="bold" color="text.primary" lineHeight="tight">
                        Role Permission
                    </Text>
                    <Text fontFamily="ui" fontSize="xs" color="text.muted" mt={0.5}>
                        Manage modules, sub-modules and content access
                    </Text>
                </Box>
            </Flex>

            {/* ── Tabs ────────────────────────────────────────────────────── */}
            <Tabs.Root defaultValue="module">
                <Tabs.List
                    bg="bg.card" borderRadius="xl" p={1.5}
                    border="1px solid" borderColor="border.default"
                    boxShadow="xs" mb={4}
                    display="flex" gap={1}
                >
                    {TABS.map(t => (
                        <Tabs.Trigger
                            key={t.value} value={t.value}
                            style={{
                                display: "flex", alignItems: "center", gap: 6,
                                fontSize: 12, fontWeight: 600, borderRadius: 10,
                                padding: "7px 18px",
                                fontFamily: "var(--font-plus-jakarta-sans, system-ui)",
                            }}
                        >
                            {t.icon} {t.label}
                        </Tabs.Trigger>
                    ))}
                    <Tabs.Indicator
                        borderRadius={10}
                        style={{ background: BRAND_GRAD }}
                    />
                </Tabs.List>

                <Tabs.Content value="module"><ModuleTab /></Tabs.Content>
                <Tabs.Content value="submodule"><SubModuleTab /></Tabs.Content>
                <Tabs.Content value="content"><ContentTab /></Tabs.Content>
                <Tabs.Content value="view"><ViewTab /></Tabs.Content>
            </Tabs.Root>
        </Box>
    );
}
