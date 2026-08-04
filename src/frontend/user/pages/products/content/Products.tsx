"use client"

import React, { memo, useState, useCallback, useMemo, useEffect, useRef } from "react"
import { useRouter, usePathname, useSearchParams } from "next/navigation"
import {
    Box, Button, HStack, VStack, Text, IconButton,
    SimpleGrid, Container,
    Drawer, useDisclosure,
} from "@chakra-ui/react"
import {
    ChevronDown, ChevronUp, SlidersHorizontal,
    ArrowUpDown, LayoutGrid, Check, X,
} from "lucide-react"
import {
    SORT_OPTIONS,
    DEFAULT_SORT,
    type SortOption,
} from "../constant/Products"
import type { FilterGroup, FilterSubItem, ProductFilterParams } from "../type/Products"
import { useGetFilteredProducts, useGetFilters } from "../hook/useProducts"
import { ProductGrid } from "../component/ProductGrid"

// ─────────────────────────────────────────────────────────
//  FILTER SECTION
// ─────────────────────────────────────────────────────────
interface FilterSectionProps {
    title: string
    options: FilterSubItem[]
    selected: number[]
    onToggle: (id: number) => void
    showInitial?: number
}

const FilterSection = memo(function FilterSection({
    title, options, selected, onToggle, showInitial = 4,
}: FilterSectionProps) {
    const [expanded, setExpanded] = useState(false)
    const visible = expanded ? options : options.slice(0, showInitial)
    const extra = options.length - showInitial

    return (
        <Box>
            <Text
                fontSize="xs" fontWeight="700" color="text.primary"
                letterSpacing="0.08em" textTransform="uppercase" mb={2} fontFamily="body"
            >
                {title}
            </Text>
            <VStack align="stretch" gap={1.5}>
                {visible.map(opt => {
                    const isChecked = selected.includes(opt.id)
                    return (
                        <HStack key={opt.id} gap={2} cursor="pointer" onClick={() => onToggle(opt.id)}>
                            <Box
                                w={4} h={4} borderRadius="sm" border="1.5px solid" flexShrink={0}
                                borderColor={isChecked ? "brand.primary" : "border.emphasis"}
                                bg={isChecked ? "brand.primary" : "bg.card"}
                                display="flex" alignItems="center" justifyContent="center"
                                transition="background 0.1s, border-color 0.1s"
                            >
                                {isChecked && <Check size={10} color="var(--chakra-colors-text-inverse)" />}
                            </Box>
                            <Text fontSize="xs" color="text.secondary" flex={1} fontFamily="body">{opt.name}</Text>
                        </HStack>
                    )
                })}
            </VStack>
            {extra > 0 && (
                <HStack gap={1} mt={2} cursor="pointer" onClick={() => setExpanded(e => !e)}>
                    {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    <Text fontSize="xs" color="brand.primary" fontWeight="500" fontFamily="body">
                        {expanded ? "Show less" : `${extra} more`}
                    </Text>
                </HStack>
            )}
        </Box>
    )
})

// ─────────────────────────────────────────────────────────
//  DESKTOP FILTERS
// ─────────────────────────────────────────────────────────
interface FilterPanelProps {
    groups: FilterGroup[]
    selected: number[]
    onToggle: (id: number) => void
    onClear: () => void
    activeCount: number
}

const DesktopFilters = memo(function DesktopFilters({
    groups, selected, onToggle, onClear, activeCount,
}: FilterPanelProps) {
    return (
        <Box
            w="15%" flexShrink={0}
            position="sticky" top="130px"
            maxH="calc(100vh - 80px)" overflowY="auto"
            css={{ scrollbarWidth: "none" }}
            pr={2}
        >
            <HStack justify="space-between" mb={5}>
                <HStack gap={2}>
                    <Text fontSize="xs" fontWeight="800" color="text.primary"
                        letterSpacing="0.1em" fontFamily="heading">
                        FILTERS
                    </Text>
                    {activeCount > 0 && (
                        <Box bg="brand.primary" borderRadius="full" w={5} h={5}
                            display="flex" alignItems="center" justifyContent="center">
                            <Text fontSize="9px" color="text.inverse" fontWeight="700" fontFamily="body">{activeCount}</Text>
                        </Box>
                    )}
                </HStack>
                {activeCount > 0 && (
                    <Text fontSize="xs" color="brand.primary" fontWeight="600"
                        cursor="pointer" onClick={onClear}
                        _hover={{ textDecoration: "underline" }} fontFamily="body">
                        Clear all
                    </Text>
                )}
            </HStack>

            <VStack align="stretch" gap={5}>
                {groups.map(group => (
                    <Box key={group.id}>
                        <FilterSection
                            title={group.filter} options={group.subFilter}
                            selected={selected} onToggle={onToggle}
                        />
                        <Box h="1px" bg="border.default" mt={4} />
                    </Box>
                ))}
            </VStack>
        </Box>
    )
})



// ─────────────────────────────────────────────────────────
//  ACTIVE FILTER CHIPS
// ─────────────────────────────────────────────────────────
const ActiveFilterChips = memo(function ActiveFilterChips({
    selected, labelMap, onRemove, onClear,
}: {
    selected: number[]
    labelMap: Map<number, string>
    onRemove: (id: number) => void
    onClear: () => void
}) {
    if (!selected.length) return null
    return (
        <HStack gap={2} flexWrap="wrap">
            {selected.map(id => (
                <HStack
                    key={id} gap={1}
                    border="1px solid" borderColor="border.emphasis"
                    borderRadius="full" px={3} py={1} bg="bg.card"
                >
                    <Text fontSize="xs" fontWeight="500" color="text.primary" fontFamily="body">
                        {labelMap.get(id) ?? id}
                    </Text>
                    <Box cursor="pointer" color="text.muted" _hover={{ color: "text.primary" }}
                        onClick={() => onRemove(id)}>
                        <X size={11} />
                    </Box>
                </HStack>
            ))}
            <Text fontSize="xs" color="brand.primary" fontWeight="600"
                cursor="pointer" onClick={onClear}
                _hover={{ textDecoration: "underline" }} fontFamily="body">
                Clear all
            </Text>
        </HStack>
    )
})

// ─────────────────────────────────────────────────────────
//  MOBILE DRAWER FILTER PANEL
// ─────────────────────────────────────────────────────────
interface MobileFilterBodyProps {
    groups: FilterGroup[]
    selected: number[]
    onToggle: (id: number) => void
    activeCategory: number
    onCategoryChange: (c: number) => void
}

const MobileFilterBody = memo(function MobileFilterBody({
    groups, selected, onToggle, activeCategory, onCategoryChange,
}: MobileFilterBodyProps) {
    const activeGroup = groups.find(g => g.id === activeCategory)
    const opts = activeGroup?.subFilter ?? []

    return (
        <HStack align="stretch" h="100%" gap={0}>
            {/* Left: category tabs */}
            <VStack
                w="150px" flexShrink={0} align="stretch" gap={0}
                borderRight="1px solid" borderColor="border.default"
                overflowY="auto" bg="bg.surface"
                css={{ scrollbarWidth: "none" }}
            >
                {groups.map(group => {
                    const ids = group.subFilter.map(o => o.id)
                    const cnt = selected.filter(s => ids.includes(s)).length
                    const isActive = activeCategory === group.id
                    return (
                        <HStack
                            key={group.id} px={3} py={3} gap={2}
                            bg={isActive ? "bg.card" : "transparent"}
                            borderLeft={isActive ? "3px solid" : "3px solid transparent"}
                            borderColor={isActive ? "brand.primary" : "transparent"}
                            cursor="pointer"
                            onClick={() => onCategoryChange(group.id)}
                            _hover={{ bg: "bg.card" }}
                        >
                            <Text
                                fontSize="xs"
                                fontWeight={isActive ? "600" : "400"}
                                color={isActive ? "brand.primary" : "text.secondary"}
                                flex={1} fontFamily="body"
                            >
                                {group.filter}
                            </Text>
                            {cnt > 0 && (
                                <Box bg="brand.primary" borderRadius="full" w={4} h={4}
                                    display="flex" alignItems="center" justifyContent="center">
                                    <Text fontSize="9px" color="text.inverse" fontWeight="700" fontFamily="body">{cnt}</Text>
                                </Box>
                            )}
                        </HStack>
                    )
                })}
            </VStack>

            {/* Right: options */}
            <VStack align="stretch" flex={1} overflowY="auto"
                px={3} py={3} gap={0} css={{ scrollbarWidth: "none" }}>
                {opts.map(opt => {
                    const isSelected = selected.includes(opt.id)
                    return (
                        <HStack
                            key={opt.id} py={3}
                            borderBottom="1px solid" borderColor="border.default"
                            justify="space-between" cursor="pointer"
                            onClick={() => onToggle(opt.id)}
                        >
                            <HStack gap={2}>
                                <Box
                                    w={4} h={4} borderRadius="sm" border="1.5px solid" flexShrink={0}
                                    borderColor={isSelected ? "brand.primary" : "border.emphasis"}
                                    bg={isSelected ? "brand.primary" : "bg.card"}
                                    display="flex" alignItems="center" justifyContent="center"
                                    transition="background 0.1s, border-color 0.1s"
                                >
                                    {isSelected && <Check size={10} color="var(--chakra-colors-text-inverse)" />}
                                </Box>
                                <Text
                                    fontSize="sm"
                                    color={isSelected ? "brand.primary" : "text.secondary"}
                                    fontWeight={isSelected ? "500" : "400"}
                                    fontFamily="body"
                                >
                                    {opt.name}
                                </Text>
                            </HStack>
                        </HStack>
                    )
                })}
            </VStack>
        </HStack>
    )
})

// ─────────────────────────────────────────────────────────
//  MOBILE ACTIONS
// ─────────────────────────────────────────────────────────
interface MobileActionsProps extends FilterPanelProps {
    sortBy: SortOption
    onSortChange: (v: SortOption) => void
}

const MobileActions = memo(function MobileActions({
    groups, selected, onToggle, onClear, activeCount, sortBy, onSortChange,
}: MobileActionsProps) {
    const filterDisc = useDisclosure()
    const sortDisc = useDisclosure()
    const [activeCategory, setActiveCategory] = useState<number>(groups[0]?.id ?? 0)

    return (
        <>
            {/* Sticky bottom bar */}
            <Box
                position="fixed" bottom={"14"} left={0} right={0} zIndex="docked"
                bg="button.primary"
                borderTop="1px solid" 
                borderColor="border.default"
                borderRadius= {"20px 20px 0px 0px"}
                
            >
                <HStack gap={0}>
                    {/* <Button
                        flex={1} variant="ghost" color="text.inverse" borderRadius={0}
                        py={4} h="auto" gap={2} fontSize="10px" fontWeight="700"
                        letterSpacing="0.06em" fontFamily="ui"
                        _hover={{ bg: "button.primaryHover" }}
                        _active={{ bg: "button.primaryHover" }}
                    >
                        <LayoutGrid size={15} />
                        CATEGORIES
                    </Button> */}

                    <Box w="1px" h="20px" bg="whiteAlpha.300" flexShrink={0} />

                    <Button
                        flex={1} variant="ghost" color="text.inverse" borderRadius={0}
                        py={4} h="auto" gap={2} fontSize="10px" fontWeight="700"
                        letterSpacing="0.06em" fontFamily="ui"
                        onClick={sortDisc.onOpen}
                        _hover={{ bg: "button.primaryHover" }}
                        _active={{ bg: "button.primaryHover" }}
                    >
                        <ArrowUpDown size={15} />
                        SORT
                    </Button>

                    <Box w="1px" h="20px" bg="whiteAlpha.300" flexShrink={0} />

                    <Button
                        flex={1} variant="ghost" color="text.inverse" borderRadius={0}
                        py={4} h="auto" gap={2} fontSize="10px" fontWeight="700"
                        letterSpacing="0.06em" fontFamily="ui"
                        onClick={filterDisc.onOpen}
                        _hover={{ bg: "button.primaryHover" }}
                        _active={{ bg: "button.primaryHover" }}
                    >
                        <Box position="relative">
                            <SlidersHorizontal size={15} />
                            {activeCount > 0 && (
                                <Box
                                    position="absolute" top="-6px" right="-6px"
                                    bg="yellow.400" borderRadius="full" w={4} h={4}
                                    display="flex" alignItems="center" justifyContent="center"
                                >
                                    <Text fontSize="9px" fontWeight="800" color="text.primary" fontFamily="body">
                                        {activeCount}
                                    </Text>
                                </Box>
                            )}
                        </Box>
                        FILTER
                    </Button>
                </HStack>
            </Box>

            {/* ── Filter Drawer ── */}
            <Drawer.Root
                open={filterDisc.open}
                onOpenChange={e => { if (!e.open) filterDisc.onClose() }}
                placement="bottom"
                size="full"
            >
                <Drawer.Backdrop />
                <Drawer.Positioner>
                    <Drawer.Content borderTopRadius="2xl" maxH="92vh">
                        <Drawer.Header borderBottom="1px solid" borderColor="border.default" py={3} px={4}>
                            <HStack justify="space-between">
                                <HStack gap={2}>
                                    <IconButton aria-label="close" size="sm" variant="ghost"
                                        color="text.primary" onClick={filterDisc.onClose}>
                                        <X size={18} />
                                    </IconButton>
                                    <Text fontSize="md" fontWeight="700" color="text.primary" fontFamily="heading">
                                        Filters
                                    </Text>
                                </HStack>
                                {activeCount > 0 && (
                                    <Text fontSize="xs" color="brand.primary" fontWeight="600"
                                        cursor="pointer" onClick={onClear} fontFamily="body">
                                        Clear all
                                    </Text>
                                )}
                            </HStack>
                        </Drawer.Header>

                        <Drawer.Body p={0} overflow="hidden">
                            <MobileFilterBody
                                groups={groups}
                                selected={selected}
                                onToggle={onToggle}
                                activeCategory={activeCategory}
                                onCategoryChange={setActiveCategory}
                            />
                        </Drawer.Body>

                        <Box borderTop="1px solid" borderColor="border.default" px={4} py={3} bg="bg.card">
                            <HStack gap={3}>
                                <Button
                                    flex={1} variant="outline" borderRadius="xl"
                                    borderColor="border.default" color="text.primary"
                                    fontSize="sm" fontWeight="600" fontFamily="ui"
                                    onClick={onClear}
                                >
                                    Clear all
                                </Button>
                                <Button
                                    flex={2} borderRadius="xl"
                                    bg="button.primary" color="button.primaryText"
                                    fontSize="sm" fontWeight="700" fontFamily="ui"
                                    _hover={{ bg: "button.primaryHover" }}
                                    onClick={filterDisc.onClose}
                                >
                                    Apply filters
                                </Button>
                            </HStack>
                        </Box>
                    </Drawer.Content>
                </Drawer.Positioner>
            </Drawer.Root>

            {/* ── Sort Drawer ── */}
            <Drawer.Root
                open={sortDisc.open}
                onOpenChange={e => { if (!e.open) sortDisc.onClose() }}
                placement="bottom"
            >
                <Drawer.Backdrop />
                <Drawer.Positioner>
                    <Drawer.Content borderTopRadius="2xl">
                        <Drawer.Body px={4} py={5} bg="bg.card">
                            <Text fontSize="md" fontWeight="700" color="text.primary"
                                textAlign="center" mb={4} fontFamily="heading">
                                Sort by
                            </Text>
                            <VStack align="stretch" gap={0}>
                                {SORT_OPTIONS.map(opt => (
                                    <Box
                                        key={opt.value} py={3.5} px={1} cursor="pointer"
                                        borderBottom="1px solid" borderColor="border.default"
                                        _hover={{ bg: "bg.surface" }}
                                        onClick={() => { onSortChange(opt); sortDisc.onClose() }}
                                    >
                                        <Text
                                            fontSize="sm"
                                            fontWeight={sortBy.value === opt.value ? "600" : "400"}
                                            color={sortBy.value === opt.value ? "brand.primary" : "text.primary"}
                                            fontFamily="body"
                                        >
                                            {opt.label}
                                        </Text>
                                    </Box>
                                ))}
                            </VStack>
                        </Drawer.Body>
                    </Drawer.Content>
                </Drawer.Positioner>
            </Drawer.Root>
        </>
    )
})

// ─────────────────────────────────────────────────────────
//  BUILD API PARAMS FROM SELECTED FILTERS
// ─────────────────────────────────────────────────────────
function buildFilterParams(
    selected: number[], groups: FilterGroup[], sortBy: SortOption, fallbackItemId: number | null
): ProductFilterParams {
    const params: ProductFilterParams = { sortBy: sortBy.value }


    let lastSubItemId: number | undefined
    for (const group of groups) {
        const picked = group.subFilter.filter(opt => selected.includes(opt.id))
        if (!picked.length) continue

        if (group.slider) {
            // Slider/price-range group — last selected range wins
            const range = picked[picked.length - 1]
            if (range.min != null) params.minRate = Number(range.min)
            if (range.max != null) params.maxRate = Number(range.max)
        }
    }
    params.itemId = fallbackItemId ?? undefined
    params.subItemId = lastSubItemId
    params.filterIds = selected

    return params
}

// ─── slugify a filter group's title into a URL-safe query key ─
function slugify(name: string): string {
    return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}

// ─────────────────────────────────────────────────────────
//  MAIN PAGE
// ─────────────────────────────────────────────────────────
const PAGE_SIZE = 20

export const ProductsPage = () => {
    const router = useRouter()
    const pathname = usePathname()
    const searchParams = useSearchParams()

    const [selected, setSelected] = useState<number[]>([])
    const [sortBy, setSortBy] = useState<SortOption>(DEFAULT_SORT)
    const [sortOpen, setSortOpen] = useState(false)

    // A raw `itemId` from the URL (e.g. an external/category link) that doesn't
    // necessarily match a known subFilter id. Used as a fallback for the API
    // param until the user actively picks filters of their own.
    const [directItemId, setDirectItemId] = useState<number | null>(null)
    const hydratedRef = useRef(false)

    // Infinite scroll: grow `size` by PAGE_SIZE on each scroll trigger.
    // `totalPage` is captured from the first fetch (size=PAGE_SIZE) so that
    // `pages === totalPage` reliably means all items have been loaded.
    const [size, setSize] = useState(PAGE_SIZE)
    const [totalPage, setTotalPage] = useState<number | null>(null)

    const pages = size / PAGE_SIZE
    const hasMore = totalPage === null || pages !== totalPage

    const { data: filtersData } = useGetFilters()
    const groups = useMemo(() => filtersData?.data ?? [], [filtersData])

    const labelMap = useMemo(() => {
        const map = new Map<number, string>()
        groups.forEach(g => g.subFilter.forEach(opt => map.set(opt.id, opt.name)))
        return map
    }, [groups])

    // Hydrate selected filters + itemId from the URL once the filter groups are available.
    useEffect(() => {
        if (hydratedRef.current || groups.length === 0) return
        hydratedRef.current = true

        const ids = new Set<number>()

        const filterIds = searchParams.get("filterIds")
        if (filterIds) {
            filterIds.split(",").forEach(id => {
                const n = Number(id)
                if (!Number.isNaN(n)) ids.add(n)
            })
        }

        const itemIdParam = searchParams.get("itemId")
        if (itemIdParam) {
            const n = Number(itemIdParam)
            if (!Number.isNaN(n)) {
                // ids.add(n)
                setDirectItemId(n)
            }
        }

        groups.forEach(group => {
            if (!group.slider) return
            const raw = searchParams.get(slugify(group.filter))
            if (!raw) return
            const [min, max] = raw.split("-")
            const match = group.subFilter.find(opt => opt.min === min && opt.max === max)
            if (match) ids.add(match.id)
        })

        if (ids.size) setSelected(Array.from(ids))
    }, [groups, searchParams])

    const toggle = useCallback((id: number) => {
        setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
    }, [])

    const clearAll = useCallback(() => {
        setDirectItemId(null)
        setSelected([])
    }, [])

    const handleSortChange = useCallback((v: SortOption) => setSortBy(v), [])

    // Reset pagination whenever filters or sort changes
    useEffect(() => {
        setSize(PAGE_SIZE)
        setTotalPage(null)
    }, [selected, sortBy])

    const apiParams = useMemo(
        () => ({ ...buildFilterParams(selected, groups, sortBy, directItemId), page: 0, size }),
        [selected, groups, sortBy, directItemId, size ]
    )

    // Keep the URL in sync with the current filter selection (so a refresh restores it).
    useEffect(() => {
        if (!hydratedRef.current) return

        const params = new URLSearchParams()
        const nonSliderIds: number[] = []

        groups.forEach(group => {
            if (group.slider) {
                const picked = group.subFilter.filter(opt => selected.includes(opt.id))
                if (picked.length) {
                    const range = picked[picked.length - 1]
                    if (range.min != null && range.max != null) {
                        params.set(slugify(group.filter), `${range.min}-${range.max}`)
                    }
                }
            } else {
                group.subFilter.forEach(opt => {
                    if (selected.includes(opt.id)) nonSliderIds.push(opt.id)
                })
            }
        })

        if (nonSliderIds.length) params.set("filterIds", nonSliderIds.join(","))
        if (apiParams.itemId !== undefined) params.set("itemId", String(apiParams.itemId))
        if (apiParams.subItemId !== undefined) params.set("subItemId", String(apiParams.subItemId))

        const qs = params.toString()
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    }, [selected, groups, apiParams.itemId, apiParams.subItemId, pathname, router])

    const { data, isLoading, isFetching } = useGetFilteredProducts(apiParams)

    // Capture totalPages from the very first successful fetch
    useEffect(() => {
        if (data?.data?.totalPages !== undefined && totalPage === null) {
            setTotalPage(data.data.totalPages)
        }
    }, [data, totalPage])

    // Window-scroll infinite scroll trigger
    useEffect(() => {
        const onScroll = () => {
            if (!hasMore || isFetching) return
            const nearBottom =
                window.innerHeight + window.scrollY >= document.body.scrollHeight - 400
            if (nearBottom) setSize(prev => prev + PAGE_SIZE)
        }
        window.addEventListener("scroll", onScroll, { passive: true })
        return () => window.removeEventListener("scroll", onScroll)
    }, [hasMore, isFetching])

    const products = data?.data?.content ?? []
    const totalCount = data?.data?.totalElements ?? products.length
    const activeCount = selected.length
    const isFetchingMore = isFetching && !isLoading

    console.log(products,'products');

    return (
        <Box minH="100vh" bg="bg.surface">
            <Container maxW="container.xl" px={{ base: 3, md: 6 }} py={{ base: 3, md: 5 }}>

                {/* Desktop: filter chips + sort row */}
                <Box
                    display={{ base: "none", md: "flex" }}
                    justifyContent={activeCount > 0 ? "space-between" : "end"}
                    alignItems="center" mb={4} gap={3} flexWrap="wrap"
                >
                    <ActiveFilterChips selected={selected} labelMap={labelMap} onRemove={toggle} onClear={clearAll} />

                    {/* Sort dropdown */}
                    <Box position="relative" flexShrink={0}>
                        <Button
                            size="sm" variant="outline"
                            borderColor="border.default" color="text.secondary"
                            fontSize="xs" fontWeight="500" gap={1.5} fontFamily="ui"
                            onClick={() => setSortOpen(o => !o)}
                        >
                            Sort: {sortBy.label}
                            {sortOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </Button>
                        {sortOpen && (
                            <Box
                                position="absolute" right={0} top="110%" bg="bg.card"
                                borderRadius="xl" boxShadow="md"
                                border="1px solid" borderColor="border.default"
                                zIndex={50} w="220px" py={2}
                            >
                                {SORT_OPTIONS.map(opt => (
                                    <Box
                                        key={opt.value} px={4} py={2.5} cursor="pointer"
                                        bg={sortBy.value === opt.value ? "bg.brandSubtle" : "transparent"}
                                        _hover={{ bg: "bg.surface" }}
                                        onClick={() => { setSortBy(opt); setSortOpen(false) }}
                                    >
                                        <Text
                                            fontSize="xs"
                                            fontWeight={sortBy.value === opt.value ? "600" : "400"}
                                            color={sortBy.value === opt.value ? "brand.primary" : "text.secondary"}
                                            fontFamily="body"
                                        >
                                            {opt.label}
                                        </Text>
                                    </Box>
                                ))}
                            </Box>
                        )}
                    </Box>
                </Box>

                {/* Desktop layout: sidebar + grid */}
                <Box display={{ base: "none", md: "flex" }} gap={"4"} alignItems="flex-start">
                    <DesktopFilters
                        groups={groups} selected={selected} onToggle={toggle}
                        onClear={clearAll} activeCount={activeCount}
                    />
                    <ProductGrid
                        products={products}
                        isLoading={isLoading}
                        isFetchingMore={isFetchingMore}
                        totalCount={totalCount}
                    />
                </Box>

                {/* Mobile layout */}
                <Box display={{ base: "block", md: "none" }}>
                    {activeCount > 0 && (
                        <Box mb={3}>
                            <ActiveFilterChips selected={selected} labelMap={labelMap} onRemove={toggle} onClear={clearAll} />
                        </Box>
                    )}
                    <ProductGrid
                        products={products}
                        isLoading={isLoading}
                        isFetchingMore={isFetchingMore}
                        totalCount={totalCount}
                    />
                    <Box h="72px" />
                </Box>
            </Container>

            {/* Mobile bottom bar + drawers */}
            <Box display={{ base: "block", md: "none" }}>
                <MobileActions
                    groups={groups} selected={selected} onToggle={toggle}
                    onClear={clearAll} activeCount={activeCount}
                    sortBy={sortBy} onSortChange={handleSortChange}
                />
            </Box>
        </Box>
    )
}

export default ProductsPage
