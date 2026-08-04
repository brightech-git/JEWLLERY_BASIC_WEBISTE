"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Box, Flex, Text } from "@chakra-ui/react";
import {
    Package, ImageIcon, Film, Plus, Pencil, RefreshCw,
    Search, X, ChevronLeft, ChevronRight,
} from "lucide-react";

import { DataTable, TableColumn } from "@/frontend/admin/components/dashboard/DataTable";
import { ItemTagResponse, ItemImage, ItemTagFilters } from "../type/Product";
import { useGetAllProducts } from "../hook/";
import { resolveImage } from "@/frontend/admin/utils/image/ResolveImage";
import Image from "next/image";
// ─── Config ───────────────────────────────────────────────────────────────────

const PAGE_SIZE = 20;

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmt = (n: number) =>
    new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(n);

function inputSx(focused?: boolean): React.CSSProperties {
    return {
        padding: "5px 9px", fontSize: 12, borderRadius: 6, outline: "none",
        border: `1px solid ${focused ? "var(--chakra-colors-border-focus)" : "var(--chakra-colors-border-default)"}`,
        background: "var(--chakra-colors-bg-subtle)",
        color: "var(--chakra-colors-text-primary)", fontFamily: "inherit", width: "100%",
    };
}

// ─── Image cell ───────────────────────────────────────────────────────────────

function ImageCell({ images, onAdd }: { images: ItemImage[]; onAdd: () => void }) {
    if (!images?.length) {
        return (
            <button type="button" onClick={e => { e.stopPropagation(); onAdd(); }} style={{
                display: "inline-flex", alignItems: "center", gap: 4,
                padding: "3px 10px", borderRadius: 999, cursor: "pointer",
                border: "1px dashed var(--chakra-colors-border-focus)",
                background: "var(--chakra-colors-bg-brandSubtle)",
                color: "var(--chakra-colors-text-brand)", fontSize: 10, fontWeight: 700,
            }}>
                <Plus size={9} /> Add Images
            </button>
        );
    }

 

    const visible    = images.slice(0, 4);
    const extra      = images.length - visible.length;
    const videoCount = images.filter(img => img.type === "video").length;
    const imageCount = images.length - videoCount;

    return (
        <Flex align="center" gap={1}>
            {visible.map(img => (
                <Box key={img.id} w="28px" h="28px" borderRadius="sm" overflow="hidden"
                    border="1px solid" borderColor="border.card" flexShrink={0} bg="bg.subtle"
                    position="relative">
                    {img.type === "video" ? (
                        <video src={resolveImage(img.imgPath) ?? undefined} muted playsInline
                            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                    ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={resolveImage(img.imgPath) ?? undefined} alt=""
                            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                            onError={e => {
                                const t = e.target as HTMLImageElement;
                                t.style.display = "none";
                                if (t.parentElement) t.parentElement.style.background = "var(--chakra-colors-bg-brandSubtle)";
                            }} />
                    )}
                    {img.type === "video" && (
                        <Box position="absolute" bottom="1px" right="1px" bg="rgba(0,0,0,0.6)"
                            borderRadius="sm" p="1px" display="flex">
                            <Film size={7} color="#fff" />
                        </Box>
                    )}

                </Box>
        
                ))}
            {extra > 0 && (
                <Box px={1} py="2px" bg="bg.brandSubtle" borderRadius="sm"
                    border="1px solid" borderColor="border.focus" flexShrink={0}>
                    <Text fontSize="2xs" fontWeight="bold" color="text.brand">+{extra}</Text>
                </Box>
            )}
            <Flex align="center" gap="3px" ml="4px">
                {imageCount > 0 && (
                    <Flex align="center" gap="2px">
                        <Box color="text.brand" display="flex"><ImageIcon size={10} /></Box>
                        <Text fontSize="2xs" fontWeight="bold" color="text.brand">{imageCount}</Text>
                    </Flex>
                )}
                {videoCount > 0 && (
                    <Flex align="center" gap="2px">
                        <Box color="text.brand" display="flex"><Film size={10} /></Box>
                        <Text fontSize="2xs" fontWeight="bold" color="text.brand">{videoCount}</Text>
                    </Flex>
                )}
            </Flex>
        </Flex>
    );
}

// ─── Table columns ────────────────────────────────────────────────────────────

