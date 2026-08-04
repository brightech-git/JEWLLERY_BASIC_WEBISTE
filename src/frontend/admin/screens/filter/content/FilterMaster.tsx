"use client";
import { useState, useRef } from "react";
import { Box, Flex, Text, Button } from "@chakra-ui/react";
import { SlidersHorizontal, Plus, RotateCcw, Pencil, Trash2, X, Tag, ArrowLeftRight } from "lucide-react";

import { CapitalizedInput } from "@/frontend/admin/components/ui/CapitalizedInput";
import { DataTable, TableColumn } from "@/frontend/admin/components/dashboard/DataTable";
import { useEnterNavigation } from "@/frontend/admin/components/form/useEnterNavigation";
import {
    useGetAllFilters,
    useCreateFilter,
    useUpdateFilter,
    useDeleteFilter,
} from "../hook/";
import { FilterResponse } from "../type/Filter";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SubFilterRow {
    id?: number;
    name: string;
    min: string;
    max: string;
    displayOrder: string;
    active: boolean;
}

interface SubInput {
    name: string;
    min: string;
    max: string;
    displayOrder: string;
    active: boolean;
}

interface FilterForm {
    filter:   string;
    active:  boolean;
    slider: boolean;
    tagShow: boolean;
    displayOrder : string;
    min:      string;
    max:      string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const EMPTY: FilterForm = {
    filter: "",
    slider: false,
    tagShow: false,
    displayOrder : "",
    min: "",
    max:  "" ,
    active: false,
};

const EMPTY_SUB: SubInput = { name: "", min: "", max: "", displayOrder: "", active: true };

const FIELD_ORDER = ["filter", "min", "max"] as const;

// ─── Mappers ──────────────────────────────────────────────────────────────────

const toForm = (r: FilterResponse): FilterForm => ({
    filter:      r.filter,
    active:      r.active === true,
    slider:      r.slider === true,
    tagShow:     r.tagShow === true,
    min:         r.min != null ? String(r.min) : "",
    max:         r.max != null ? String(r.max) : "",
    displayOrder: r.displayOrder != null ? String(r.displayOrder) : "",
});

const toSubRows = (r: FilterResponse): SubFilterRow[] =>
    (r.subFilter ?? []).map(s => ({
        id:          s.id,
        name:        s.name,
        min:         s.min != null ? String(s.min) : "",
        max:         s.max != null ? String(s.max) : "",
        displayOrder: s.displayOrder != null ? String(s.displayOrder) : "",
        active:      s.active === true,
    }));

// ─── Section card ─────────────────────────────────────────────────────────────

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
    return (
        <Box bg="bg.card" border="1px solid" borderColor="border.card" borderRadius="lg" overflow="hidden" boxShadow="sm">
            <Flex align="center" gap={2} px={4} py="10px" bg="bg.brandSubtle" borderBottom="2px solid" borderColor="border.focus">
                <Box color="text.brand" display="flex" alignItems="center">{icon}</Box>
                <Text fontSize="2xs" fontWeight="bold" color="text.brand" textTransform="uppercase" letterSpacing="wider">
                    {title}
                </Text>
            </Flex>
            <Box p={4}>{children}</Box>
        </Box>
    );
}

// ─── Field label ──────────────────────────────────────────────────────────────

function FL({ children, required }: { children: string; required?: boolean }) {
    return (
        <Text fontSize="2xs" fontWeight="bold" color="text.muted" textTransform="uppercase" letterSpacing="wider" mb={1}>
            {children}
            {required && <Text as="span" color="red.500" ml="2px">*</Text>}
        </Text>
    );
}

// ─── Y/N Toggle ───────────────────────────────────────────────────────────────

