"use client"

import { Box, Flex, Text, Skeleton, SimpleGrid } from "@chakra-ui/react"
import { useState, useRef } from "react"
import { LuChevronDown, LuChevronRight, LuChevronLeft, LuX, LuGem, LuSparkles, LuArrowRight } from "react-icons/lu"
import Link from "next/link"
import Image from "next/image"
import type { NavItem } from "../type/Header"
import { useHeaderNav } from "../hook/useHeader"
import { resolveImage } from "@/frontend/user/utils/image/ResolveImage"

// ─── Types ────────────────────────────────────────────────────────────────────

export type { NavItem }

export interface NavMegaMenuProps {
    logo?: string
    onItemClick?: (item: NavItem) => void
    mobileOpen?: boolean
    onMobileMenuClose?: () => void
}

// ─── Depth helpers ────────────────────────────────────────────────────────────

// True when at least one of this item's children has its own children —
// i.e. the tree goes 3 levels deep (item → sub → sub-sub), which is when
// the dropdown should switch from the narrow single-category modal to the
// full-width, multi-column layout with an image panel on the right.
const hasDeepChildren = (item: NavItem) =>
    item.subLayers.some((s) => s.subLayers.length > 0)

// First non-null image found in this item or any of its descendants —
// used to fill the right-hand image panel when the selected branch (or one
// of its children) has an imgPath.
const findFirstImage = (item: NavItem): string | null => {
    if (item.imgPath) return item.imgPath
    for (const child of item.subLayers) {
        const found = findFirstImage(child)
        if (found) return found
    }
    return null
}

// ─── Keyframe injection ───────────────────────────────────────────────────────

const MegaMenuKeyframes = () => (
    <style>{`
        @keyframes megaMenuIn {
            from { opacity: 0; transform: translateY(-8px); }
            to   { opacity: 1; transform: translateY(0);    }
        }
    `}</style>
)

// ─── Mega dropdown — left category rail + right icon grid ────────────────────

