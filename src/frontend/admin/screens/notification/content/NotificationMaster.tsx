"use client";
import { useState } from "react";
import { Box, Flex, Text, Button } from "@chakra-ui/react";
import { Bell, Plus, Send, Zap, Pencil, Trash2, ExternalLink } from "lucide-react";

import { CapitalizedInput } from "@/frontend/admin/components/ui/CapitalizedInput";
import { TextareaField } from "@/frontend/admin/components/ui/CapitalizesTextArea";
import { DataTable, TableColumn } from "@/frontend/admin/components/dashboard/DataTable";
import { useEnterNavigation } from "@/frontend/admin/components/form/useEnterNavigation";

// ─── Types ────────────────────────────────────────────────────────────────────

interface NotifForm {
    KEY: string;
    TITLE: string;
    MESSAGE: string;
    URL: string;
    IMAGE: string;
}

interface NotifTemplate extends NotifForm {
    id: number;
    createdAt: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const EMPTY: NotifForm = { KEY: "", TITLE: "", MESSAGE: "", URL: "", IMAGE: "" };

const FIELD_ORDER = ["KEY", "TITLE", "MESSAGE", "URL", "IMAGE"] as const;

const MOCK: NotifTemplate[] = [
    { id: 1, KEY: "PROMO_SUMMER",  TITLE: "Summer Sale is Live!",    MESSAGE: "Get up to 50% off on selected items this season. Limited time only!", URL: "/sale/summer",  IMAGE: "", createdAt: "2026-06-20" },
    { id: 2, KEY: "NEW_ARRIVAL",   TITLE: "New Collection Arrived",   MESSAGE: "Explore our latest arrivals. Fresh styles, premium quality.",         URL: "/products/new", IMAGE: "", createdAt: "2026-06-22" },
];

// ─── Small helpers ────────────────────────────────────────────────────────────

function FormLabel({ children, required }: { children: string; required?: boolean }) {
    return (
        <Text fontSize="2xs" fontWeight="bold" color="text.muted" textTransform="uppercase" letterSpacing="wider" mb={1}>
            {children}
            {required && <Text as="span" color="red.500" ml="2px">*</Text>}
        </Text>
    );
}

function ActionBtn({ icon, label, onClick, variant = "primary" }: {
    icon: React.ReactNode;
    label: string;
    onClick?: () => void;
    variant?: "primary" | "outline" | "ghost";
}) {
    const styles: Record<string, object> = {
        primary: { bg: "bg.brand",       color: "white",       _hover: { bg: "bg.darkBrand" } },
        outline: { bg: "transparent",    color: "text.brand",  borderWidth: "1.5px", borderColor: "border.focus", _hover: { bg: "bg.brandSubtle" } },
        ghost:   { bg: "bg.brandSubtle", color: "text.brand",  _hover: { bg: "bg.brand", color: "white" } },
    };
    return (
        <Button size="xs" gap={1.5} borderRadius="full" fontSize="2xs" fontWeight="bold" onClick={onClick} {...styles[variant]}>
            {icon}{label}
        </Button>
    );
}

// ─── Table column definitions ─────────────────────────────────────────────────

function buildColumns(
    onEdit: (t: NotifTemplate) => void,
    onDelete: (id: number) => void,
    onSend: (t: NotifTemplate) => void,
): TableColumn<NotifTemplate>[] {
    return [
        {
            key: "index", label: "#", width: "48px",
            render: (_, i) => (
                <Flex w={6} h={6} borderRadius="full" bg="bg.brandSubtle" align="center" justify="center"
                    fontSize="2xs" fontWeight="bold" color="text.secondaryBrand">
                    {String(i + 1).padStart(2, "0")}
                </Flex>
            ),
        },
        {
            key: "KEY", label: "Key", sortable: true,
            render: row => (
                <Box display="inline-block" px={2} py="2px" bg="bg.brandSubtle" borderRadius="full"
                    border="1px solid" borderColor="border.focus">
                    <Text fontSize="2xs" fontWeight="bold" color="text.brand" letterSpacing="wider">
                        {row.KEY}
                    </Text>
                </Box>
            ),
        },
        {
            key: "TITLE", label: "Title", sortable: true,
            render: row => (
                <Text fontSize="xs" fontWeight="semibold" color="text.primary"
                    overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap" maxW="180px">
                    {row.TITLE}
                </Text>
            ),
        },
        {
            key: "MESSAGE", label: "Message",
            render: row => (
                <Text fontSize="xs" color="text.secondary"
                    overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap" maxW="220px">
                    {row.MESSAGE}
                </Text>
            ),
        },
        {
            key: "URL", label: "URL",
            render: row => row.URL ? (
                <Flex align="center" gap={1} maxW="160px">
                    <Text fontSize="xs" color="text.secondaryBrand"
                        overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                        {row.URL}
                    </Text>
                    <Box color="text.secondaryBrand" flexShrink={0}><ExternalLink size={10} /></Box>
                </Flex>
            ) : <Text fontSize="xs" color="text.disabled">—</Text>,
        },
        {
            key: "actions", label: "Actions", align: "right",
            render: row => (
                <Flex gap={1.5} justify="flex-end">
                    <button onClick={() => onSend(row)}
                        style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 999, border: "1.5px solid var(--chakra-colors-border-focus)", background: "var(--chakra-colors-bg-brandSubtle)", color: "var(--chakra-colors-text-brand)", fontSize: 10, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" }}>
                        <Send size={10} /> Send
                    </button>
                    <button onClick={() => onEdit(row)}
                        style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 10px", borderRadius: 999, border: "1px solid var(--chakra-colors-border-emphasis)", background: "transparent", color: "var(--chakra-colors-text-secondary)", fontSize: 10, fontWeight: 600, cursor: "pointer" }}>
                        <Pencil size={10} /> Edit
                    </button>
                    <button onClick={() => onDelete(row.id)}
                        style={{ display: "flex", alignItems: "center", padding: "3px 8px", borderRadius: 999, border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", fontSize: 10, cursor: "pointer" }}>
                        <Trash2 size={10} />
                    </button>
                </Flex>
            ),
        },
    ];
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function NotificationMaster() {
    const [formData, setFormData] = useState<NotifForm>(EMPTY);
    const [editId,   setEditId]   = useState<number | null>(null);
    const [templates, setTemplates] = useState<NotifTemplate[]>(MOCK);

    const set = (field: string | number, value: any) =>
        setFormData(prev => ({ ...prev, [field]: value }));

    const reset = () => { setFormData(EMPTY); setEditId(null); };

    const { register, focusNext } = useEnterNavigation(
        [...FIELD_ORDER],
        () => handleCreate(),
    );

    const handleCreate = () => {
        if (!formData.KEY.trim() || !formData.TITLE.trim()) return;
        if (editId !== null) {
            setTemplates(prev => prev.map(t => t.id === editId
                ? { ...formData, id: editId, createdAt: t.createdAt } : t));
        } else {
            setTemplates(prev => [
                ...prev,
                { ...formData, id: Date.now(), createdAt: new Date().toISOString().slice(0, 10) },
            ]);
        }
        reset();
    };

    const handleSend   = (t: NotifTemplate) => console.log("Sending:", t);
    const handleEdit   = (t: NotifTemplate) => { setFormData({ KEY: t.KEY, TITLE: t.TITLE, MESSAGE: t.MESSAGE, URL: t.URL, IMAGE: t.IMAGE }); setEditId(t.id); };
    const handleDelete = (id: number) => setTemplates(prev => prev.filter(t => t.id !== id));

    const columns = buildColumns(handleEdit, handleDelete, handleSend);

    return (
        <Box bg="bg.surface" minH="100vh" p={5}>

            {/* ── Page Header ─────────────────────────────────────────── */}
            <Flex align="center" justify="space-between" mb={6}>
                <Flex align="center" gap={3}>
                    <Flex w={10} h={10} bg="bg.brand" borderRadius="md" align="center" justify="center" color="white" flexShrink={0}>
                        <Bell size={18} />
                    </Flex>
                    <Box>
                        <Text fontSize="md" fontWeight="bold" color="text.primary" lineHeight="1.2">Push Notifications</Text>
                        <Text fontSize="2xs" color="text.muted">Create and send notification templates</Text>
                    </Box>
                </Flex>
                <Box px={3} py={1} bg="bg.brandSubtle" borderRadius="full" border="1px solid" borderColor="border.focus">
                    <Text fontSize="2xs" fontWeight="bold" color="text.brand">{templates.length} Templates</Text>
                </Box>
            </Flex>

            {/* ── Form Card ───────────────────────────────────────────── */}
            <Box bg="bg.card" border="1px solid" borderColor="border.card" borderRadius="lg" overflow="hidden" boxShadow="sm" mb={4}>
                {/* Card header strip */}
                <Flex align="center" gap={2} px={4} py="10px" bg="bg.brandSubtle" borderBottom="2px solid" borderColor="border.focus">
                    <Box color="text.brand" display="flex"><Bell size={13} /></Box>
                    <Text fontSize="2xs" fontWeight="bold" color="text.brand" textTransform="uppercase" letterSpacing="wider">
                        {editId !== null ? "Edit Template" : "New Notification Template"}
                    </Text>
                </Flex>

                <Box p={4}>
                    <Box display="grid" gridTemplateColumns={{ base: "1fr", md: "1fr 1fr" }} gap={4}>

                        {/* KEY */}
                        <Box>
                            <FormLabel required>Template Key</FormLabel>
                            <CapitalizedInput
                                field="KEY"
                                value={formData.KEY}
                                onChange={set}
                                placeholder="e.g. PROMO_SUMMER"
                                size="sm"
                                isCapitalized
                                inputRef={register("KEY")}
                                onEnter={() => focusNext("KEY")}
                            />
                        </Box>

                        {/* TITLE */}
                        <Box>
                            <FormLabel required>Notification Title</FormLabel>
                            <CapitalizedInput
                                field="TITLE"
                                value={formData.TITLE}
                                onChange={set}
                                placeholder="Enter notification title"
                                size="sm"
                                inputRef={register("TITLE")}
                                onEnter={() => focusNext("TITLE")}
                            />
                        </Box>

                        {/* MESSAGE — full width */}
                        <Box gridColumn={{ md: "span 2" }}>
                            <FormLabel required>Message Body</FormLabel>
                            <TextareaField<NotifForm>
                                field="MESSAGE"
                                value={formData.MESSAGE}
                                onChange={(f, v) => set(f as string, v)}
                                placeholder="Write your notification message..."
                                mode="inline"
                                isCapitalized={false}
                                rows={3}
                                fontSize="xs"
                                inputRef={register("MESSAGE")}
                                onEnter={() => focusNext("MESSAGE")}
                            />
                        </Box>

                        {/* URL */}
                        <Box>
                            <FormLabel>Deep Link URL</FormLabel>
                            <CapitalizedInput
                                field="URL"
                                value={formData.URL}
                                onChange={set}
                                placeholder="/products/sale"
                                size="sm"
                                isCapitalized={false}
                                inputRef={register("URL")}
                                onEnter={() => focusNext("URL")}
                            />
                        </Box>

                        {/* IMAGE */}
                        <Box>
                            <FormLabel>Notification Image</FormLabel>
                            <CapitalizedInput
                                field="IMAGE"
                                value={formData.IMAGE}
                                onChange={set}
                                placeholder="Upload image"
                                size="sm"
                                type="image"
                                maxSize={2 * 1024 * 1024}
                                inputRef={register("IMAGE")}
                                onEnter={() => focusNext("IMAGE")}
                            />
                        </Box>
                    </Box>

                    {/* Action buttons */}
                    <Flex gap={2} mt={4} justify="flex-end" flexWrap="wrap">
                        {editId !== null && (
                            <Button size="xs" borderRadius="full" variant="outline" onClick={reset}
                                fontSize="2xs" color="text.secondary" borderColor="border.emphasis">
                                Cancel
                            </Button>
                        )}
                        <ActionBtn
                            icon={<Plus size={11} />}
                            label={editId !== null ? "Update Template" : "Create Template"}
                            onClick={handleCreate}
                            variant="outline"
                        />
                        <ActionBtn
                            icon={<Send size={11} />}
                            label="Send Now"
                            onClick={() => handleSend({ ...formData, id: 0, createdAt: "" })}
                            variant="ghost"
                        />
                        <ActionBtn
                            icon={<Zap size={11} />}
                            label="Create & Send"
                            onClick={() => { handleCreate(); handleSend({ ...formData, id: 0, createdAt: "" }); }}
                            variant="primary"
                        />
                    </Flex>
                </Box>
            </Box>

            {/* ── Templates Table ──────────────────────────────────────── */}
            <DataTable<NotifTemplate>
                title="Saved Templates"
                columns={columns}
                data={templates}
                rowKey={row => row.id}
                searchable
                searchPlaceholder="Search templates…"
                searchKeys={["KEY", "TITLE", "MESSAGE"]}
                emptyText="No templates yet. Create one above."
                pageSize={10}
                compact
            />
        </Box>
    );
}