function buildColumns(
    page: number,
    size: number,
    onEdit: (row: ItemTagResponse) => void,
): TableColumn<ItemTagResponse>[] {
    return [
        {
            key: "index", label: "#", width: "52px",
            render: (_, i) => (
                <Flex w={6} h={6} borderRadius="full" bg="bg.brandSubtle"
                    align="center" justify="center" fontSize="2xs" fontWeight="bold" color="text.brand">
                    {String(page * size + i + 1).padStart(2, "0")}
                </Flex>
            ),
        },
        {
            key: "tagNo", label: "Tag No", sortable: true,
            render: row => (
                <Box display="inline-flex" alignItems="center" px={2} py="2px"
                    bg="bg.brandSubtle" borderRadius="full" border="1px solid" borderColor="border.focus">
                    <Text fontSize="2xs" fontWeight="bold" color="text.brand"
                        style={{ fontFamily: "monospace" }}>
                        {row.tagNo}
                    </Text>
                </Box>
            ),
        },
        {
            key: "item", label: "Item", sortable: true, sortValue: r => r.subItemName,
            render: row => (
                <Box>
                    <Text fontSize="xs" fontWeight="semibold" color="text.primary" lineHeight="1.3">
                        {row.subItemName}
                    </Text>
                    <Text fontSize="2xs" color="text.muted">{row.itemName}</Text>
                </Box>
            ),
        },
        {
            key: "sno", label: "S.No",
            render: row => (
                <Text fontSize="2xs" color="text.secondary" style={{ fontFamily: "monospace" }}>
                    {row.sno}
                </Text>
            ),
        },
        {
            key: "rate", label: "Rate", sortable: true, align: "right", sortValue: r => r.rate,
            render: row => (
                <Text fontSize="xs" fontWeight="semibold" color="text.primary">₹{fmt(row.rate)}</Text>
            ),
        },
        {
            key: "discount", label: "Disc%", align: "center",
            render: row => row.discount > 0 ? (
                <Box display="inline-flex" px={2} py="1px"
                    bg="#fef2f2" borderRadius="full" border="1px solid" borderColor="#fecaca">
                    <Text fontSize="2xs" fontWeight="bold" color="#dc2626">{row.discount}%</Text>
                </Box>
            ) : <Text fontSize="2xs" color="text.disabled">—</Text>,
        },
        {
            key: "images", label: "Images",
            render: row => <ImageCell images={row.images ?? []} onAdd={() => onEdit(row)} />,
        },
        {
            key: "actions", label: "Actions", align: "right",
            render: row => (
                <button type="button" onClick={() => onEdit(row)} style={{
                    display: "inline-flex", alignItems: "center", gap: 4,
                    padding: "3px 10px", borderRadius: 999,
                    border: "1px solid var(--chakra-colors-border-emphasis)",
                    background: "transparent", color: "var(--chakra-colors-text-secondary)",
                    fontSize: 10, fontWeight: 600, cursor: "pointer",
                }}>
                    <Pencil size={10} />
                    {(row.images?.length ?? 0) > 0 ? "Edit" : "Add"} Media
                </button>
            ),
        },
    ];
}

// ─── Filter bar ───────────────────────────────────────────────────────────────

interface FilterState {
    itemName:    string;
    subItemName: string;
    minRate:     string;
    maxRate:     string;
}

const EMPTY_FILTERS: FilterState = { itemName: "", subItemName: "", minRate: "", maxRate: "" };

function FilterBar({ applied, onApply, onClear }: {
    applied:  FilterState;
    onApply:  (f: FilterState) => void;
    onClear:  () => void;
}) {
    const [local, setLocal] = useState<FilterState>(applied);

    const set = (k: keyof FilterState, v: string) => setLocal(p => ({ ...p, [k]: v }));

    const submit = () => onApply(local);

    const clear = () => { setLocal(EMPTY_FILTERS); onClear(); };

    const hasActive = Object.values(applied).some(Boolean);

    return (
        <Box as="form" onSubmit={e => { (e as unknown as Event).preventDefault(); submit(); }}
            bg="bg.card" border="1px solid" borderColor="border.card"
            borderRadius="lg" px={3} py="10px" mb={3} boxShadow="sm">
            <Flex align="center" gap={2} flexWrap="wrap">
                <Text fontSize="2xs" fontWeight="bold" color="text.muted"
                    textTransform="uppercase" letterSpacing="wider" flexShrink={0}>
                    Filters
                </Text>

                {/* Item Name */}
                <Box flex="1" minW="140px">
                    <input value={local.itemName}
                        onChange={e => set("itemName", e.target.value)}
                        placeholder="Item name…"
                        style={inputSx()} />
                </Box>

                {/* Sub-item Name */}
                <Box flex="1" minW="140px">
                    <input value={local.subItemName}
                        onChange={e => set("subItemName", e.target.value)}
                        placeholder="Sub-item name…"
                        style={inputSx()} />
                </Box>

                {/* Min Rate */}
                <Box w="110px">
                    <input type="number" value={local.minRate}
                        onChange={e => set("minRate", e.target.value)}
                        placeholder="Min ₹"
                        style={inputSx()} />
                </Box>

                {/* Max Rate */}
                <Box w="110px">
                    <input type="number" value={local.maxRate}
                        onChange={e => set("maxRate", e.target.value)}
                        placeholder="Max ₹"
                        style={inputSx()} />
                </Box>

                {/* Buttons */}
                <Flex gap={1.5} flexShrink={0}>
                    <button type="submit" style={{
                        display: "inline-flex", alignItems: "center", gap: 4,
                        padding: "5px 14px", borderRadius: 999, cursor: "pointer",
                        border: "1px solid var(--chakra-colors-border-focus)",
                        background: "var(--chakra-colors-bg-brand)",
                        color: "#fff", fontSize: 11, fontWeight: 700,
                    }}>
                        <Search size={11} /> Search
                    </button>
                    {hasActive && (
                        <button type="button" onClick={clear} style={{
                            display: "inline-flex", alignItems: "center", gap: 4,
                            padding: "5px 12px", borderRadius: 999, cursor: "pointer",
                            border: "1px solid var(--chakra-colors-border-emphasis)",
                            background: "transparent",
                            color: "var(--chakra-colors-text-secondary)",
                            fontSize: 11, fontWeight: 600,
                        }}>
                            <X size={11} /> Clear
                        </button>
                    )}
                </Flex>
            </Flex>
        </Box>
    );
}