function MegaDropdown({
    item,
    onClose,
    align = "left",
}: {
    item: NavItem
    onClose: () => void
    align?: "left" | "right"
}) {
    const [selectedId, setSelectedId] = useState(item.subLayers[0]?.id)

    if (!item.subLayers.length) return null

    const selected = item.subLayers.find((s) => s.id === selectedId) ?? item.subLayers[0]

    return (
        <>
            <MegaMenuKeyframes />
            <Box
                position="absolute"
                top="100%"
                mt="5px"
                left={align === "left" ? "0" : "auto"}
                right={align === "right" ? "0" : "auto"}
                w="max-content"
                minW="620px"
                maxW="min(960px, calc(100vw - 32px))"
                bg="bg.card"
                border="1px solid"
                borderColor="border.default"
                borderTop="3px solid"
                borderTopColor="brand.primary"
                borderRadius="2xl"
                boxShadow="0 16px 48px rgba(0,0,0,0.16)"
                zIndex={400}
                overflow="hidden"
                animation="megaMenuIn 0.18s ease"
            >
                <Flex>
                    {/* ── Left rail: layer-2 categories ─────────────────────── */}
                    <Box
                        w="30%"
                        flexShrink={0}
                        bg="bg.subtle"
                        borderRight="1px solid"
                        borderColor="border.default"
                        py="3"
                        px="2"
                    >
                        {item.subLayers.map((col) => {
                            const active = col.id === selected.id
                            return (
                                <Link key={col.id} href={col.link} onClick={onClose}>
                                    <Flex
                                        onMouseEnter={() => setSelectedId(col.id)}
                                        alignItems="center"
                                        justifyContent="space-between"
                                        gap="2"
                                        px="3"
                                        py="2.5"
                                        mb="0.5"
                                        borderRadius="lg"
                                        cursor="pointer"
                                        bg={active ? "bg.brandSubtle" : "transparent"}
                                        borderLeft="3px solid"
                                        borderColor={active ? "brand.primary" : "transparent"}
                                        transition="all 0.15s"
                                        _hover={{ bg: "bg.brandSubtle" }}
                                    >
                                        <Text
                                            fontSize="fluid-xs"
                                            fontFamily="body"
                                            fontWeight={active ? "semibold" : "medium"}
                                            color={active ? "text.brand" : "text.secondary"}
                                        >
                                            {col.label}
                                        </Text>
                                        {col.subLayers.length > 0 && (
                                            <LuChevronRight
                                                size={13}
                                                color={
                                                    active
                                                        ? "var(--chakra-colors-brand-primary)"
                                                        : "var(--chakra-colors-text-muted)"
                                                }
                                            />
                                        )}
                                    </Flex>
                                </Link>
                            )
                        })}
                    </Box>

                    {/* ── Right: icon grid for the selected category ────────── */}
                    <Box flex="1" minW="40%" px="4" py="4">
                        {selected.subLayers.length > 0 ? (
                            <SimpleGrid columns={3} gap="4">
                                {selected.subLayers.map((sub) => (
                                    <Link key={sub.id} href={sub.link} onClick={onClose}>
                                        <Flex
                                            direction="column"
                                            alignItems="center"
                                            gap="2"
                                            p="2"
                                            borderRadius="lg"
                                            cursor="pointer"
                                            transition="background 0.15s"
                                            _hover={{ bg: "bg.brandSubtle" }}
                                        >
                                            <Flex
                                                w="52px"
                                                h="52px"
                                                borderRadius="full"
                                                bg="bg.brandSubtle"
                                                alignItems="center"
                                                justifyContent="center"
                                                color="brand.primary"
                                                flexShrink={0}
                                            >
                                                <LuGem size={22} />
                                            </Flex>
                                            <Text
                                                fontSize="fluid-xs"
                                                fontWeight="medium"
                                                color="text.primary"
                                                fontFamily="body"
                                                textAlign="center"
                                                lineHeight="1.3"
                                            >
                                                {sub.label}
                                            </Text>
                                        </Flex>
                                    </Link>
                                ))}
                            </SimpleGrid>
                        ) : selected.imgPath ? (
                            <Link href={selected.link} onClick={onClose}>
                                <Box
                                    position="relative"
                                    w="full"
                                    minH="180px"
                                    borderRadius="xl"
                                    overflow="hidden"
                                    cursor="pointer"
                                >
                                    <Image
                                        src={resolveImage(selected.imgPath) || ""}
                                        alt={selected.label}
                                        fill
                                        style={{ objectFit: "cover" }}
                                    />
                                </Box>
                            </Link>
                        ) : (
                            <Flex
                                direction="column"
                                alignItems="center"
                                justifyContent="center"
                                minH="140px"
                                gap="3"
                            >
                                <Flex
                                    w="56px"
                                    h="56px"
                                    borderRadius="full"
                                    bg="bg.brandSubtle"
                                    alignItems="center"
                                    justifyContent="center"
                                    color="brand.primary"
                                >
                                    <LuGem size={26} />
                                </Flex>
                                <Text fontSize="fluid-sm" color="text.secondary" fontFamily="body">
                                    Explore the full {selected.label} range
                                </Text>
                            </Flex>
                        )}

                        {/* Promo strip — links to the top-level category page */}
                        <Link href={item.link} onClick={onClose}>
                            <Flex
                                mt="6"
                                alignItems="center"
                                justifyContent="space-between"
                                bg="bg.brandSubtle"
                                borderRadius="xl"
                                px="5"
                                py="3"
                                cursor="pointer"
                                transition="background 0.15s"
                                _hover={{ bg: "brand.soft" }}
                            >
                                <Flex alignItems="center" gap="3">
                                    <LuSparkles size={18} color="var(--chakra-colors-brand-primary)" />
                                    <Box>
                                        <Text
                                            fontSize="fluid-sm"
                                            fontWeight="semibold"
                                            color="text.brand"
                                            fontFamily="heading"
                                        >
                                            Shop all {item.label}
                                        </Text>
                                        <Text fontSize="2xs" color="text.secondary" fontFamily="body">
                                            Explore the complete collection
                                        </Text>
                                    </Box>
                                </Flex>
                                <Flex
                                    alignItems="center"
                                    gap="1"
                                    color="brand.primary"
                                    fontWeight="semibold"
                                    fontSize="fluid-xs"
                                    fontFamily="body"
                                    flexShrink={0}
                                >
                                    View All
                                    <LuArrowRight size={14} />
                                </Flex>
                            </Flex>
                        </Link>
                    </Box>
                </Flex>
            </Box>
        </>
    )
}

// ─── Full-width mega dropdown — for 3+ level trees, with an image panel ──────

