"use client";
import { useState, useRef, useCallback, useEffect, KeyboardEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Box, Flex, Text, Button } from "@chakra-ui/react";
import { ImageIcon, Film, Upload, X, SlidersHorizontal, RotateCcw, Tag, Check, Hash, AlignLeft, FileText, Pencil } from "lucide-react";

import { useGetAllFilters } from "@/frontend/admin/screens/filter/hook/";
import { useUpdateItemTag } from "../hook/";
import { useGetProductByTagNo } from "@/frontend/admin/screens/products/hook/";
import { ItemImage } from "@/frontend/admin/screens/products/type/Product";
import { resolveImage } from "@/frontend/admin/utils/image/ResolveImage";

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_IMAGES = 10;
const MAX_VIDEOS = 5;

// ─── Types ────────────────────────────────────────────────────────────────────

interface MediaItem {
    uid:          string;
    file:         File;
    displayOrder: number;
    previewUrl:   string;
}

// ─── Utilities ────────────────────────────────────────────────────────────────

let _uid = 0;
const nextUid = () => String(++_uid);

const fmtBytes = (b: number) =>
    b < 1024 ? `${b} B` : b < 1_048_576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1_048_576).toFixed(1)} MB`;

// ─── Section card ─────────────────────────────────────────────────────────────

function Section({ icon, title, right, children, noPad }: {
    icon:      React.ReactNode;
    title:     string;
    right?:    React.ReactNode;
    children:  React.ReactNode;
    noPad?:    boolean;
}) {
    return (
        <Box bg="bg.card" border="1px solid" borderColor="border.card" borderRadius="lg"
            overflow="hidden" boxShadow="sm" h="100%">
            <Flex align="center" justify="space-between" px={3} py="8px"
                bg="bg.brandSubtle" borderBottom="2px solid" borderColor="border.focus">
                <Flex align="center" gap={2}>
                    <Box color="text.brand" display="flex">{icon}</Box>
                    <Text fontSize="2xs" fontWeight="bold" color="text.brand" textTransform="uppercase" letterSpacing="wider">
                        {title}
                    </Text>
                </Flex>
                {right}
            </Flex>
            <Box p={noPad ? 0 : 3}>{children}</Box>
        </Box>
    );
}

// ─── Field label ──────────────────────────────────────────────────────────────

function FL({ children, required }: { children: string; required?: boolean }) {
    return (
        <Text fontSize="2xs" fontWeight="bold" color="text.muted" textTransform="uppercase" letterSpacing="wider" mb="4px">
            {children}
            {required && <Text as="span" color="red.500" ml="2px">*</Text>}
        </Text>
    );
}

// ─── Shared input style ───────────────────────────────────────────────────────

function inputStyle(error?: boolean): React.CSSProperties {
    return {
        width: "100%", padding: "5px 9px", fontSize: 12, borderRadius: 6,
        border: `1px solid ${error ? "#fca5a5" : "var(--chakra-colors-border-default)"}`,
        background: "var(--chakra-colors-bg-subtle)",
        color: "var(--chakra-colors-text-primary)", outline: "none",
        fontFamily: "inherit",
    };
}

// ─── Slot badge ───────────────────────────────────────────────────────────────

function SlotBadge({ current, max }: { current: number; max: number }) {
    const full = current >= max;
    return (
        <Box px={2} py="1px" borderRadius="full"
            bg={full ? "#fef2f2" : "bg.brandSubtle"}
            border="1px solid" borderColor={full ? "#fecaca" : "border.focus"}>
            <Text fontSize="2xs" fontWeight="bold" color={full ? "#dc2626" : "text.brand"}>
                {current} / {max}
            </Text>
        </Box>
    );
}

// ─── Compact drop zone (horizontal bar) ───────────────────────────────────────

function DropBar({ accept, icon, label, current, max, disabled, onFiles }: {
    accept:   string;
    icon:     React.ReactNode;
    label:    string;
    current:  number;
    max:      number;
    disabled: boolean;
    onFiles:  (files: File[]) => void;
}) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [over,   setOver] = useState(false);
    const full = current >= max;

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault(); setOver(false);
        if (!disabled) onFiles(Array.from(e.dataTransfer.files));
    }, [disabled, onFiles]);

    return (
        <>
            <input ref={inputRef} type="file" accept={accept} multiple hidden
                onChange={e => { if (e.target.files) onFiles(Array.from(e.target.files)); e.target.value = ""; }} />
            <Box
                onClick={() => !disabled && inputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); if (!disabled) setOver(true); }}
                onDragLeave={() => setOver(false)}
                onDrop={handleDrop}
                border="1px dashed"
                borderColor={over ? "border.focus" : full ? "#fecaca" : "border.emphasis"}
                borderRadius="md" px={3} py="7px"
                cursor={disabled ? "not-allowed" : "pointer"}
                bg={over ? "bg.brandSubtle" : full ? "#fef2f2" : "bg.subtle"}
                transition="all 0.15s"
                _hover={disabled ? {} : { borderColor: "border.focus", bg: "bg.brandSubtle" }}
            >
                <Flex align="center" justify="space-between">
                    <Flex align="center" gap={2}>
                        <Box color={full ? "#dc2626" : "text.brand"} display="flex">{icon}</Box>
                        <Text fontSize="xs" fontWeight="bold" color={full ? "#dc2626" : "text.brand"}>
                            {full ? "Limit reached" : label}
                        </Text>
                        <Text fontSize="2xs" color="text.muted" display={{ base: "none", sm: "block" }}>
                            · {full ? `max ${max} files` : "click or drag files here"}
                        </Text>
                    </Flex>
                    <SlotBadge current={current} max={max} />
                </Flex>
            </Box>
        </>
    );
}

// ─── Order input ──────────────────────────────────────────────────────────────

function OrderInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
    return (
        <Flex align="center" gap="3px">
            <Text fontSize="2xs" color="text.muted">#</Text>
            <input type="number" min={1} value={value}
                onChange={e => onChange(Math.max(1, Number(e.target.value)))}
                onClick={e => e.stopPropagation()}
                style={{
                    width: 36, padding: "1px 3px", fontSize: 10, textAlign: "center",
                    border: "1px solid var(--chakra-colors-border-default)", borderRadius: 4,
                    background: "var(--chakra-colors-bg-subtle)",
                    color: "var(--chakra-colors-text-primary)", outline: "none",
                }} />
        </Flex>
    );
}

// ─── Media card (image + video shared shell) ──────────────────────────────────

function MediaCard({ item, kind, onRemove, onOrder }: {
    item:     MediaItem;
    kind:     "image" | "video";
    onRemove: () => void;
    onOrder:  (v: number) => void;
}) {
    return (
        <Box border="1px solid" borderColor="border.card" borderRadius="md" overflow="hidden" bg="bg.card">
            <Box h="80px" bg="bg.subtle" position="relative">
                {kind === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.previewUrl} alt={item.file.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                ) : (
                    <video src={item.previewUrl} muted playsInline
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                )}
                {kind === "video" && (
                    <Box position="absolute" bottom={1} left={1} px="4px" py="1px"
                        bg="rgba(0,0,0,0.6)" borderRadius="sm">
                        <Text fontSize="2xs" color="white" fontWeight="bold" lineHeight={1}>VID</Text>
                    </Box>
                )}
                <button type="button" onClick={onRemove} style={{
                    position: "absolute", top: 3, right: 3, width: 16, height: 16,
                    borderRadius: "50%", border: "none", background: "#dc2626",
                    color: "#fff", cursor: "pointer", display: "flex",
                    alignItems: "center", justifyContent: "center",
                }}>
                    <X size={9} />
                </button>
            </Box>
            <Box px={1.5} py="4px">
                <Text fontSize="2xs" color="text.secondary" mb="2px"
                    style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                    title={item.file.name}>
                    {item.file.name}
                </Text>
                <Flex align="center" justify="space-between">
                    <Text fontSize="2xs" color="text.muted">{fmtBytes(item.file.size)}</Text>
                    <OrderInput value={item.displayOrder} onChange={onOrder} />
                </Flex>
            </Box>
        </Box>
    );
}

// ─── Existing (already-saved) media card ───────────────────────────────────────
// Mirrors MediaCard's look (thumbnail + filename + order input + remove) so
// edit mode feels consistent with newly-added files. Reorder/remove are
// local-only — the update API doesn't yet accept existing-image ids, so
// these changes are not persisted on Save.

function ExistingMediaCard({ item, kind, onRemove, onOrder }: {
    item:     ItemImage;
    kind:     "image" | "video";
    onRemove: () => void;
    onOrder:  (v: number) => void;
}) {
    const name = item.imgPath.split("/").pop() ?? item.imgPath;
    return (
        <Box border="1px solid" borderColor="border.card" borderRadius="md" overflow="hidden" bg="bg.card">
            <Box h="80px" bg="bg.subtle" position="relative">
                {kind === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={resolveImage(item.imgPath) ?? undefined} alt={name}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                ) : (
                    <video src={resolveImage(item.imgPath) ?? undefined} muted playsInline
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                )}
                {kind === "video" && (
                    <Box position="absolute" bottom={1} left={1} px="4px" py="1px"
                        bg="rgba(0,0,0,0.6)" borderRadius="sm">
                        <Text fontSize="2xs" color="white" fontWeight="bold" lineHeight={1}>VID</Text>
                    </Box>
                )}
                <button type="button" onClick={onRemove} style={{
                    position: "absolute", top: 3, right: 3, width: 16, height: 16,
                    borderRadius: "50%", border: "none", background: "#dc2626",
                    color: "#fff", cursor: "pointer", display: "flex",
                    alignItems: "center", justifyContent: "center",
                }}>
                    <X size={9} />
                </button>
            </Box>
            <Box px={1.5} py="4px">
                <Text fontSize="2xs" color="text.secondary" mb="2px"
                    style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                    title={name}>
                    {name}
                </Text>
                <Flex align="center" justify="end">
                    <OrderInput value={Number(item.displayOrder)} onChange={onOrder} />
                </Flex>
            </Box>
        </Box>
    );
}

// ─── Existing (already-saved) media strip ──────────────────────────────────────

function ExistingMediaStrip({ items, kind, onRemove, onOrder }: {
    items:    ItemImage[];
    kind:     "image" | "video";
    onRemove: (id: number) => void;
    onOrder:  (id: number, v: number) => void;
}) {
    if (!items.length) return null;
    return (
        <Box mb={2}>
            <Text fontSize="2xs" fontWeight="bold" color="text.muted" mb="4px">
                Already saved ({items.length})
            </Text>
            <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(110px, 1fr))" gap={2}>
                {items.map(m => (
                    <ExistingMediaCard key={m.id} item={m} kind={kind}
                        onRemove={() => onRemove(m.id)}
                        onOrder={v => onOrder(m.id, v)} />
                ))}
            </Box>
        </Box>
    );
}

// ─── Tag chip ─────────────────────────────────────────────────────────────────

function TagChip({ label, auto, onRemove }: { label: string; auto: boolean; onRemove: () => void }) {
    return (
        <Flex align="center" gap="4px" px={2} py="3px" borderRadius="full" display="inline-flex"
            bg={auto ? "bg.brandSubtle" : "bg.subtle"}
            border="1px solid" borderColor={auto ? "border.focus" : "border.default"}>
            <Text fontSize="2xs" fontWeight={auto ? "bold" : "medium"}
                color={auto ? "text.brand" : "text.secondary"}>
                {label}
            </Text>
            <button type="button" onClick={onRemove} style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                width: 12, height: 12, borderRadius: "50%",
                border: "none",
                background: auto ? "#c4b5fd" : "var(--chakra-colors-border-emphasis)",
                color: auto ? "#4c1d95" : "var(--chakra-colors-text-muted)",
                cursor: "pointer", padding: 0, flexShrink: 0,
            }}>
                <X size={8} />
            </button>
        </Flex>
    );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function ItemMediaUpload() {
    const router       = useRouter();
    const searchParams = useSearchParams();
    const editTagNo     = searchParams.get("tagNo") ?? "";
    const isEditMode     = !!editTagNo;

    const [tagNo,         setTagNo]         = useState(editTagNo);
    const [shortDesc,     setShortDesc]     = useState("");
    const [longDesc,      setLongDesc]      = useState("");
    const [images,        setImages]        = useState<MediaItem[]>([]);
    const [videos,        setVideos]        = useState<MediaItem[]>([]);
    const [selectedFilters, setSelectedFilters] = useState<Set<string>>(new Set());
    // filterNameMap: filterId → display name (built from API data for auto-tagging)
    const [filterNameMap, setFilterNameMap] = useState<Map<string, string>>(new Map());
    // autoTags: filter IDs whose name is currently in tags (for highlighting)
    const [autoTagIds,    setAutoTagIds]    = useState<Set<string>>(new Set());
    const [tags,          setTags]          = useState<string[]>([]);
    const [tagInput,      setTagInput]      = useState("");
    const [errors, setErrors] = useState<{ tagNo?: string; media?: string }>({});

    // Local-only edits to already-saved media (remove/reorder). Not yet sent
    // to the API — see ExistingMediaCard comment.
    const [removedExistingIds, setRemovedExistingIds] = useState<Set<number>>(new Set());
    const [existingOrders,     setExistingOrders]     = useState<Map<number, number>>(new Map());

    const tagInputRef = useRef<HTMLInputElement>(null);

    const { data: filterData, isLoading: filtersLoading } = useGetAllFilters();
    const filters = filterData?.data ?? [];

    // When arriving from the products listing "Edit Media" action, lock the
    // tag number to the one being edited and pull its currently-saved details
    // so the form reflects existing state instead of looking empty/new.
    const { data: existingItem } = useGetProductByTagNo(editTagNo);
    const existingMedia = (existingItem?.data?.images ?? [])
        .filter(m => !removedExistingIds.has(m.id))
        .map(m => existingOrders.has(m.id) ? { ...m, displayOrder: String(existingOrders.get(m.id)) } : m);
    const existingImages = existingMedia.filter(m => m.type === "image");
    const existingVideos = existingMedia.filter(m => m.type === "video");

    const removeExistingMedia = (id: number) =>
        setRemovedExistingIds(prev => new Set(prev).add(id));
    const setExistingOrder = (id: number, v: number) =>
        setExistingOrders(prev => new Map(prev).set(id, v));

    useEffect(() => {
        if (editTagNo) setTagNo(editTagNo);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editTagNo]);

    // Prefill description/tags/filters once the existing item (and, if it has
    // filterIds, the filter name map needed to highlight auto-tags) is ready.
    // Runs once per edit session via prefillDone — user edits afterwards must
    // not be clobbered by a refetch.
    const prefillDone = useRef(false);
    useEffect(() => {
        if (!isEditMode || prefillDone.current) return;
        const item = existingItem?.data;
        if (!item) return;
        if (item.filterIds && filterNameMap.size === 0) return;

        if (item.shortDescription) setShortDesc(item.shortDescription);
        if (item.description) setLongDesc(item.description);

        let parsedTags: string[] = [];
        if (item.tags) {
            try { parsedTags = JSON.parse(item.tags); } catch { /* malformed tags, ignore */ }
            if (parsedTags.length) setTags(parsedTags);
        }

        if (item.filterIds) {
            const ids = item.filterIds.split(",").map(s => s.trim()).filter(Boolean);
            setSelectedFilters(new Set(ids));
            const autoIds = ids.filter(id => {
                const name = filterNameMap.get(id);
                return name && parsedTags.includes(name);
            });
            setAutoTagIds(new Set(autoIds));
        }

        prefillDone.current = true;
    }, [isEditMode, existingItem, filterNameMap]);

    // Build filterNameMap once filters load
    useEffect(() => {
        if (!filters.length) return;
        const map = new Map<string, string>();
        filters.forEach(f => {
            map.set(f.id, f.filter);
            f.subFilter?.forEach(s => map.set(String(s.id), s.name));
        });
        setFilterNameMap(map);
    }, [filters]);

    const updateMutation = useUpdateItemTag();
    const isSaving = updateMutation.isPending;

    useEffect(() => {
        return () => {
            images.forEach(x => URL.revokeObjectURL(x.previewUrl));
            videos.forEach(x => URL.revokeObjectURL(x.previewUrl));
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // ── File handlers ─────────────────────────────────────────────────────────

    const addFiles = useCallback((files: File[], kind: "image" | "video") => {
        const filtered = files.filter(f => f.type.startsWith(`${kind}/`));
        const current  = kind === "image" ? images : videos;
        const max      = kind === "image" ? MAX_IMAGES : MAX_VIDEOS;
        const toAdd    = filtered.slice(0, max - current.length);
        if (!toAdd.length) return;

        const items = toAdd.map((file, i) => ({
            uid:          nextUid(),
            file,
            displayOrder: current.length + i + 1,
            previewUrl:   URL.createObjectURL(file),
        }));
        if (kind === "image") setImages(prev => [...prev, ...items]);
        else                  setVideos(prev => [...prev, ...items]);
        setErrors(e => ({ ...e, media: undefined }));
    }, [images, videos]);

    const removeMedia = useCallback((uid: string, kind: "image" | "video") => {
        const setter = kind === "image" ? setImages : setVideos;
        setter(prev => {
            const item = prev.find(x => x.uid === uid);
            if (item) URL.revokeObjectURL(item.previewUrl);
            return prev.filter(x => x.uid !== uid);
        });
    }, []);

    const setOrder = (uid: string, v: number, kind: "image" | "video") => {
        const setter = kind === "image" ? setImages : setVideos;
        setter(prev => prev.map(x => x.uid === uid ? { ...x, displayOrder: v } : x));
    };

    // ── Filter + auto-tag toggle ──────────────────────────────────────────────

    const toggleFilter = useCallback((id: string) => {
        const name = filterNameMap.get(id);
        setSelectedFilters(prev => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
                // Remove the auto-tag if it was added by this filter
                if (name) {
                    setTags(t => t.filter(tag => tag !== name));
                    setAutoTagIds(a => { const s = new Set(a); s.delete(id); return s; });
                }
            } else {
                next.add(id);
                // Auto-append filter name to tags (deduplicated)
                if (name) {
                    setTags(t => t.includes(name) ? t : [...t, name]);
                    setAutoTagIds(a => { const s = new Set(a); s.add(id); return s; });
                }
            }
            return next;
        });
    }, [filterNameMap]);

    // ── Manual tag input ──────────────────────────────────────────────────────

    const commitTag = () => {
        const val = tagInput.trim();
        if (!val || tags.includes(val)) { setTagInput(""); return; }
        setTags(prev => [...prev, val]);
        setTagInput("");
    };

    const handleTagKey = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter" || e.key === ",") { e.preventDefault(); commitTag(); }
        if (e.key === "Backspace" && !tagInput && tags.length) {
            const last = tags[tags.length - 1];
            setTags(t => t.slice(0, -1));
            // If the last tag was auto, deselect its filter too
            const filterId = [...autoTagIds].find(id => filterNameMap.get(id) === last);
            if (filterId) {
                setSelectedFilters(p => { const s = new Set(p); s.delete(filterId); return s; });
                setAutoTagIds(a => { const s = new Set(a); s.delete(filterId); return s; });
            }
        }
    };

    const removeTag = (tag: string) => {
        setTags(t => t.filter(x => x !== tag));
        // If it was an auto-tag, deselect the filter too
        const filterId = [...autoTagIds].find(id => filterNameMap.get(id) === tag);
        if (filterId) {
            setSelectedFilters(p => { const s = new Set(p); s.delete(filterId); return s; });
            setAutoTagIds(a => { const s = new Set(a); s.delete(filterId); return s; });
        }
    };

    // ── Reset ─────────────────────────────────────────────────────────────────

    const reset = () => {
        images.forEach(x => URL.revokeObjectURL(x.previewUrl));
        videos.forEach(x => URL.revokeObjectURL(x.previewUrl));
        setImages([]);
        setVideos([]);
        setTagNo(isEditMode ? editTagNo : ""); setShortDesc(""); setLongDesc("");
        setSelectedFilters(new Set()); setAutoTagIds(new Set());
        setTags([]); setTagInput("");
        setRemovedExistingIds(new Set()); setExistingOrders(new Map());
        setErrors({});
    };

    // ── Submit ────────────────────────────────────────────────────────────────

    const handleSave = () => {
        if (!tagNo.trim()) { setErrors({ tagNo: "Tag number is required." }); return; }
        if (images.length === 0 && videos.length === 0) { setErrors({ media: "Add at least one image or video." }); return; }
        setErrors({});

        // Flush any pending tag input
        const allTags = tagInput.trim() ? [...tags, tagInput.trim()] : tags;

        const payload = {
            media: [
                ...images.map(x => ({ file: x.file, type: "image" as const, displayOrder: x.displayOrder })),
                ...videos.map(x => ({ file: x.file, type: "video" as const, displayOrder: x.displayOrder })),
            ],
            filterIds:        Array.from(selectedFilters),
            tags:             allTags,
            shortDescription: shortDesc,
            longDescription:  longDesc,
        };

        updateMutation.mutate(
            { tagNo: tagNo.trim(), payload },
            {
                onSuccess: () => { reset(); router.push("/admin/dashboard/product"); },
                onError:   (e) => console.log(e, 'errData'),
            },
        );
    };

    const totalMedia = images.length + videos.length;

    // For tag highlight: which tags came from auto-filter selection
    const autoTagNames = new Set([...autoTagIds].map(id => filterNameMap.get(id)).filter(Boolean) as string[]);

    return (
        <Box bg="bg.surface" minH="100vh" p={{ base: 3, md: 4 }}>

            {/* ── Page Header ─────────────────────────────────────────── */}
            <Flex align="center" justify="space-between" mb={4} flexWrap="wrap" gap={2}>
                <Flex align="center" gap={3}>
                    <Flex w={9} h={9} bg="bg.brand" borderRadius="md"
                        align="center" justify="center" color="white" flexShrink={0}>
                        <ImageIcon size={16} />
                    </Flex>
                    <Box>
                        <Text fontSize="sm" fontWeight="bold" color="text.primary" lineHeight="1.2">
                            Item Media Upload
                        </Text>
                        <Text fontSize="2xs" color="text.muted">Attach media, filters and descriptions to a tag</Text>
                    </Box>
                </Flex>
                <Flex gap={2} align="center">
                    {totalMedia > 0 && (
                        <Box px={2} py="2px" bg="bg.brandSubtle" borderRadius="full" border="1px solid" borderColor="border.focus">
                            <Text fontSize="2xs" fontWeight="bold" color="text.brand">
                                {totalMedia} file{totalMedia !== 1 ? "s" : ""}
                            </Text>
                        </Box>
                    )}
                    {selectedFilters.size > 0 && (
                        <Box px={2} py="2px" bg="bg.subtle" borderRadius="full" border="1px solid" borderColor="border.emphasis">
                            <Text fontSize="2xs" fontWeight="bold" color="text.secondary">
                                {selectedFilters.size} filter{selectedFilters.size !== 1 ? "s" : ""}
                            </Text>
                        </Box>
                    )}
                </Flex>
            </Flex>

            {/* ── Top two-column grid ──────────────────────────────────── */}
            <Box display="grid" gridTemplateColumns={{ base: "1fr", lg: "1fr 1fr" }} gap={3} mb={3}>

                {/* ── LEFT: Item Details ──────────────────────────────── */}
                <Section icon={<SlidersHorizontal size={12} />} title="Item Details">
                    <Box display="grid" gap={3}>

                        {/* Tag No */}
                        <Box>
                            <Flex align="center" justify="space-between" mb="4px">
                                <FL required>Tag Number</FL>
                                {isEditMode && (
                                    <Flex align="center" gap="3px">
                                        <Pencil size={9} />
                                        <Text fontSize="2xs" fontWeight="bold" color="text.brand">Editing</Text>
                                    </Flex>
                                )}
                            </Flex>
                            <input
                                value={tagNo}
                                onChange={e => { setTagNo(e.target.value); setErrors(ev => ({ ...ev, tagNo: undefined })); }}
                                placeholder="e.g. TAG-001"
                                readOnly={isEditMode}
                                style={{
                                    ...inputStyle(!!errors.tagNo),
                                    ...(isEditMode ? { cursor: "not-allowed", opacity: 0.75 } : {}),
                                }}
                            />
                            {errors.tagNo && (
                                <Text fontSize="2xs" color="red.500" mt="3px" fontWeight="semibold">{errors.tagNo}</Text>
                            )}
                        </Box>

                        {/* Short Description */}
                        <Box>
                            <FL>Short Description</FL>
                            <input
                                value={shortDesc}
                                onChange={e => setShortDesc(e.target.value)}
                                placeholder="One-line summary of the item…"
                                style={inputStyle()}
                            />
                        </Box>

                        {/* Long Description */}
                        <Box>
                            <FL>Long Description</FL>
                            <textarea
                                value={longDesc}
                                onChange={e => setLongDesc(e.target.value)}
                                placeholder="Detailed description, features, specifications…"
                                rows={4}
                                style={{ ...inputStyle(), resize: "vertical", lineHeight: 1.5 }}
                            />
                        </Box>

                        {/* Tags */}
                        <Box>
                            <Flex align="center" justify="space-between" mb="4px">
                                <FL>Tags</FL>
                                {tags.length > 0 && (
                                    <Text fontSize="2xs" color="text.muted">{tags.length} tag{tags.length !== 1 ? "s" : ""}</Text>
                                )}
                            </Flex>

                            {/* Tag chip input box */}
                            <Box
                                border="1px solid" borderColor="border.default" borderRadius="md"
                                bg="bg.subtle" p={2} minH="38px"
                                onClick={() => tagInputRef.current?.focus()}
                                cursor="text"
                            >
                                <Flex flexWrap="wrap" gap={1.5} align="center">
                                    {tags.map(tag => (
                                        <TagChip
                                            key={tag}
                                            label={tag}
                                            auto={autoTagNames.has(tag)}
                                            onRemove={() => removeTag(tag)}
                                        />
                                    ))}
                                    <input
                                        ref={tagInputRef}
                                        value={tagInput}
                                        onChange={e => setTagInput(e.target.value)}
                                        onKeyDown={handleTagKey}
                                        onBlur={commitTag}
                                        placeholder={tags.length === 0 ? "Type a tag and press Enter…" : ""}
                                        style={{
                                            flex: 1, minWidth: 120, border: "none", outline: "none",
                                            background: "transparent", fontSize: 11,
                                            color: "var(--chakra-colors-text-primary)",
                                            fontFamily: "inherit", padding: "1px 0",
                                        }}
                                    />
                                </Flex>
                            </Box>
                            <Text fontSize="2xs" color="text.muted" mt="3px">
                                Purple tags are auto-added from selected filters · press Enter or comma to add custom
                            </Text>
                        </Box>
                    </Box>
                </Section>

                {/* ── RIGHT: Filters ──────────────────────────────────── */}
                <Section
                    icon={<Tag size={12} />}
                    title="Filters"
                    right={
                        selectedFilters.size > 0 ? (
                            <Box px={2} py="1px" borderRadius="full" bg="bg.brandSubtle" border="1px solid" borderColor="border.focus">
                                <Text fontSize="2xs" fontWeight="bold" color="text.brand">
                                    {selectedFilters.size} selected
                                </Text>
                            </Box>
                        ) : undefined
                    }
                >
                    {filtersLoading ? (
                        <Text fontSize="2xs" color="text.muted">Loading filters…</Text>
                    ) : filters.length === 0 ? (
                        <Text fontSize="2xs" color="text.disabled">No filters configured yet.</Text>
                    ) : (
                        <Box display="grid" gap={2.5} maxH="340px" overflowY="auto"
                            css={{ "&::-webkit-scrollbar": { width: "4px" }, "&::-webkit-scrollbar-thumb": { bg: "border.default", borderRadius: "full" } }}>
                            {filters.map(f => (
                                <Box key={f.id}
                                    border="1px solid" borderColor={selectedFilters.has(f.id) ? "border.focus" : "border.card"}
                                    borderRadius="md" p={2}
                                    bg={selectedFilters.has(f.id) ? "bg.brandSubtle" : "bg.subtle"}
                                    transition="all 0.1s"
                                >
                                    {/* Parent filter */}
                                    <text
                                        style={{
                                            display: "inline-flex", alignItems: "center", gap: 5,
                                            padding: "2px 8px", borderRadius: 999,
                                            border: `1px solid ${selectedFilters.has(f.id) ? "var(--chakra-colors-border-focus)" : "var(--chakra-colors-border-emphasis)"}`,
                                            background: selectedFilters.has(f.id) ? "var(--chakra-colors-bg-brand)" : "transparent",
                                            color: selectedFilters.has(f.id) ? "#fff" : "var(--chakra-colors-text-primary)",
                                            cursor: "pointer", fontSize: 11, fontWeight: 700, transition: "all 0.15s",
                                            marginBottom: f.subFilter?.length ? 6 : 0,
                                        }}>
                                        {selectedFilters.has(f.id) && <Check size={9} />}
                                        {f.filter}
                                    </text>

                                    {/* Sub-filters */}
                                    {f.subFilter?.length > 0 && (
                                        <Flex flexWrap="wrap" gap={1.5}>
                                            {f.subFilter.map(sub => {
                                                const sid = String(sub.id);
                                                const sel = selectedFilters.has(sid);
                                                return (
                                                    <button key={sid} type="button" onClick={() => toggleFilter(sid)}
                                                        style={{
                                                            display: "inline-flex", alignItems: "center", gap: 4,
                                                            padding: "1px 8px", borderRadius: 999,
                                                            border: `1px solid ${sel ? "var(--chakra-colors-border-focus)" : "var(--chakra-colors-border-default)"}`,
                                                            background: sel ? "var(--chakra-colors-bg-brandSubtle)" : "transparent",
                                                            color: sel ? "var(--chakra-colors-text-brand)" : "var(--chakra-colors-text-muted)",
                                                            cursor: "pointer", fontSize: 10, fontWeight: 600, transition: "all 0.15s",
                                                        }}>
                                                        {sel && <Check size={8} />}
                                                        {sub.name}
                                                    </button>
                                                );
                                            })}
                                        </Flex>
                                    )}
                                </Box>
                            ))}
                        </Box>
                    )}
                </Section>
            </Box>

            {/* ── Bottom two-column grid: Images + Videos ──────────────── */}
            <Box display="grid" gridTemplateColumns={{ base: "1fr", md: "3fr 2fr" }} gap={3} mb={3}>

                {/* ── Images ──────────────────────────────────────────── */}
                <Section icon={<ImageIcon size={12} />} title="Images">
                    <ExistingMediaStrip items={existingImages} kind="image"
                        onRemove={removeExistingMedia} onOrder={setExistingOrder} />
                    <DropBar
                        accept="image/*"
                        icon={<Upload size={13} />}
                        label="Upload Images"
                        current={images.length}
                        max={MAX_IMAGES}
                        disabled={images.length >= MAX_IMAGES}
                        onFiles={f => addFiles(f, "image")}
                    />
                    {images.length > 0 && (
                        <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(110px, 1fr))" gap={2} mt={2}>
                            {images.map(item => (
                                <MediaCard key={item.uid} item={item} kind="image"
                                    onRemove={() => removeMedia(item.uid, "image")}
                                    onOrder={v => setOrder(item.uid, v, "image")} />
                            ))}
                        </Box>
                    )}
                    {errors.media && images.length === 0 && (
                        <Text fontSize="2xs" color="red.500" mt={2} fontWeight="semibold">{errors.media}</Text>
                    )}
                </Section>

                {/* ── Videos ──────────────────────────────────────────── */}
                <Section icon={<Film size={12} />} title="Videos">
                    <ExistingMediaStrip items={existingVideos} kind="video"
                        onRemove={removeExistingMedia} onOrder={setExistingOrder} />
                    <DropBar
                        accept="video/*"
                        icon={<Film size={13} />}
                        label="Upload Videos"
                        current={videos.length}
                        max={MAX_VIDEOS}
                        disabled={videos.length >= MAX_VIDEOS}
                        onFiles={f => addFiles(f, "video")}
                    />
                    {videos.length > 0 && (
                        <Box display="grid" gridTemplateColumns="repeat(auto-fill, minmax(110px, 1fr))" gap={2} mt={2}>
                            {videos.map(item => (
                                <MediaCard key={item.uid} item={item} kind="video"
                                    onRemove={() => removeMedia(item.uid, "video")}
                                    onOrder={v => setOrder(item.uid, v, "video")} />
                            ))}
                        </Box>
                    )}
                    {errors.media && images.length === 0 && videos.length === 0 && (
                        <Text fontSize="2xs" color="red.500" mt={2} fontWeight="semibold">{errors.media}</Text>
                    )}
                </Section>
            </Box>

            {/* ── Actions ─────────────────────────────────────────────── */}
            <Flex gap={2} justify="flex-end" flexWrap="wrap">
                <Button size="xs" borderRadius="full" fontSize="2xs" fontWeight="bold"
                    bg="transparent" color="text.secondary" borderWidth="1px" borderColor="border.emphasis"
                    gap={1.5} onClick={reset} disabled={isSaving} _hover={{ bg: "bg.subtle" }}>
                    <RotateCcw size={11} /> Reset
                </Button>
                <Button size="xs" borderRadius="full" fontSize="2xs" fontWeight="bold"
                    bg="bg.brand" color="white" gap={1.5}
                    onClick={handleSave} loading={isSaving} _hover={{ bg: "bg.darkBrand" }}>
                    <Upload size={11} />
                    Upload &amp; Save
                </Button>
            </Flex>
        </Box>
    );
}