function YNToggle({ value, onChange, label }: {
    value: boolean;
    onChange: (v: boolean) => void;
    label: string;
}) {
    return (
        <Box>
            <FL>{label}</FL>
            <Flex bg="bg.subtle" borderRadius="lg" p="3px" display="inline-flex" gap={1}
                border="1px solid" borderColor="border.default">
                {([true, false] as const).map(opt => (
                    <button key={String(opt)} type="button" onClick={() => onChange(opt)}
                        style={{
                            padding: "4px 16px", borderRadius: 8, border: "none",
                            cursor: "pointer", fontSize: 11, fontWeight: 700, transition: "all 0.15s",
                            background: value === opt ? (opt ? "#7c3aed" : "#dc2626") : "transparent",
                            color: value === opt ? "#fff" : "var(--chakra-colors-text-muted)",
                        }}>
                        {opt ? "Yes" : "No"}
                    </button>
                ))}
            </Flex>
        </Box>
    );
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ value, trueLabel = "Yes", falseLabel = "No" }: {
    value: boolean;
    trueLabel?: string;
    falseLabel?: string;
}) {
    const active = value === true;
    return (
        <Box display="inline-flex" alignItems="center" px={2} py="2px" borderRadius="full"
            bg={active ? "bg.brandSubtle" : "#fef2f2"}
            border="1px solid" borderColor={active ? "border.focus" : "#fecaca"}>
            <Text fontSize="2xs" fontWeight="bold" color={active ? "text.brand" : "#dc2626"}>
                {active ? trueLabel : falseLabel}
            </Text>
        </Box>
    );
}

// ─── Sub-filter chip ──────────────────────────────────────────────────────────

function SubChip({ row, isslider, onEdit, onRemove }: {
    row: SubFilterRow;
    isslider: boolean;
    onEdit: () => void;
    onRemove: () => void;
}) {
    const hasRange = isslider && row.min && row.max;
    return (
        <Flex
            align="center" gap={1.5}
            px={2} py="4px"
            bg="bg.brandSubtle"
            border="1px solid" borderColor="border.focus"
            borderRadius="full"
            display="inline-flex"
        >
            {/* Clickable chip body — loads into input */}
            <button
                type="button"
                onClick={onEdit}
                title="Click to edit"
                style={{
                    display: "inline-flex", alignItems: "center", gap: 4,
                    background: "none", border: "none", padding: 0, cursor: "pointer",
                }}
            >
                <Text fontSize="2xs" fontWeight="bold" color="text.brand">{row.name}</Text>
                {hasRange && (
                    <Text fontSize="2xs" color="text.secondaryBrand">· {row.min}–{row.max}</Text>
                )}
            </button>

            {/* × remove */}
            <button type="button" onClick={onRemove}
                style={{
                    display: "flex", alignItems: "center", justifyContent: "center",
                    width: 14, height: 14, borderRadius: "50%",
                    border: "none", background: "#c4b5fd", color: "#4c1d95",
                    cursor: "pointer", padding: 0, flexShrink: 0,
                }}>
                <X size={9} />
            </button>
        </Flex>
    );
}

// ─── Table columns ────────────────────────────────────────────────────────────