function FullMegaDropdown({
    item,
    onClose,
}: {
    item: NavItem
    onClose: () => void
}) {
    const [selectedId, setSelectedId] = useState(item.subLayers[0]?.id)

    if (!item.subLayers.length) return null

    const selected = item.subLayers.find((s) => s.id === selectedId) ?? item.subLayers[0]
    const panelImage = findFirstImage(selected)

    return (
        <>
            <MegaMenuKeyframes />
            <Box
                position="absolute"
                top="100%"
                left={0}
                right={0}
                w="full"
                bg="bg.card"
                border="1px solid"
                borderColor="border.default"
                borderTop="3px solid"
                borderTopColor="brand.primary"
                boxShadow="0 16px 48px rgba(0,0,0,0.16)"
                zIndex={400}
                overflow="hidden"
                animation="megaMenuIn 0.18s ease"
            >
                <Flex maxW="1400px" mx="auto" px="6" py="5" gap="6">
                    {/* ── Left rail: layer-2 categories ─────────────────────── */}
                    <Box w="220px" flexShrink={0} borderRight="1px solid" borderColor="border.default" pr="4">
                        {item.subLayers.map((col) => {
                            const active = col.id === selected.id
                            const hasChildren = col.subLayers.length > 0

                            const content = (
                                <Flex
                                    onMouseEnter={() => setSelectedId(col.id)}
                                    alignItems="center"
                                    justifyContent="space-between"
                                    gap="2"
                                    px="3"
                                    py="2.5"
                                    mb="0.5"
                                    borderRadius="lg"
                                    cursor="pointer"
                                    bg={active ? "bg.brandSubtle" : "transparent"}
                                    borderLeft="3px solid"
                                    borderColor={active ? "brand.primary" : "transparent"}
                                    transition="all 0.15s"
                                    _hover={{ bg: "bg.brandSubtle" }}
                                >
                                    <Text
                                        fontSize="fluid-sm"
                                        fontFamily="body"
                                        fontWeight={active ? "semibold" : "medium"}
                                        color={active ? "text.brand" : "text.primary"}
                                    >
                                        {col.label}
                                    </Text>
                                    {hasChildren && (
                                        <LuChevronRight
                                            size={14}
                                            color={
                                                active
                                                    ? "var(--chakra-colors-brand-primary)"
                                                    : "var(--chakra-colors-text-muted)"
                                            }
                                        />
                                    )}
                                </Flex>
                            )

                            return (
                                <Link key={col.id} href={col.link} onClick={onClose}>
                                    {content}
                                </Link>
                            )
                        })}
                    </Box>

                    {/* ── Middle: multi-column layer-3 / layer-4 categories ─── */}
                    <Box flex="1" minW="0" py="1">
                        {selected.subLayers.length > 0 ? (
                            <SimpleGrid columns={{ base: 2, lg: 4 }} gap="6">
                                {selected.subLayers.map((col3) => (
                                    <Box key={col3.id}>
                                        <Link href={col3.link} onClick={onClose}>
                                            <Text
                                                fontSize="fluid-sm"
                                                fontWeight="semibold"
                                                color="text.primary"
                                                fontFamily="heading"
                                                mb="2.5"
                                                cursor="pointer"
                                                _hover={{ color: "text.brand" }}
                                                transition="color 0.15s"
                                            >
                                                {col3.label}
                                            </Text>
                                        </Link>
                                        {col3.subLayers.length > 0 && (
                                            <Flex direction="column" gap="1.5">
                                                {col3.subLayers.map((col4) => (
                                                    <Link key={col4.id} href={col4.link} onClick={onClose}>
                                                        <Text
                                                            fontSize="fluid-xs"
                                                            color="text.secondary"
                                                            fontFamily="body"
                                                            cursor="pointer"
                                                            _hover={{ color: "text.brand" }}
                                                            transition="color 0.15s"
                                                        >
                                                            {col4.label}
                                                        </Text>
                                                    </Link>
                                                ))}
                                            </Flex>
                                        )}
                                    </Box>
                                ))}
                            </SimpleGrid>
                        ) : (
                            <Flex direction="column" alignItems="flex-start" justifyContent="center" h="full" gap="3">
                                <Flex
                                    w="56px"
                                    h="56px"
                                    borderRadius="full"
                                    bg="bg.brandSubtle"
                                    alignItems="center"
                                    justifyContent="center"
                                    color="brand.primary"
                                >
                                    <LuGem size={26} />
                                </Flex>
                                <Text fontSize="fluid-sm" color="text.secondary" fontFamily="body">
                                    Explore the full {selected.label} range
                                </Text>
                            </Flex>
                        )}
                    </Box>

                    {/* ── Right: image panel ──────────────────────────────────── */}
                    <Box w="280px" flexShrink={0}>
                        {panelImage ? (
                            <Link href={selected.link} onClick={onClose}>
                                <Box position="relative" w="full" h="260px" borderRadius="xl" overflow="hidden" cursor="pointer">
                                    <Image
                                        src={resolveImage(panelImage) || ""}
                                        alt={selected.label}
                                        fill
                                        style={{ objectFit: "cover" }}
                                    />
                                </Box>
                            </Link>
                        ) : (
                            <Link href={item.link} onClick={onClose}>
                                <Flex
                                    direction="column"
                                    h="260px"
                                    alignItems="center"
                                    justifyContent="center"
                                    gap="3"
                                    bg="bg.brandSubtle"
                                    borderRadius="xl"
                                    px="5"
                                    cursor="pointer"
                                    transition="background 0.15s"
                                    _hover={{ bg: "brand.soft" }}
                                >
                                    <LuSparkles size={26} color="var(--chakra-colors-brand-primary)" />
                                    <Text
                                        fontSize="fluid-sm"
                                        fontWeight="semibold"
                                        color="text.brand"
                                        fontFamily="heading"
                                        textAlign="center"
                                    >
                                        Shop all {item.label}
                                    </Text>
                                    <Flex alignItems="center" gap="1" color="brand.primary" fontWeight="semibold" fontSize="fluid-xs" fontFamily="body">
                                        View All
                                        <LuArrowRight size={14} />
                                    </Flex>
                                </Flex>
                            </Link>
                        )}
                    </Box>
                </Flex>
            </Box>
        </>
    )
}