// ─── Pagination bar ───────────────────────────────────────────────────────────

function PaginationBar({ page, totalPages, totalElements, size, onPage }: {
    page:          number;
    totalPages:    number;
    totalElements: number;
    size:          number;
    onPage:        (p: number) => void;
}) {
    if (totalPages <= 1) return null;

    const from = page * size + 1;
    const to   = Math.min((page + 1) * size, totalElements);

    return (
        <Flex align="center" justify="space-between" mt={3} flexWrap="wrap" gap={2}>
            <Text fontSize="2xs" color="text.muted">
                Showing <Text as="span" fontWeight="bold" color="text.primary">{from}–{to}</Text> of{" "}
                <Text as="span" fontWeight="bold" color="text.primary">{totalElements}</Text> items
            </Text>

            <Flex align="center" gap={1}>
                <button type="button" disabled={page === 0} onClick={() => onPage(page - 1)}
                    style={{
                        display: "flex", alignItems: "center", justifyContent: "center",
                        width: 28, height: 28, borderRadius: 6, cursor: page === 0 ? "not-allowed" : "pointer",
                        border: "1px solid var(--chakra-colors-border-default)",
                        background: "var(--chakra-colors-bg-subtle)", opacity: page === 0 ? 0.4 : 1,
                        color: "var(--chakra-colors-text-secondary)",
                    }}>
                    <ChevronLeft size={13} />
                </button>

                {/* Page number pills */}
                {Array.from({ length: totalPages }, (_, i) => i)
                    .filter(i => i === 0 || i === totalPages - 1 || Math.abs(i - page) <= 2)
                    .reduce<(number | "…")[]>((acc, i, idx, arr) => {
                        if (idx > 0 && i - (arr[idx - 1] as number) > 1) acc.push("…");
                        acc.push(i);
                        return acc;
                    }, [])
                    .map((item, idx) =>
                        item === "…" ? (
                            <Text key={`ellipsis-${idx}`} fontSize="2xs" color="text.muted" px={1}>…</Text>
                        ) : (
                            <button key={item} type="button" onClick={() => onPage(item as number)}
                                style={{
                                    width: 28, height: 28, borderRadius: 6, cursor: "pointer",
                                    border: "1px solid",
                                    borderColor: item === page ? "var(--chakra-colors-border-focus)" : "var(--chakra-colors-border-default)",
                                    background: item === page ? "var(--chakra-colors-bg-brand)" : "var(--chakra-colors-bg-subtle)",
                                    color: item === page ? "#fff" : "var(--chakra-colors-text-secondary)",
                                    fontSize: 11, fontWeight: item === page ? 700 : 400,
                                }}>
                                {(item as number) + 1}
                            </button>
                        )
                    )
                }

                <button type="button" disabled={page >= totalPages - 1} onClick={() => onPage(page + 1)}
                    style={{
                        display: "flex", alignItems: "center", justifyContent: "center",
                        width: 28, height: 28, borderRadius: 6,
                        cursor: page >= totalPages - 1 ? "not-allowed" : "pointer",
                        border: "1px solid var(--chakra-colors-border-default)",
                        background: "var(--chakra-colors-bg-subtle)",
                        opacity: page >= totalPages - 1 ? 0.4 : 1,
                        color: "var(--chakra-colors-text-secondary)",
                    }}>
                    <ChevronRight size={13} />
                </button>
            </Flex>
        </Flex>
    );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function ProductsPage() {
    const router      = useRouter();
    const queryClient = useQueryClient();

    const [page,            setPage]            = useState(0);
    const [appliedFilters,  setAppliedFilters]  = useState<FilterState>(EMPTY_FILTERS);

    const filters: ItemTagFilters = {
        page,
        size: PAGE_SIZE,
        ...(appliedFilters.itemName    && { itemName:    appliedFilters.itemName }),
        ...(appliedFilters.subItemName && { subItemName: appliedFilters.subItemName }),
        ...(appliedFilters.minRate     && { minRate:     Number(appliedFilters.minRate) }),
        ...(appliedFilters.maxRate     && { maxRate:     Number(appliedFilters.maxRate) }),
    };

    const { data: apiData, isLoading, isFetching, refetch } = useGetAllProducts(filters);

    const paged   = apiData?.data;
    const records = paged?.content ?? [];

    const applyFilters = (f: FilterState) => { setPage(0); setAppliedFilters(f); };
    const clearFilters = () => { setPage(0); setAppliedFilters(EMPTY_FILTERS); };

    const handleEdit = (row: ItemTagResponse) => {
        // Seed the query cache with the row we already have (full item: images,
        // description, tags, filterIds) so the upload form shows existing
        // details immediately instead of waiting on a refetch by tagNo.
        queryClient.setQueryData(["itemtag", row.tagNo], { success: true, data: row });
        router.push(`/dashboard/media?tagNo=${encodeURIComponent(row.tagNo)}`);
    };

    const columns      = buildColumns(page, PAGE_SIZE, handleEdit);
    const withImages   = records.filter(r => r.images?.length > 0).length;
    const missingCount = records.length - withImages;

    return (
        <Box bg="bg.surface" minH="100vh" p={{ base: 3, md: 5 }}>

            {/* ── Page Header ─────────────────────────────────────────── */}
            <Flex align="center" justify="space-between" mb={4} flexWrap="wrap" gap={3}>
                <Flex align="center" gap={3}>
                    <Flex w={10} h={10} bg="bg.brand" borderRadius="md"
                        align="center" justify="center" color="white" flexShrink={0}>
                        <Package size={18} />
                    </Flex>
                    <Box>
                        <Text fontSize="md" fontWeight="bold" color="text.primary" lineHeight="1.2">
                            Products
                        </Text>
                        <Text fontSize="2xs" color="text.muted">
                            Item tags with images, pricing and filters
                        </Text>
                    </Box>
                </Flex>

                <Flex align="center" gap={2} flexWrap="wrap">
                    {paged && (
                        <>
                            <Box px={3} py={1} bg="bg.brandSubtle" borderRadius="full"
                                border="1px solid" borderColor="border.focus">
                                <Text fontSize="2xs" fontWeight="bold" color="text.brand">
                                    {paged.totalCount} total
                                </Text>
                            </Box>
                            {missingCount > 0 && (
                                <Box px={3} py={1} bg="#fef2f2" borderRadius="full"
                                    border="1px solid" borderColor="#fecaca">
                                    <Text fontSize="2xs" fontWeight="bold" color="#dc2626">
                                        {missingCount} no images
                                    </Text>
                                </Box>
                            )}
                        </>
                    )}
                    <button type="button" onClick={() => refetch()} disabled={isFetching}
                        style={{
                            display: "flex", alignItems: "center", gap: 5,
                            padding: "5px 12px", borderRadius: 999,
                            cursor: isFetching ? "not-allowed" : "pointer",
                            border: "1px solid var(--chakra-colors-border-emphasis)",
                            background: "transparent", color: "var(--chakra-colors-text-secondary)",
                            fontSize: 11, fontWeight: 600,
                            opacity: isFetching ? 0.6 : 1, transition: "all 0.15s",
                        }}>
                        <RefreshCw size={11}
                            style={{ animation: isFetching ? "spin 1s linear infinite" : "none" }} />
                        Refresh
                    </button>
                </Flex>
            </Flex>

            {/* ── Filter Bar ──────────────────────────────────────────── */}
            <FilterBar
                applied={appliedFilters}
                onApply={applyFilters}
                onClear={clearFilters}
            />

            {/* ── Table ───────────────────────────────────────────────── */}
            <DataTable<ItemTagResponse>
                title={`Page ${page + 1}${paged ? ` of ${paged.totalPages}` : ""}`}
                columns={columns}
                data={records}
                rowKey={r => r.tagNo}
                searchable
                searchPlaceholder="Search within page…"
                searchKeys={["tagNo", "subItemName", "itemName", "sno"]}
                emptyText={isLoading ? "Loading…" : "No items found."}
                loading={isLoading || isFetching}
                pageSize={PAGE_SIZE + 1}
                compact
            />

            {/* ── Pagination ──────────────────────────────────────────── */}
            {paged && (
                <PaginationBar
                    page={paged.page}
                    totalPages={paged.totalPages}
                    totalElements={paged.totalCount}
                    size={paged.size}
                    onPage={p => setPage(p)}
                />
            )}

            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </Box>
    );
}