function buildColumns(
    onEdit: (r: FilterResponse) => void,
    onDelete: (id: string) => void,
): TableColumn<FilterResponse>[] {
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
            key: "filter", label: "filter Name", sortable: true,
            render: row => (
                <Text fontSize="xs" fontWeight="semibold" color="text.primary">{row.filter}</Text>
            ),
        },
        {
            key: "active", label: "active",
            render: row => <StatusBadge value={row.active} trueLabel="active" falseLabel="Inactive" />,
        },
        {
            key: "slider", label: "slider",
            render: row => <StatusBadge value={row.slider} />,
        },
        {
            key: "tagShow", label: "Tag Show",
            render: row => <StatusBadge value={row.tagShow} />,
        },
        {
            key: "range", label: "Range",
            render: row => row.slider && row.min && row.max
                ? (
                    <Box display="inline-flex" alignItems="center" gap={1} px={2} py="2px"
                        bg="bg.subtle" borderRadius="md" border="1px solid" borderColor="border.emphasis">
                        <Text fontSize="2xs" fontWeight="semibold" color="text.secondary">
                            {row.min} – {row.max}
                        </Text>
                    </Box>
                )
                : <Text fontSize="xs" color="text.disabled">—</Text>,
        },
        {
            key: "subfilter", label: "Sub filters",
            render: row => row.subFilter?.length > 0
                ? (
                    <Box px={2} py="2px" bg="bg.brandSubtle" borderRadius="full"
                        border="1px solid" borderColor="border.focus" display="inline-flex">
                        <Text fontSize="2xs" fontWeight="bold" color="text.brand">
                            {row.subFilter.length} sub-filter{row.subFilter.length !== 1 ? "s" : ""}
                        </Text>
                    </Box>
                )
                : <Text fontSize="xs" color="text.disabled">—</Text>,
        },
        {
            key: "actions", label: "Actions", align: "right",
            render: row => (
                <Flex gap={1.5} justify="flex-end">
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

export default function filterMaster() {
    const [formData,   setFormData]   = useState<FilterForm>(EMPTY);
    const [subfilters, setSubfilters] = useState<SubFilterRow[]>([]);
    const [subInput,   setSubInput]   = useState<SubInput>(EMPTY_SUB);
    const [editId,     setEditId]     = useState<string | null>(null);
    const [rangeError, setRangeError] = useState("");
    const [subError,   setSubError]   = useState("");
    const [errors, setErrors] = useState<{ filter?: string; displayOrder?: string; min?: string; subFilter?: string }>({});

    const subNameRef        = useRef<HTMLInputElement | null>(null);
    const filterInputRef    = useRef<HTMLInputElement | null>(null);
    const displayOrderRef   = useRef<HTMLInputElement | null>(null);
    const minInputRef       = useRef<HTMLInputElement | null>(null);

    const mergeRef = (
        r1: React.Ref<HTMLInputElement>,
        r2: React.MutableRefObject<HTMLInputElement | null>,
    ) => (el: HTMLInputElement | null) => {
        if (typeof r1 === "function") r1(el);
        r2.current = el;
    };

    const { data: apiData, isLoading } = useGetAllFilters();
    const records = apiData?.data ?? [];

    const createMutation = useCreateFilter();
    const updateMutation = useUpdateFilter();
    const deleteMutation = useDeleteFilter();

    const set = (field: keyof FilterForm, value: any) =>
        setFormData(prev => ({ ...prev, [field]: value }));

    // ── Validated min/max setters ─────────────────────────────────────────────

    const setmin = (_: any, v: string) => {
        set("min", v);
        const max = formData.max;
        if (v && max && parseFloat(v) >= parseFloat(max)) {
            setRangeError(`min (${v}) must be less than max (${max})`);
        } else {
            setRangeError("");
        }
    };

    const setmax = (_: any, v: string) => {
        set("max", v);
        const min = formData.min;
        if (v && min && parseFloat(v) <= parseFloat(min)) {
            setRangeError(`max (${v}) must be greater than min (${min})`);
        } else {
            setRangeError("");
        }
    };

    const setSubmin = (_: any, v: string) => {
        setSubInput(prev => ({ ...prev, min: v }));
        setSubError("");
    };

    const setSubmax = (_: any, v: string) => {
        setSubInput(prev => ({ ...prev, max: v }));
        setSubError("");
    };

    const reset = () => {
        setFormData(EMPTY);
        setSubfilters([]);
        setSubInput(EMPTY_SUB);
        setEditId(null);
        setRangeError("");
        setSubError("");
        setErrors({});
    };

    const { register, focusNext } = useEnterNavigation(
        [...FIELD_ORDER],
        () => handleSave(),
    );

    // ── Sub-filter chip logic ─────────────────────────────────────────────────

    const handleAddSub = () => {
        const name = subInput.name.trim();
        if (!name) { setSubError("Enter a sub-filter name"); return; }

        if (formData.slider) {
            const pmin = formData.min ? parseFloat(formData.min) : null;
            const pmax = formData.max ? parseFloat(formData.max) : null;
            const smin = subInput.min ? parseFloat(subInput.min) : null;
            const smax = subInput.max ? parseFloat(subInput.max) : null;

            if (smin !== null && smax !== null && smin >= smax) {
                setSubError("Sub-filter min must be less than its max"); return;
            }
            if (smin !== null && pmin !== null && smin < pmin) {
                setSubError(`Sub-filter min cannot be below the filter min (${formData.min})`); return;
            }
            if (smax !== null && pmax !== null && smax > pmax) {
                setSubError(`Sub-filter max cannot exceed the filter max (${formData.max})`); return;
            }
        }

        setSubError("");
        setErrors(e => ({ ...e, subFilter: undefined }));
        setSubfilters(prev => [...prev, { name, min: subInput.min, max: subInput.max, displayOrder: subInput.displayOrder, active: subInput.active }]);
        setSubInput(EMPTY_SUB);
        subNameRef.current?.focus();
    };

    const removeSubfilter = (idx: number) =>
        setSubfilters(prev => prev.filter((_, i) => i !== idx));

    const handleChipEdit = (idx: number) => {
        const row = subfilters[idx];
        setSubInput({ name: row.name, min: row.min, max: row.max, displayOrder: row.displayOrder, active: row.active });
        setSubfilters(prev => prev.filter((_, i) => i !== idx));
        setSubError("");
        subNameRef.current?.focus();
    };

    // ── Build & save ──────────────────────────────────────────────────────────

    const buildPayload = (f: FilterForm) => ({
        filter:      f.filter,
        active:      f.active,
        slider:      f.slider,
        tagShow:     f.tagShow,
        displayOrder: f.displayOrder ? Number(f.displayOrder) : undefined,
        ...(f.slider && {
            min: f.slider && f.min ? Number(f.min) : undefined,
            max: f.slider && f.max ? Number(f.max) : undefined,
        }),
        subFilter:   subfilters.map(s => ({
            name:        s.name,
            displayOrder: s.displayOrder ? Number(s.displayOrder) : undefined,
            active:      s.active,
            ...(f.slider && {
                min: s.min ? Number(s.min) : undefined,
                max: s.max ? Number(s.max) : undefined,
            }),
        })),
    });

    const handleSave = () => {
        if (!formData.filter.trim()) {
            setErrors({ filter: "Filter name is required." });
            filterInputRef.current?.focus();
            return;
        }
        if (!formData.displayOrder.trim()) {
            setErrors({ displayOrder: "Display order is required." });
            displayOrderRef.current?.focus();
            return;
        }
        if (formData.slider && !formData.min.trim()) {
            setErrors({ min: "Min value is required when slider is enabled." });
            minInputRef.current?.focus();
            return;
        }
        if (subfilters.length === 0) {
            setErrors({ subFilter: "At least 1 sub-filter is required." });
            subNameRef.current?.focus();
            return;
        }
        if (rangeError) return;
        setErrors({});
        const payload = buildPayload(formData);

        console.log(payload, formData,subfilters,'payload')

        if (editId !== null) {
            updateMutation.mutate(
                { id: editId, payload },
                { onSuccess: () => reset() },
            );
        } else {
            createMutation.mutate(payload, { onSuccess: () => reset() });
        }
    };

    const handleEdit = (r: FilterResponse) => {
        setFormData(toForm(r));
        setSubfilters(toSubRows(r));
        setSubInput(EMPTY_SUB);
        setEditId(r.id);
        setRangeError("");
        setSubError("");
    };

    const handleDelete = (id: string) => deleteMutation.mutate(id);

    const columns       = buildColumns(handleEdit, handleDelete);
    const isSaving      = createMutation.isPending || updateMutation.isPending;
    const isslider      = formData.slider === true;
    const hasfilterName = formData.filter.trim().length > 0;

    return (
        <Box bg="bg.surface" minH="100vh" p={{ base: 3, md: 5 }}>

            {/* ── Page Header ─────────────────────────────────────────── */}
            <Flex align="center" justify="space-between" mb={6} flexWrap="wrap" gap={3}>
                <Flex align="center" gap={3}>
                    <Flex w={10} h={10} bg="bg.brand" borderRadius="md"
                        align="center" justify="center" color="white" flexShrink={0}>
                        <SlidersHorizontal size={18} />
                    </Flex>
                    <Box>
                        <Text fontSize="md" fontWeight="bold" color="text.primary" lineHeight="1.2">filter Master</Text>
                        <Text fontSize="2xs" color="text.muted">Manage product filters and sub-filters</Text>
                    </Box>
                </Flex>
                <Box px={3} py={1} bg="bg.brandSubtle" borderRadius="full" border="1px solid" borderColor="border.focus">
                    <Text fontSize="2xs" fontWeight="bold" color="text.brand">{records.length} filters</Text>
                </Box>
            </Flex>

            {/* ── Form Card ───────────────────────────────────────────── */}
            <Box bg="bg.card" border="1px solid" borderColor="border.card" borderRadius="lg" overflow="hidden" boxShadow="sm" mb={4}>
                <Flex align="center" gap={2} px={4} py="10px" bg="bg.brandSubtle" borderBottom="2px solid" borderColor="border.focus">
                    <Box color="text.brand" display="flex"><SlidersHorizontal size={13} /></Box>
                    <Text fontSize="2xs" fontWeight="bold" color="text.brand" textTransform="uppercase" letterSpacing="wider">
                        {editId !== null ? "Edit filter" : "New filter"}
                    </Text>
                </Flex>

                <Box p={{ base: 3, md: 4 }} display="grid" gridTemplateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap={4}>

                    {/* ── filter Details ───────────────────────────────── */}
                    <Section icon={<SlidersHorizontal size={13} />} title="filter Details">
                        <Box display="grid" gridTemplateColumns={{ base: "1fr", sm: "1fr 1fr" }} gap={3}>
                            <Box gridColumn={{ sm: "span 2" }}>
                                <FL required>filter Name</FL>
                                <CapitalizedInput
                                    field="filter"
                                    value={formData.filter}
                                    onChange={(f, v) => { set(f, v); setErrors(e => ({ ...e, filter: undefined })); }}
                                    size="sm"
                                    isCapitalized
                                    placeholder="e.g. Size, Color, Brand"
                                    inputRef={mergeRef(register("filter"), filterInputRef)}
                                    onEnter={() => focusNext("filter")}
                                />
                                {errors.filter && (
                                    <Text fontSize="2xs" color="red.500" mt={1} fontWeight="semibold">{errors.filter}</Text>
                                )}
                            </Box>
                            <YNToggle value={formData.active}   onChange={v => set("active", v)}   label="active" />
                            <YNToggle value={formData.slider}   onChange={v => { set("slider", v); setRangeError(""); setSubError(""); }} label="slider (Range)" />
                            <YNToggle value={formData.tagShow} onChange={v => set("tagShow", v)} label="Show as Tag" />
                            <Box>
                                <FL required>Display Order</FL>
                                <CapitalizedInput
                                    field="displayOrder"
                                    value={formData.displayOrder}
                                    onChange={(f, v) => { set(f, v); setErrors(e => ({ ...e, displayOrder: undefined })); }}
                                    size="sm"
                                    type="number"
                                    placeholder="e.g. 1"
                                    inputRef={mergeRef(register("displayOrder"), displayOrderRef)}
                                    onEnter={() => focusNext("displayOrder")}
                                />
                                {errors.displayOrder && (
                                    <Text fontSize="2xs" color="red.500" mt={1} fontWeight="semibold">{errors.displayOrder}</Text>
                                )}
                            </Box>
                        </Box>
                    </Section>

                    {/* ── Range config (only when slider = Y) ─────────── */}
                    {isslider && (
                        <Section icon={<ArrowLeftRight size={13} />} title="Range Configuration">
                            <Box display="grid" gridTemplateColumns={{ base: "1fr", sm: "1fr 1fr" }} gap={3}>
                                <Box>
                                    <FL required>min Value</FL>
                                    <CapitalizedInput
                                        field="min"
                                        value={formData.min}
                                        onChange={(f, v) => { setmin(f, v); setErrors(e => ({ ...e, min: undefined })); }}
                                        size="sm"
                                        type="number"
                                        placeholder="0"
                                        maxWidth="150px"
                                        inputRef={mergeRef(register("min"), minInputRef)}
                                        onEnter={() => focusNext("min")}
                                    />
                                    {errors.min && (
                                        <Text fontSize="2xs" color="red.500" mt={1} fontWeight="semibold">{errors.min}</Text>
                                    )}
                                </Box>
                                <Box>
                                    <FL required>max Value</FL>
                                    <CapitalizedInput
                                        field="max"
                                        value={formData.max}
                                        onChange={setmax}
                                        size="sm"
                                        type="number"
                                        placeholder="10000"
                                        maxWidth="150px"
                                        inputRef={register("max")}
                                        onEnter={() => focusNext("max")}
                                    />
                                </Box>
                            </Box>
                            {rangeError && (
                                <Text fontSize="2xs" color="red.500" mt={2} fontWeight="semibold">
                                    {rangeError}
                                </Text>
                            )}
                        </Section>
                    )}

                    {/* ── Sub filters ──────────────────────────────────── */}
                    <Box gridColumn={{ lg: "span 2" }} opacity={hasfilterName ? 1 : 0.45} pointerEvents={hasfilterName ? "auto" : "none"}>
                        <Section icon={<Tag size={13} />} title={`Sub filters (Tier 2)${!hasfilterName ? " — enter a filter name first" : ""}`}>

                            {/* Single add row */}
                            <Flex
                                gap={2}
                                align="flex-end"
                                flexWrap="wrap"
                                mb={subfilters.length > 0 ? 3 : 2}
                            >
                                <Box flex="1" minW="160px">
                                    <FL required>Sub filter Name</FL>
                                    <CapitalizedInput
                                        field="SUB_NAME"
                                        value={subInput.name}
                                        onChange={(_, v) => { setSubInput(prev => ({ ...prev, name: String(v) })); setSubError(""); }}
                                        size="sm"
                                        isCapitalized
                                        placeholder="e.g. Small, Red, Nike"
                                        inputRef={el => { subNameRef.current = el; }}
                                        onEnter={handleAddSub}
                                    />
                                </Box>

                                <Box flex="1" minW="120px">
                                    <FL required>Display Order</FL>
                                    <CapitalizedInput
                                        field="displayOrder"
                                        value={subInput.displayOrder}
                                        onChange={(_, v) => { setSubInput(prev => ({ ...prev, displayOrder: String(v) })); setSubError(""); }}
                                        size="sm"
                                        type="number"
                                        placeholder="e.g. 1"
                                        onEnter={handleAddSub}
                                    />
                                </Box>
                                <Box>
                                    <YNToggle
                                        value={subInput.active}
                                        onChange={v => setSubInput(prev => ({ ...prev, active: v }))}
                                        label="Active"
                                    />
                                </Box>


                                {isslider && (
                                    <>
                                        <Box w={{ base: "full", sm: "110px" }}>
                                            <FL>Sub min</FL>
                                            <CapitalizedInput
                                                field="SUB_min"
                                                value={subInput.min}
                                                onChange={setSubmin}
                                                size="sm"
                                                type="number"
                                                placeholder={formData.min || "0"}
                                                onEnter={handleAddSub}
                                            />
                                        </Box>
                                        <Box w={{ base: "full", sm: "110px" }}>
                                            <FL>Sub max</FL>
                                            <CapitalizedInput
                                                field="SUB_max"
                                                value={subInput.max}
                                                onChange={setSubmax}
                                                size="sm"
                                                type="number"
                                                placeholder={formData.max || "1000"}
                                                onEnter={handleAddSub}
                                            />
                                        </Box>
                                    </>
                                )}

                                <Box pb="1px">
                                    <button
                                        type="button"
                                        onClick={handleAddSub}
                                        style={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 5,
                                            padding: "6px 14px",
                                            borderRadius: 999,
                                            border: "1px solid var(--chakra-colors-border-focus)",
                                            background: "var(--chakra-colors-bg-brandSubtle)",
                                            color: "var(--chakra-colors-text-brand)",
                                            fontSize: 11,
                                            fontWeight: 700,
                                            cursor: "pointer",
                                        }}
                                    >
                                        <Plus size={11} /> Add
                                    </button>
                                </Box>
                            </Flex>

                            {/* Error */}
                            {subError && (
                                <Text fontSize="2xs" color="red.500" mb={2} fontWeight="semibold">
                                    {subError}
                                </Text>
                            )}

                            {/* Chips */}
                            {subfilters.length > 0 ? (
                                <Flex flexWrap="wrap" gap={2} pt={1}
                                    borderTop="1px dashed" borderColor="border.default">
                                    {subfilters.map((row, idx) => (
                                        <SubChip
                                            key={idx}
                                            row={row}
                                            isslider={isslider}
                                            onEdit={() => handleChipEdit(idx)}
                                            onRemove={() => removeSubfilter(idx)}
                                        />
                                    ))}
                                </Flex>
                            ) : (
                                <Box pt={1} borderTop="1px dashed" borderColor="border.default">
                                    {errors.subFilter
                                        ? <Text fontSize="2xs" color="red.500" fontWeight="semibold">{errors.subFilter}</Text>
                                        : <Text fontSize="2xs" color="text.disabled">Added sub-filters will appear here as chips.</Text>
                                    }
                                </Box>
                            )}

                        </Section>
                    </Box>

                    {/* ── Action buttons ───────────────────────────────── */}
                    <Flex gap={2} justify="flex-end" gridColumn={{ lg: "span 2" }} flexWrap="wrap">
                        {editId !== null && (
                            <Button size="xs" borderRadius="full" variant="outline" onClick={reset}
                                fontSize="2xs" color="text.secondary" borderColor="border.emphasis">
                                Cancel
                            </Button>
                        )}
                        <Button size="xs" borderRadius="full" fontSize="2xs" fontWeight="bold"
                            bg="transparent" color="text.secondary" borderWidth="1px" borderColor="border.emphasis"
                            gap={1.5} onClick={reset} _hover={{ bg: "bg.subtle" }}>
                            <RotateCcw size={11} /> Reset
                        </Button>
                        <Button size="xs" borderRadius="full" fontSize="2xs" fontWeight="bold"
                            bg="bg.brand" color="white" gap={1.5} onClick={handleSave}
                            loading={isSaving}
                            _hover={{ bg: "bg.darkBrand" }}>
                            <Plus size={11} />
                            {editId !== null ? "Update filter" : "Save filter"}
                        </Button>
                    </Flex>
                </Box>
            </Box>

            {/* ── Records Table ────────────────────────────────────────── */}
            <DataTable<FilterResponse>
                title="Saved filters"
                columns={columns}
                data={records}
                rowKey={r => r.id}
                searchable
                searchPlaceholder="Search filters…"
                searchKeys={["filter"]}
                emptyText={isLoading ? "Loading…" : "No filters yet. Add one above."}
                pageSize={10}
                compact
            />
        </Box>
    );
}