// ─── Mobile drill-down nav ────────────────────────────────────────────────────

function MobileNav({ items, onClose }: { items: NavItem[]; onClose: () => void }) {
    const [stack, setStack] = useState<NavItem[][]>([items])
    const [labels, setLabels] = useState<string[]>([])

    const currentItems = stack[stack.length - 1]
    const currentLabel = labels[labels.length - 1]

    const pushLevel = (item: NavItem) => {
        if (!item.subLayers.length) {
            onClose()
            return
        }
        setStack((prev) => [...prev, item.subLayers])
        setLabels((prev) => [...prev, item.label])
    }

    const popLevel = () => {
        setStack((prev) => prev.slice(0, -1))
        setLabels((prev) => prev.slice(0, -1))
    }

    return (
        <Box>
            {stack.length > 1 && (
                <Flex
                    as="button"
                    alignItems="center"
                    gap={2}
                    py={2}
                    px={4}
                    mb={1}
                    w="full"
                    cursor="pointer"
                    borderBottom="1px solid"
                    borderColor="border.default"
                    transition="background 0.15s"
                    _hover={{ bg: "bg.subtle" }}
                    onClick={popLevel}
                >
                    <LuChevronLeft size={16} />
                    <Text fontFamily="body" fontSize="fluid-sm" fontWeight="semibold" color="text.primary">
                        {currentLabel}
                    </Text>
                </Flex>
            )}

            {currentItems.map((item) => {
                const hasChildren = item.subLayers.length > 0

                if (hasChildren) {
                    return (
                        <Flex
                            key={item.id}
                            as="button"
                            w="full"
                            alignItems="center"
                            justifyContent="space-between"
                            py={3}
                            px={4}
                            borderRadius="lg"
                            cursor="pointer"
                            color="text.primary"
                            fontFamily="body"
                            fontSize="fluid-sm"
                            fontWeight="medium"
                            transition="all 0.15s"
                            _hover={{ bg: "brand.soft", color: "brand.primary" }}
                            onClick={() => pushLevel(item)}
                        >
                            {item.label}
                            <LuChevronRight size={15} />
                        </Flex>
                    )
                }

                return (
                    <Link key={item.id} href={item.link} onClick={onClose}>
                        <Flex
                            as="span"
                            w="full"
                            alignItems="center"
                            py={3}
                            px={4}
                            borderRadius="lg"
                            cursor="pointer"
                            color="text.primary"
                            fontFamily="body"
                            fontSize="fluid-sm"
                            fontWeight="medium"
                            transition="all 0.15s"
                            _hover={{ bg: "brand.soft", color: "brand.primary" }}
                        >
                            {item.label}
                        </Flex>
                    </Link>
                )
            })}
        </Box>
    )
}

// ─── Desktop nav item ─────────────────────────────────────────────────────────

function DesktopNavItem({
    item,
    isActive,
    isHovered,
    onEnter,
    onItemClick,
    align,
    onClose,
}: {
    item: NavItem
    isActive: boolean
    isHovered: boolean
    onEnter: () => void
    onItemClick?: (item: NavItem) => void
    align: "left" | "right"
    onClose: () => void
}) {
    const lit = isActive || isHovered
    const hasChildren = item.subLayers.length > 0

    // Shared visual styles for the link/button
    const labelStyles = {
        px: "4" as const,
        py: "3",
        fontFamily: "ui",
        fontSize: "fluid-sm",
        fontWeight: lit ? "semibold" : "normal",
        // semantic token: text.inverse = white on light, black on dark
        // non-lit items get reduced opacity on the same token for the muted look
        color: "text.inverse",
        opacity: lit ? 1 : 0.8,
        bg: lit ? "whiteAlpha.200" : "transparent",
        borderTopRadius: "8px",
        cursor: "pointer",
        whiteSpace: "nowrap" as const,
        position: "relative" as const,
        transition: "opacity 0.2s, color 0.2s, background 0.2s",
        _hover: { opacity: 1 },
        letterSpacing: "wide",
    }

    // Center-expanding underline — no inline styles
    const underline = (
        <Box
            position="absolute"
            bottom="0"
            left="50%"
            h="2px"
            w="calc(100% - 30px)"
            bg="text.inverse"
            borderRadius="full"
            pointerEvents="none"
            transformOrigin="center"
            transform={lit ? "translateX(-50%) scaleX(1)" : "translateX(-50%) scaleX(0)"}
            transition="transform 0.22s ease"
        />
    )

    if (hasChildren) {
        return (
            <Box position="relative" onMouseEnter={onEnter}>
                <Flex
                    as="button"
                    aria-haspopup="true"
                    aria-expanded={isActive}
                    alignItems="center"
                    gap="5px"
                    {...labelStyles}
                    onClick={() => onItemClick?.(item)}
                >
                    {item.label}
                    <Box
                        as="span"
                        display="inline-flex"
                        alignItems="center"
                        transformOrigin="center"
                        transform={isActive ? "rotate(180deg)" : "rotate(0deg)"}
                        transition="transform 0.22s ease"
                    >
                        <LuChevronDown size={13} />
                    </Box>
                    {underline}
                </Flex>
                {isActive && item.subLayers.length > 0 && !hasDeepChildren(item) && (
                    <MegaDropdown item={item} onClose={onClose} align={align} />
                )}
            </Box>
        )
    }

    return (
        <Box position="relative" onMouseEnter={onEnter}>
            <Link href={item.link} onClick={() => onItemClick?.(item)}>
                <Flex as="span" alignItems="center" {...labelStyles}>
                    {item.label}
                    {underline}
                </Flex>
            </Link>
        </Box>
    )
}

// ─── Desktop skeleton ─────────────────────────────────────────────────────────

function NavSkeleton() {
    return (
        <Flex alignItems="center" justifyContent="center" gap={6} px={6} py="15px">
            {[100, 72, 120, 80, 96, 64, 76].map((w, i) => (
                <Skeleton key={i} h="12px" w={`${w}px`} borderRadius="full" opacity={0.35} />
            ))}
        </Flex>
    )
}

// ─── Main export ──────────────────────────────────────────────────────────────

export const NavMegaMenu = ({
    logo,
    onItemClick,
    mobileOpen = false,
    onMobileMenuClose,
}: NavMegaMenuProps) => {
    const { navItems, isLoading } = useHeaderNav()

    const [activeNav, setActiveNav] = useState<number | null>(null)
    const [hoveredId, setHoveredId] = useState<number | null>(null)
    const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

    const handleEnter = (id: number) => {
        if (leaveTimer.current) clearTimeout(leaveTimer.current)
        setActiveNav(id)
        setHoveredId(id)
    }

    const handleLeave = () => {
        setHoveredId(null)
        leaveTimer.current = setTimeout(() => setActiveNav(null), 150)
    }

    const closeMega = () => setActiveNav(null)

    const activeItem = navItems.find((i) => i.id === activeNav) ?? null
    const activeFullItem =
        activeItem && activeItem.subLayers.length > 0 && hasDeepChildren(activeItem) ? activeItem : null

    return (
        <>
            {/* ── Desktop navigation ──────────────────────────────────────── */}
            <Box
                bg="bg.darkBrand"
                display={{ base: "none", md: "block" }}
                position="relative"
                zIndex={100}
                boxShadow="0 2px 10px rgba(0,0,0,0.08)"
                onMouseLeave={handleLeave}
            >
                {isLoading ? (
                    <NavSkeleton />
                ) : (
                    <Flex
                        as="nav"
                        role="navigation"
                        aria-label="Main navigation"
                        alignItems="center"
                        justifyContent="center"
                        maxW="90%"
                        mx="auto"
                        px={{ base: 2, md: 4 }}
                        flexWrap="wrap"
                        gap={0}
                    >
                        {navItems.map((item, idx) => (
                            <DesktopNavItem
                                key={item.id}
                                item={item}
                                isActive={activeNav === item.id}
                                isHovered={hoveredId === item.id}
                                onEnter={() => handleEnter(item.id)}
                                onItemClick={onItemClick}
                                align={idx >= navItems.length - 2 ? "right" : "left"}
                                onClose={closeMega}
                            />
                        ))}
                    </Flex>
                )}

                {/* Full-width dropdown — anchored to this full-bleed bar so it can
                    span edge-to-edge, rather than the narrow per-item wrapper. */}
                {!isLoading && activeFullItem && (
                    <FullMegaDropdown item={activeFullItem} onClose={closeMega} />
                )}
            </Box>

            {/* ── Mobile overlay ───────────────────────────────────────────── */}
            {mobileOpen && (
                <Box
                    position="fixed"
                    inset={0}
                    bg="bg.overlay"
                    zIndex="sticky"
                    display={{ base: "block", md: "none" }}
                    onClick={onMobileMenuClose}
                />
            )}

            {/* ── Mobile drawer ────────────────────────────────────────────── */}
            <Box
                position="fixed"
                top={0}
                left={0}
                h="100dvh"
                w="300px"
                maxW="85vw"
                bg="bg.card"
                zIndex="sticky"
                display={{ base: "flex", md: "none" }}
                flexDirection="column"
                overflowY="auto"
                transform={mobileOpen ? "translateX(0)" : "translateX(-100%)"}
                transition="transform 0.28s cubic-bezier(0.4,0,0.2,1)"
            >
                {/* Drawer header */}
                <Flex
                    alignItems="center"
                    justifyContent="space-between"
                    px={5}
                    py={4}
                    flexShrink={0}
                    bg="bg.darkBrand"
                >
                    <Flex alignItems="center" gap="2.5">
                        {logo && (
                            <Box position="relative" w="32px" h="32px" flexShrink={0} borderRadius="md" overflow="hidden" bg="whiteAlpha.200">
                                <Image src={logo} alt="" fill style={{ objectFit: "contain" }} />
                            </Box>
                        )}
                        <Text
                            fontFamily="display"
                            fontSize="fluid-lg"
                            fontWeight="bold"
                            color="text.inverse"
                            letterSpacing="wider"
                        >
                            Explore
                        </Text>
                    </Flex>
                    <Box
                        as="button"
                        p={2}
                        borderRadius="lg"
                        color="text.inverse"
                        opacity={0.85}
                        cursor="pointer"
                        transition="all 0.15s"
                        _hover={{ bg: "whiteAlpha.200", opacity: 1 }}
                        aria-label="Close navigation"
                        onClick={onMobileMenuClose}
                    >
                        <LuX size={18} />
                    </Box>
                </Flex>

                {/* Drill-down content */}
                <Box flex={1} overflowY="auto" py={2}>
                    {isLoading ? (
                        <Flex direction="column" gap={2} px={4} py={3}>
                            {[1, 2, 3, 4, 5].map((i) => (
                                <Skeleton key={i} h="40px" borderRadius="lg" />
                            ))}
                        </Flex>
                    ) : (
                        <MobileNav items={navItems} onClose={onMobileMenuClose ?? (() => {})} />
                    )}
                </Box>
            </Box>
        </>
    )
}

export default NavMegaMenu
