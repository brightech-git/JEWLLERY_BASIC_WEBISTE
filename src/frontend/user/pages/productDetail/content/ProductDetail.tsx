"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import Image from "next/image"
import { useRouter, useSearchParams } from "next/navigation"
import {
    Box,
    Button,
    HStack,
    VStack,
    Text,
    Badge,
    IconButton,
    Tabs,
    SimpleGrid,
    Grid,
    GridItem,
    Container,
    Skeleton,
} from "@chakra-ui/react"
import {
    Heart, Share2, Star, Truck, MapPin, Video,
    ShieldCheck, RefreshCw, Repeat2, CalendarCheck,
    ChevronRight, ChevronLeft, X, ZoomIn, ZoomOut,
    Coins, Info, ExternalLink, Maximize2, PackageSearch,
} from "lucide-react"

import { useGetProductDetail } from "../hook/useProductDetail"
import { resolveImage } from "@/frontend/user/utils/image/ResolveImage"
import { useLogRecentlyViewed } from "@/frontend/user/pages/recentlyViewed/hook/useRecentlyViewed"
import { useHandleWishlist, useIsInWishlist } from "@/frontend/user/pages/wishlist/hook/useHandleWishlist"

// ─── Types ──────────────────────────────────────────────
interface GalleryMedia {
    src: string
    alt: string
    type: "image" | "video"
}

// ─── Helpers ──────────────────────────────────────────────
function formatINR(amount: number): string {
    if (isNaN(amount)) return "₹0"
    return `₹${Math.round(amount).toLocaleString("en-IN")}`
}

// ─── Media (image/video) renderer — used by gallery + zoom modal ──
const Media = ({
    item, fill = true, sizes, priority = false, objectFit = "cover", padding,
}: {
    item: GalleryMedia
    fill?: boolean
    sizes?: string
    priority?: boolean
    objectFit?: "cover" | "contain"
    padding?: string
}) => {
    if (item.type === "video") {
        return (
            <video
                src={item.src}
                controls
                playsInline
                style={{
                    width: "100%", height: "100%",
                    objectFit, position: fill ? "absolute" : "static", inset: 0,
                    padding,
                }}
            />
        )
    }
    return (
        <Image
            src={item.src} alt={item.alt} fill={fill}
            loading={priority ? undefined : "lazy"}
            priority={priority}
            style={{ objectFit, padding }}
            sizes={sizes}
        />
    )
}

// ─── Zoom Modal ─────────────────────────────────────────
const ZoomModal = ({
    images,
    initialIndex,
    onClose,
}: {
    images: GalleryMedia[]
    initialIndex: number
    onClose: () => void
}) => {
    const [active, setActive] = useState(initialIndex)
    const [scale, setScale] = useState(1)
    const [pan, setPan] = useState({ x: 0, y: 0 })
    const [isAnimating, setIsAnimating] = useState(false)

    const isVideo = images[active]?.type === "video"

    const scaleRef = useRef(1)
    const panRef = useRef({ x: 0, y: 0 })
    const dragStartRef = useRef({ mx: 0, my: 0, px: 0, py: 0 })
    const lastTouchDistRef = useRef<number | null>(null)
    const isDraggingRef = useRef(false)
    const containerRef = useRef<HTMLDivElement>(null)

    const clampPan = (x: number, y: number, s: number) => {
        const el = containerRef.current
        if (!el) return { x, y }
        const maxX = (el.clientWidth * (s - 1)) / 2
        const maxY = (el.clientHeight * (s - 1)) / 2
        return { x: Math.max(-maxX, Math.min(maxX, x)), y: Math.max(-maxY, Math.min(maxY, y)) }
    }

    const applyScale = (ns: number, resetPan = false) => {
        const clamped = Math.max(1, Math.min(5, ns))
        scaleRef.current = clamped
        setScale(clamped)
        setIsAnimating(true)
        if (resetPan || clamped <= 1) {
            panRef.current = { x: 0, y: 0 }
            setPan({ x: 0, y: 0 })
        } else {
            const cp = clampPan(panRef.current.x, panRef.current.y, clamped)
            panRef.current = cp
            setPan(cp)
        }
    }

    const applyPan = (x: number, y: number) => {
        const cp = clampPan(x, y, scaleRef.current)
        panRef.current = cp
        setPan(cp)
    }

    useEffect(() => {
        const prev = document.body.style.overflow
        document.body.style.overflow = "hidden"
        return () => { document.body.style.overflow = prev }
    }, [])

    useEffect(() => {
        scaleRef.current = 1
        panRef.current = { x: 0, y: 0 }
        setScale(1)
        setPan({ x: 0, y: 0 })
        setIsAnimating(false)
    }, [active])

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose()
            if (e.key === "ArrowLeft") setActive(i => (i === 0 ? images.length - 1 : i - 1))
            if (e.key === "ArrowRight") setActive(i => (i === images.length - 1 ? 0 : i + 1))
            if (!isVideo) {
                if (e.key === "+" || e.key === "=") applyScale(scaleRef.current + 0.5)
                if (e.key === "-") applyScale(scaleRef.current - 0.5)
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [images.length, onClose, isVideo])

    useEffect(() => {
        const el = containerRef.current
        if (!el || isVideo) return

        const onWheel = (e: WheelEvent) => {
            e.preventDefault()
            const rect = el.getBoundingClientRect()
            const ox = e.clientX - rect.left - rect.width / 2
            const oy = e.clientY - rect.top - rect.height / 2
            const delta = e.deltaY < 0 ? 0.25 : -0.25
            const oldScale = scaleRef.current
            const newScale = Math.max(1, Math.min(5, oldScale + delta))
            if (newScale === oldScale) return
            const ratio = newScale / oldScale
            const nx = panRef.current.x * ratio + ox * (1 - ratio)
            const ny = panRef.current.y * ratio + oy * (1 - ratio)
            scaleRef.current = newScale
            setScale(newScale)
            setIsAnimating(false)
            const cp = clampPan(nx, ny, newScale)
            panRef.current = cp
            setPan(cp)
        }

        const onTouchMove = (e: TouchEvent) => {
            e.preventDefault()
            if (e.touches.length === 2 && lastTouchDistRef.current !== null) {
                const t0 = e.touches[0], t1 = e.touches[1]
                const dx = t0.clientX - t1.clientX
                const dy = t0.clientY - t1.clientY
                const newDist = Math.sqrt(dx * dx + dy * dy)
                const oldScale = scaleRef.current
                const newScale = Math.max(1, Math.min(5, oldScale * (newDist / lastTouchDistRef.current)))
                const rect = el.getBoundingClientRect()
                const midX = (t0.clientX + t1.clientX) / 2 - rect.left - rect.width / 2
                const midY = (t0.clientY + t1.clientY) / 2 - rect.top - rect.height / 2
                const sr = newScale / oldScale
                const nx = panRef.current.x * sr + midX * (1 - sr)
                const ny = panRef.current.y * sr + midY * (1 - sr)
                scaleRef.current = newScale
                setScale(newScale)
                setIsAnimating(false)
                lastTouchDistRef.current = newDist
                if (newScale <= 1) { panRef.current = { x: 0, y: 0 }; setPan({ x: 0, y: 0 }) }
                else { const cp = clampPan(nx, ny, newScale); panRef.current = cp; setPan(cp) }
            } else if (e.touches.length === 1 && scaleRef.current > 1) {
                isDraggingRef.current = true
                const t = e.touches[0]
                applyPan(dragStartRef.current.px + t.clientX - dragStartRef.current.mx,
                    dragStartRef.current.py + t.clientY - dragStartRef.current.my)
            }
        }

        el.addEventListener("wheel", onWheel, { passive: false })
        el.addEventListener("touchmove", onTouchMove, { passive: false })
        return () => { el.removeEventListener("wheel", onWheel); el.removeEventListener("touchmove", onTouchMove) }
    }, [isVideo])

    const handleTouchStart = (e: React.TouchEvent) => {
        if (isVideo) return
        if (e.touches.length === 2) {
            const dx = e.touches[0].clientX - e.touches[1].clientX
            const dy = e.touches[0].clientY - e.touches[1].clientY
            lastTouchDistRef.current = Math.sqrt(dx * dx + dy * dy)
            isDraggingRef.current = false
        } else {
            dragStartRef.current = { mx: e.touches[0].clientX, my: e.touches[0].clientY, px: panRef.current.x, py: panRef.current.y }
            isDraggingRef.current = false
        }
    }

    const handleTouchEnd = (e: React.TouchEvent) => {
        if (isVideo) return
        if (e.touches.length < 2) lastTouchDistRef.current = null
        if (e.touches.length === 0 && !isDraggingRef.current) {
            if (scaleRef.current <= 1) applyScale(2.5)
            else applyScale(1, true)
        }
        isDraggingRef.current = false
    }

    const handleMouseDown = (e: React.MouseEvent) => {
        if (isVideo) return
        e.preventDefault()
        isDraggingRef.current = false
        dragStartRef.current = { mx: e.clientX, my: e.clientY, px: panRef.current.x, py: panRef.current.y }
    }

    const handleMouseMove = (e: React.MouseEvent) => {
        if (isVideo || !e.buttons || scaleRef.current <= 1) return
        const dx = e.clientX - dragStartRef.current.mx
        const dy = e.clientY - dragStartRef.current.my
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) { isDraggingRef.current = true; setIsAnimating(false) }
        applyPan(dragStartRef.current.px + dx, dragStartRef.current.py + dy)
    }

    const handleMouseUp = () => { setTimeout(() => { isDraggingRef.current = false }, 0) }

    const handleClick = () => {
        if (isVideo || isDraggingRef.current) return
        if (scaleRef.current > 1) applyScale(1, true)
        else applyScale(2.5)
    }

    const hint = isVideo ? "" : (scale > 1 ? "Drag to pan · Click to reset" : "Scroll / Pinch to zoom · Click to zoom in")

    return (
        <Box position="fixed" inset={0} zIndex="banner" bg="rgba(0,0,0,0.97)" display="flex" flexDir="column" overflow="hidden">
            <HStack
                position="absolute" top={0} left={0} right={0} zIndex={2}
                justify="space-between" px={3} py={2.5}
                bg="linear-gradient(to bottom, rgba(0,0,0,0.8) 0%, transparent 100%)"
            >
                <HStack gap={2}>
                    {hint && (
                        <Box bg="rgba(0,0,0,0.55)" borderRadius="lg" px={3} py={1.5} backdropFilter="blur(6px)">
                            <Text fontSize="xs" color="text.inverse" fontFamily="body">{hint}</Text>
                        </Box>
                    )}
                    {scale > 1 && !isVideo && (
                        <Box bg="rgba(0,0,0,0.55)" borderRadius="md" px={2.5} py={1} backdropFilter="blur(6px)">
                            <Text fontSize="xs" fontWeight="700" color="text.inverse" fontFamily="ui">
                                {Math.round(scale * 100)}%
                            </Text>
                        </Box>
                    )}
                </HStack>
                <HStack gap={1}>
                    {!isVideo && (
                        <>
                            <IconButton aria-label="Zoom out" size="sm" variant="ghost" color="text.inverse"
                                opacity={scale <= 1 ? 0.35 : 1} onClick={() => applyScale(scaleRef.current - 0.5)}>
                                <ZoomOut size={16} />
                            </IconButton>
                            <IconButton aria-label="Zoom in" size="sm" variant="ghost" color="text.inverse"
                                opacity={scale >= 5 ? 0.35 : 1} onClick={() => applyScale(scaleRef.current + 0.5)}>
                                <ZoomIn size={16} />
                            </IconButton>
                        </>
                    )}
                    <IconButton aria-label="Close" size="sm" variant="ghost" color="text.inverse" onClick={onClose}>
                        <X size={18} />
                    </IconButton>
                </HStack>
            </HStack>

            <Box
                ref={containerRef} flex={1}
                display="flex" alignItems="center" justifyContent="center" overflow="hidden"
                onMouseDown={handleMouseDown} onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp} onMouseLeave={handleMouseUp}
                onClick={handleClick}
                onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}
                style={{ cursor: isVideo ? "default" : (scale > 1 ? (isDraggingRef.current ? "grabbing" : "grab") : "zoom-in"), touchAction: isVideo ? "auto" : "none" }}
            >
                <Box
                    position="relative"
                    w={{ base: "100vw", md: "72vw", lg: "55vw" }}
                    maxW={{ base: "100vw", md: "700px" }}
                    aspectRatio="1/1"
                    style={{
                        transform: isVideo ? undefined : `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
                        transformOrigin: "center center",
                        transition: isAnimating && !isDraggingRef.current ? "transform 0.22s cubic-bezier(0.25,0.46,0.45,0.94)" : "none",
                        willChange: "transform",
                        userSelect: "none",
                        WebkitUserSelect: "none",
                    }}
                >
                    <Media
                        item={images[active]}
                        objectFit="contain"
                        sizes="(max-width: 480px) 100vw, (max-width: 768px) 80vw, 55vw"
                    />
                </Box>
            </Box>

            {images.length > 1 && (isVideo || scale <= 1) && (
                <>
                    <IconButton aria-label="Previous" position="absolute" left={3} top="50%" transform="translateY(-50%)"
                        borderRadius="full" size={{ base: "sm", md: "md" }}
                        bg="rgba(0,0,0,0.5)" color="text.inverse" variant="ghost" zIndex={2}
                        _hover={{ bg: "rgba(0,0,0,0.75)" }}
                        onClick={e => { e.stopPropagation(); setActive(i => (i === 0 ? images.length - 1 : i - 1)) }}>
                        <ChevronLeft size={20} />
                    </IconButton>
                    <IconButton aria-label="Next" position="absolute" right={3} top="50%" transform="translateY(-50%)"
                        borderRadius="full" size={{ base: "sm", md: "md" }}
                        bg="rgba(0,0,0,0.5)" color="text.inverse" variant="ghost" zIndex={2}
                        _hover={{ bg: "rgba(0,0,0,0.75)" }}
                        onClick={e => { e.stopPropagation(); setActive(i => (i === images.length - 1 ? 0 : i + 1)) }}>
                        <ChevronRight size={20} />
                    </IconButton>
                </>
            )}

            <Text position="absolute" bottom={20} right={4} color="whiteAlpha.600"
                fontSize="xs" fontFamily="body" zIndex={2}
                bg="rgba(0,0,0,0.4)" px={2} py={0.5} borderRadius="full">
                {active + 1} / {images.length}
            </Text>

            <Box
                position="absolute" bottom={0} left={0} right={0} zIndex={2}
                bg="linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 100%)"
                py={3} pt={6}
            >
                <HStack gap={2} justify="center" overflowX="auto" px={4}
                    css={{ scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}>
                    {images.map((img, i) => (
                        <Box key={i}
                            w={{ base: "40px", md: "52px" }} h={{ base: "40px", md: "52px" }}
                            borderRadius="md" overflow="hidden" flexShrink={0}
                            border="2px solid"
                            borderColor={active === i ? "white" : "rgba(255,255,255,0.2)"}
                            cursor="pointer" opacity={active === i ? 1 : 0.6}
                            transition="border-color 0.15s, opacity 0.15s, transform 0.15s"
                            _hover={{ transform: "scale(1.1)", opacity: 1 }}
                            onClick={e => { e.stopPropagation(); setActive(i) }}
                            position="relative"
                            bg="rgba(255,255,255,0.06)"
                            display="flex" alignItems="center" justifyContent="center"
                        >
                            {img.type === "video" ? (
                                <Video size={16} color="white" />
                            ) : (
                                <Image src={img.src} alt={img.alt} fill loading="lazy"
                                    style={{ objectFit: "cover" }} sizes="52px" />
                            )}
                        </Box>
                    ))}
                </HStack>
            </Box>
        </Box>
    )
}

// ─── Image Gallery ───────────────────────────────────────
const ImageGallery = ({
    images, tagNo, discount, name,
}: { images: GalleryMedia[]; tagNo?: string; discount?: number; name?: string }) => {
    const [active, setActive] = useState(0)
    const [zoomed, setZoomed] = useState(false)

    const { toggleWishlist, isPending: isWishlistPending } = useHandleWishlist()
    const wished = useIsInWishlist(tagNo)
    const wishlistSnapshot = { name: name ?? "", image: images[0]?.src ?? "", discount }

    const prev = () => setActive(i => (i === 0 ? images.length - 1 : i - 1))
    const next = () => setActive(i => (i === images.length - 1 ? 0 : i + 1))

    const onShare = async () => {
        if (typeof window === "undefined") return
        const url = window.location.href
        if (navigator.share) {
            try { await navigator.share({ title: "JAIGURU JEWELLERS", url }) } catch { /* dismissed */ }
        } else if (navigator.clipboard) {
            await navigator.clipboard.writeText(url)
        }
    }

    if (images.length === 0) {
        return (
            <Box aspectRatio="1/1" borderRadius="xl" bg="bg.subtle"
                display="flex" alignItems="center" justifyContent="center" flexDir="column" gap={2}>
                <PackageSearch size={32} color="var(--chakra-colors-text-muted)" />
                <Text fontSize="sm" color="text.muted" fontFamily="body">No media available</Text>
            </Box>
        )
    }

    return (
        <>
            {/* ── DESKTOP: thumbs left + main right ── */}
            <Box display={{ base: "none", md: "block" }}>
                <HStack align="flex-start" gap={3} position="sticky" top="0">
                    <VStack gap={2} flexShrink={0}>
                        {images.map((img, i) => (
                            <Box key={i}
                                w={{ md: "56px", lg: "70px" }} h={{ md: "56px", lg: "70px" }}
                                borderRadius="lg" overflow="hidden"
                                border="2px solid"
                                borderColor={active === i ? "brand.primary" : "border.default"}
                                cursor="pointer" onClick={() => setActive(i)}
                                bg="bg.subtle" position="relative"
                                transition="border-color 0.15s, transform 0.15s"
                                _hover={{ borderColor: "brand.soft", transform: "scale(1.05)" }}
                                flexShrink={0}
                                display="flex" alignItems="center" justifyContent="center"
                            >
                                {img.type === "video" ? (
                                    <Video size={20} color="var(--chakra-colors-text-muted)" />
                                ) : (
                                    <Image
                                        src={img.src}
                                        alt={img.alt}
                                        fill
                                        loading="lazy"
                                        style={{ objectFit: "cover" }}
                                        sizes="(max-width: 1024px) 56px, 70px"
                                    />
                                )}
                            </Box>
                        ))}
                    </VStack>

                    <Box flex={1} aspectRatio="1/1" borderRadius="xl" overflow="hidden"
                        bg="bg.subtle" position="relative"
                        cursor={images[active].type === "video" ? "default" : "zoom-in"}
                        onClick={() => { if (images[active].type !== "video") setZoomed(true) }}
                        _hover={{ "& .zoom-hint": { opacity: 1 } }}
                    >
                        <Media
                            item={images[active]}
                            objectFit={images[active].type === "video" ? "contain" : "cover"}
                            sizes="(max-width: 1024px) calc(50vw - 64px), calc(44vw - 80px)"
                            priority
                        />
                        {discount != null && discount > 0 && (
                            <Badge position="absolute" top={3} left={3}
                                bg="yellow.400" color="text.primary"
                                fontSize="xs" fontWeight="700" borderRadius="md" px={2} py={0.5} fontFamily="ui">
                                {discount}% OFF
                            </Badge>
                        )}
                        <HStack position="absolute" top={3} right={3} gap={2}>
                            <IconButton aria-label="Wishlist" size="sm" borderRadius="full"
                                bg="bg.card" boxShadow="sm"
                                color={wished ? "state.error" : "text.muted"}
                                onClick={e => { e.stopPropagation(); toggleWishlist(tagNo, wishlistSnapshot) }}
                                disabled={isWishlistPending}
                                variant="ghost">
                                <Heart size={14} fill={wished ? "currentColor" : "none"} />
                            </IconButton>
                            <IconButton aria-label="Share" size="sm" borderRadius="full"
                                bg="bg.card" boxShadow="sm" color="text.muted" variant="ghost"
                                onClick={e => { e.stopPropagation(); onShare() }}>
                                <Share2 size={14} />
                            </IconButton>
                        </HStack>
                        <Box position="absolute" bottom={3} right={3} bg="blackAlpha.600" borderRadius="full" px={2} py={0.5}>
                            <Text fontSize="xs" color="text.inverse" fontFamily="body">{active + 1}/{images.length}</Text>
                        </Box>
                        {images[active].type !== "video" && (
                            <Box className="zoom-hint" position="absolute" bottom={3} left={3}
                                bg="blackAlpha.600" borderRadius="md" px={2.5} py={1.5}
                                opacity={0.7} transition="opacity 0.2s">
                                <HStack gap={1.5}>
                                    <Maximize2 size={12} color="var(--chakra-colors-text-inverse)" />
                                    <Text fontSize="xs" color="text.inverse" fontFamily="body">Click to zoom</Text>
                                </HStack>
                            </Box>
                        )}
                    </Box>
                </HStack>
            </Box>

            {/* ── MOBILE: swipe carousel ── */}
            <Box display={{ base: "block", md: "none" }}>
                <Box position="relative" minW={0}>
                    <Box w="100%" aspectRatio="1/1" bg="bg.subtle"
                        position="relative" overflow="hidden"
                        cursor={images[active].type === "video" ? "default" : "zoom-in"}
                        onClick={() => { if (images[active].type !== "video") setZoomed(true) }}
                        onTouchStart={e => {
                            (e.currentTarget as HTMLDivElement).dataset.tx = String(e.touches[0].clientX)
                        }}
                        onTouchEnd={e => {
                            const startX = Number((e.currentTarget as HTMLDivElement).dataset.tx ?? 0)
                            const dx = e.changedTouches[0].clientX - startX
                            if (Math.abs(dx) > 50) { e.preventDefault(); if (dx < 0) next(); else prev() }
                        }}
                    >
                        <Media
                            item={images[active]}
                            objectFit="contain"
                            padding="16px"
                            sizes="(max-width: 480px) 100vw, (max-width: 768px) 100vw, 1px"
                        />
                        {discount != null && discount > 0 && (
                            <Badge position="absolute" top={3} left={3}
                                bg="yellow.400" color="text.primary"
                                fontSize="xs" fontWeight="700" borderRadius="md" px={2} py={0.5} fontFamily="ui">
                                {discount}% OFF
                            </Badge>
                        )}
                        <HStack position="absolute" top={3} right={3} gap={1.5}>
                            <IconButton aria-label="Wishlist" size="sm" borderRadius="full"
                                bg="bg.card" boxShadow="sm"
                                color={wished ? "state.error" : "text.muted"}
                                onClick={e => { e.stopPropagation(); toggleWishlist(tagNo, wishlistSnapshot) }}
                                disabled={isWishlistPending}
                                variant="ghost">
                                <Heart size={14} fill={wished ? "currentColor" : "none"} />
                            </IconButton>
                            <IconButton aria-label="Share" size="sm" borderRadius="full"
                                bg="bg.card" boxShadow="sm" color="text.muted" variant="ghost"
                                onClick={e => { e.stopPropagation(); onShare() }}>
                                <Share2 size={14} />
                            </IconButton>
                        </HStack>
                    </Box>

                    <HStack justify="space-between" px={4} mt={2} mb={1}>
                        <HStack gap={1.5}>
                            {images.map((_, i) => (
                                <Box key={i} h="5px" w={active === i ? "14px" : "5px"}
                                    borderRadius="full"
                                    bg={active === i ? "brand.primary" : "border.emphasis"}
                                    transition="all 0.2s" cursor="pointer" onClick={() => setActive(i)} />
                            ))}
                        </HStack>
                    </HStack>

                    <HStack gap={2} px={2} pb={2} overflowX="auto" w="full"
                        css={{ scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}>
                        {images.map((img, i) => (
                            <Box key={i}
                                w={{ base: "36px", sm: "48px" }} h={{ base: "36px", sm: "48px" }}
                                borderRadius="md" overflow="hidden" flexShrink={0}
                                border="2px solid"
                                borderColor={active === i ? "brand.primary" : "transparent"}
                                cursor="pointer" onClick={() => setActive(i)}
                                bg="bg.subtle" position="relative"
                                transition="border-color 0.15s"
                                display="flex" alignItems="center" justifyContent="center"
                            >
                                {img.type === "video" ? (
                                    <Video size={14} color="var(--chakra-colors-text-muted)" />
                                ) : (
                                    <Image src={img.src} alt={img.alt} fill loading="lazy"
                                        style={{ objectFit: "cover" }}
                                        sizes="(max-width: 480px) 36px, 48px" />
                                )}
                            </Box>
                        ))}
                    </HStack>
                </Box>
            </Box>

            {zoomed && <ZoomModal images={images} initialIndex={active} onClose={() => setZoomed(false)} />}
        </>
    )
}

// ─── Offer Banner ────────────────────────────────────────
const OfferBanner = () => (
    <Box borderRadius="xl" overflow="hidden"
        bg="linear-gradient(135deg, #3d1c4c 0%, #2d1240 60%, #1a0a28 100%)"
        position="relative" my={3}>
        <HStack p={4} gap={4} justify="space-between">
            <VStack align="flex-start" gap={0.5} flex={1}>
                <Text fontSize={{ base: "xs", md: "sm" }} color="whiteAlpha.800" fontStyle="italic" fontFamily="body">
                    Sparkle With <Text as="span" fontWeight="700" color="yellow.300">Extra Savings</Text>
                </Text>
                <Box border="1.5px solid" borderColor="yellow.500" borderRadius="lg"
                    px={3} py={2} mt={1} bg="rgba(255,200,50,0.08)">
                    <Text fontSize="xs" color="whiteAlpha.700" fontFamily="body">Extra</Text>
                    <Text fontSize={{ base: "2xl", md: "2xl" }} fontWeight="800" color="yellow.300" lineHeight="tight" fontFamily="heading">
                        25% off
                    </Text>
                    <Text fontSize="xs" color="whiteAlpha.800" fontFamily="body">on Making Charges</Text>
                    <Text fontSize="xs" color="whiteAlpha.600" mt={0.5} fontFamily="body">on order value above 2L</Text>
                </Box>
            </VStack>
        </HStack>
        <Text fontSize="xs" color="whiteAlpha.500" px={4} pb={2} fontFamily="body">
            *T&amp;C Valid on all studded and preset designs. Apply coupon code at checkout.
        </Text>
    </Box>
)

// ─── Tags Row ─────────────────────────────────────────────
const TagsRow = ({ tags }: { tags: string[] }) => {
    if (!tags.length) return null
    return (
        <HStack gap={2} flexWrap="wrap" my={3}>
            {tags.map(tag => (
                <Box key={tag} bg="bg.subtle" border="0.5px solid" borderColor="border.default"
                    borderRadius="full" px={3} py={1}>
                    <Text fontSize="xs" color="text.secondary" fontFamily="body" textTransform="capitalize">{tag}</Text>
                </Box>
            ))}
        </HStack>
    )
}

// ─── Wishlist Bar (view-only site — no cart/checkout) ────
const AddToBagBar = ({ tagNo, name, image, discount }: { tagNo?: string; name?: string; image?: string; discount?: number }) => {
    const { toggleWishlist, isPending: isWishlistPending } = useHandleWishlist()
    const wished = useIsInWishlist(tagNo)

    return (
        <HStack gap={3} my={3}>
            <Button flex={1} size={{ base: "md", md: "lg" }} borderRadius="xl"
                bg={wished ? "state.error" : "linear-gradient(90deg, #7c3aed, #6d28d9)"}
                color="text.inverse" fontWeight="700"
                fontSize={{ base: "xs", md: "sm" }}
                letterSpacing="wider" fontFamily="ui"
                disabled={isWishlistPending}
                gap={2}
                _hover={{ opacity: 0.9 }}
                onClick={() => toggleWishlist(tagNo, { name: name ?? "", image: image ?? "", discount })}>
                <Heart size={16} fill={wished ? "currentColor" : "none"} />
                {wished ? "IN WISHLIST" : "ADD TO WISHLIST"}
            </Button>
        </HStack>
    )
}

// ─── Delivery Section ────────────────────────────────────
const DeliverySection = () => (
    <VStack align="stretch" gap={2} my={3}>
        <Text fontSize={{ base: "md", md: "xl" }} fontWeight="600" color="text.primary" fontFamily="display">
            Delivery, Stores &amp; Trial
        </Text>
        <HStack border="0.5px solid" borderColor="border.default" borderRadius="xl" px={4} py={3}
            justify="space-between" cursor="pointer" _hover={{ bg: "bg.subtle" }}>
            <HStack gap={2.5}>
                <MapPin size={15} color="var(--chakra-colors-brand-primary)" />
                <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="500" color="text.secondary" fontFamily="body">600069</Text>
            </HStack>
            <Text fontSize={{ base: "xs", md: "sm" }} color="brand.primary" fontWeight="600" cursor="pointer" fontFamily="body">
                Locate Me
            </Text>
        </HStack>
        <HStack border="0.5px solid" borderColor="border.default" borderRadius="xl" px={4} py={3} gap={3}>
            <Truck size={15} color="var(--chakra-colors-brand-primary)" />
            <Text fontSize={{ base: "xs", md: "sm" }} color="text.secondary" fontFamily="body">
                <Text as="span" fontWeight="600">Free Delivery</Text> by 22nd Jun
            </Text>
        </HStack>
    </VStack>
)

// ─── Video Call Section ──────────────────────────────────
const VideoCallSection = () => (
    <HStack border="0.5px solid" borderColor="border.default" borderRadius="xl"
        overflow="hidden" my={3} bg="bg.subtle">
        <Box w={{ base: "64px", md: "80px" }} h={{ base: "64px", md: "80px" }}
            flexShrink={0} display="flex" alignItems="center" justifyContent="center" bg="bg.brandSubtle">
            <Video size={26} color="var(--chakra-colors-brand-primary)" />
        </Box>
        <VStack align="flex-start" gap={0.5} flex={1} px={3} py={3}>
            <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="600" color="text.primary" fontFamily="heading">
                Live Video Call
            </Text>
            <Text fontSize="xs" color="text.secondary" lineHeight="normal" fontFamily="body">
                Join a live video call with our consultants to see your favourite designs up close!
            </Text>
            <Button mt={1.5} size="xs" variant="outline"
                borderColor="state.success" color="state.success"
                borderRadius="full" fontSize="xs" fontWeight="600" fontFamily="ui"
                _hover={{ bg: "bg.subtle" }}>
                Schedule a Video Call
            </Button>
        </VStack>
    </HStack>
)

// ─── Trust Badges ────────────────────────────────────────
const TrustBadges = () => {
    const badges = [
        { icon: <ShieldCheck size={20} color="var(--chakra-colors-brand-primary)" />, label: "100%\nCertified" },
        { icon: <RefreshCw size={20} color="var(--chakra-colors-brand-primary)" />, label: "15 Day\nMoney-Back" },
        { icon: <Repeat2 size={20} color="var(--chakra-colors-brand-primary)" />, label: "Lifetime\nExchange" },
        { icon: <CalendarCheck size={20} color="var(--chakra-colors-brand-primary)" />, label: "One Year\nWarranty" },
    ]
    return (
        <SimpleGrid columns={4} gap={{ base: 1.5, md: 2 }} my={3}>
            {badges.map(b => (
                <VStack key={b.label} gap={1.5} bg="bg.card" borderRadius="xl"
                    border="0.5px solid" borderColor="border.card"
                    py={{ base: 2, md: 3 }} px={1}>
                    {b.icon}
                    <Text fontSize="xs" color="text.secondary" textAlign="center"
                        whiteSpace="pre-line" lineHeight="snug" fontWeight="500" fontFamily="body">
                        {b.label}
                    </Text>
                </VStack>
            ))}
        </SimpleGrid>
    )
}

// ─── Points Banner ───────────────────────────────────────
const PointsBanner = ({ points }: { points: number }) => (
    <HStack bg="bg.brandSubtle" borderRadius="xl" px={4} py={3} justify="space-between" my={2}>
        <VStack align="flex-start" gap={0.5}>
            <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="600" color="text.brand" fontFamily="body">
                Earn {points.toLocaleString("en-IN")} xCLusive points with this order
            </Text>
            <Text fontSize="xs" color="text.secondaryBrand" fontFamily="body">1 xCLusive point = ₹1</Text>
        </VStack>
        <Box w={{ base: 8, md: 10 }} h={{ base: 8, md: 10 }} borderRadius="full"
            bg="linear-gradient(135deg, {colors.warning.500}, {colors.warning.600})"
            display="flex" alignItems="center" justifyContent="center"
            boxShadow="0 4px 12px rgba(245,158,11,0.35)">
            <Coins size={16} color="var(--chakra-colors-text-inverse)" />
        </Box>
    </HStack>
)

// ─── Product Details Tabs ────────────────────────────────
const ProductDetailsTabs = ({
    sku, description, tags, itemName, subItemName, weight,
    rate, discount, discountedPrice,
}: {
    sku: string
    description: string | null
    tags: string[]
    itemName: string
    subItemName: string
    weight?: number
    rate: number
    discount: number
    discountedPrice: number
}) => {
    const discountAmount = rate - discountedPrice

    return (
        <Box my={4}>
            <Text fontSize={{ base: "md", md: "lg" }} fontWeight="700" color="text.primary" mb={1} fontFamily="heading">
                Product Details
            </Text>
            <HStack gap={1} mb={3}>
                <Text fontSize="xs" color="brand.primary" fontWeight="500" fontFamily="body">SKU {sku}</Text>
                <ExternalLink size={11} color="var(--chakra-colors-brand-primary)" />
            </HStack>
            {description && (
                <Text fontSize={{ base: "xs", md: "sm" }} color="text.secondary" mb={3} fontFamily="body">
                    {description}
                </Text>
            )}

            <Tabs.Root defaultValue="details" variant="line">
                <Tabs.List>
                    <Tabs.Trigger value="details"
                        fontSize={{ base: "xs", md: "xs" }} fontWeight="600" fontFamily="ui"
                        _selected={{ color: "brand.primary", borderColor: "brand.primary" }}>
                        PRODUCT DETAILS
                    </Tabs.Trigger>
                    <Tabs.Trigger value="price"
                        fontSize={{ base: "xs", md: "xs" }} fontWeight="600" fontFamily="ui"
                        _selected={{ color: "brand.primary", borderColor: "brand.primary" }}>
                        PRICE BREAKUP
                    </Tabs.Trigger>
                </Tabs.List>

                <Tabs.Content value="details">
                    <SimpleGrid columns={2} gap={3} mt={2}>
                        <Box bg="bg.subtle" borderRadius="xl" p={3} border="0.5px solid" borderColor="border.card">
                            <HStack gap={1.5} mb={2}>
                                <Info size={13} color="var(--chakra-colors-brand-primary)" />
                                <Text fontSize="xs" fontWeight="600" color="text.brand" fontFamily="heading">CATEGORY</Text>
                            </HStack>
                            <VStack align="flex-start" gap={0.5}>
                                <Text fontSize="xs" color="text.secondary" fontFamily="body">{itemName}</Text>
                                <Text fontSize="xs" color="text.secondary" fontFamily="body">{subItemName}</Text>
                            </VStack>
                        </Box>

                        <Box bg="bg.subtle" borderRadius="xl" p={3} border="0.5px solid" borderColor="border.card">
                            <HStack gap={1.5} mb={2}>
                                <Info size={13} color="var(--chakra-colors-brand-primary)" />
                                <Text fontSize="xs" fontWeight="600" color="text.brand" fontFamily="heading">WEIGHT</Text>
                            </HStack>
                            <Text fontSize="xs" color="text.secondary" fontFamily="body">
                                {weight != null ? `${weight} g` : "—"}
                            </Text>
                        </Box>
                    </SimpleGrid>

                    <TagsRow tags={tags} />
                </Tabs.Content>

                <Tabs.Content value="price">
                    <VStack align="stretch" gap={0} mt={3}
                        border="0.5px solid" borderColor="border.card" borderRadius="xl" overflow="hidden">
                        <HStack justify="space-between" px={4} py={3} bg="bg.card"
                            borderBottom="0.5px solid" borderColor="border.card">
                            <Text fontSize={{ base: "xs", md: "sm" }} color="text.secondary" fontFamily="body">MRP</Text>
                            <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="500" color="text.primary" fontFamily="body">
                                {formatINR(rate)}
                            </Text>
                        </HStack>
                        {discount > 0 && (
                            <HStack justify="space-between" px={4} py={3} bg="bg.subtle"
                                borderBottom="0.5px solid" borderColor="border.card">
                                <Text fontSize={{ base: "xs", md: "sm" }} color="text.secondary" fontFamily="body">
                                    Discount ({discount}%)
                                </Text>
                                <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="500" color="state.success" fontFamily="body">
                                    − {formatINR(discountAmount)}
                                </Text>
                            </HStack>
                        )}
                        <HStack justify="space-between" px={4} py={3} bg="bg.brandSubtle">
                            <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="700" color="text.brand" fontFamily="body">
                                Total (Incl. of taxes)
                            </Text>
                            <Text fontSize={{ base: "sm", md: "md" }} fontWeight="700" color="text.brand" fontFamily="heading">
                                {formatINR(discountedPrice)}
                            </Text>
                        </HStack>
                    </VStack>
                </Tabs.Content>
            </Tabs.Root>
        </Box>
    )
}

// ─── Loading Skeleton ─────────────────────────────────────
const DetailSkeleton = () => (
    <Box minH="100vh" bg="bg.page">
        <Container maxW="container.xl" px={{ base: 4, md: 6 }} py={{ base: 4, md: 6 }}>
            <Grid templateColumns={{ base: "1fr", md: "6fr 3fr", lg: "1fr 1fr" }} gap={{ base: 4, md: 8 }}>
                <GridItem>
                    <Skeleton aspectRatio="1/1" borderRadius="xl" />
                </GridItem>
                <GridItem>
                    <VStack align="stretch" gap={3}>
                        <Skeleton h="28px" w="60%" />
                        <Skeleton h="20px" w="80%" />
                        <Skeleton h="48px" w="100%" borderRadius="xl" />
                        <Skeleton h="120px" w="100%" borderRadius="xl" />
                    </VStack>
                </GridItem>
            </Grid>
        </Container>
    </Box>
)

// ─── Not Found / Error ─────────────────────────────────────
const DetailError = ({ message }: { message: string }) => {
    const router = useRouter()
    return (
        <Box minH="60vh" display="flex" alignItems="center" justifyContent="center">
            <VStack gap={3}>
                <PackageSearch size={40} color="var(--chakra-colors-text-muted)" />
                <Text fontSize="md" fontWeight="600" color="text.primary" fontFamily="heading">
                    {message}
                </Text>
                <Button size="sm" borderRadius="lg" bg="brand.primary" color="text.inverse"
                    onClick={() => router.push("/products")}>
                    Browse Products
                </Button>
            </VStack>
        </Box>
    )
}

// ─── MAIN PAGE ──────────────────────────────────────────
export const ProductDetailPage = () => {
    const searchParams = useSearchParams()
    const tagNo = searchParams.get("tagNo") ?? undefined

    const { data, isLoading, isError } = useGetProductDetail(tagNo)
    const product = data?.data

    useLogRecentlyViewed(tagNo)

    const images: GalleryMedia[] = useMemo(() => {
        if (!product) return []
        return [...(product.images ?? [])]
            .sort((a, b) => Number(a.displayOrder) - Number(b.displayOrder))
            .map(img => ({
                src: resolveImage(img.path) ?? "",
                alt: product.itemName,
                type: img.type,
            }))
            .filter(img => Boolean(img.src))
    }, [product])

    if (!tagNo) return <DetailError message="No product selected." />
    if (isLoading) return <DetailSkeleton />
    if (isError || !product) return <DetailError message="We couldn't find this product." />

    const rate = Number(product.rate)
    const discount = Number(product.discount)
    // finalAmount is the live-computed price (weight/rate/wastage/MC);
    // fall back to the legacy rate/discount math only if it's absent.
    const discountedPrice = product.finalAmount != null
        ? Number(product.finalAmount)
        : discount > 0 ? rate - (discount * rate) / 100 : rate
    const points = Math.round(discountedPrice / 33)

    return (
        <Box minH="100vh" bg="bg.page">
            <Container maxW="container.xl" px={{ base: 0, md: 6 }} py={{ base: 0, md: 6 }}>
                <Grid
                    templateColumns={{ base: "1fr", md: "6fr 3fr", lg: "1fr 1fr" }}
                    gap={{ base: 0, md: 8 }}
                >
                    {/* LEFT: Image gallery */}
                    <GridItem>
                        <ImageGallery images={images} tagNo={product.tagNo} discount={discount} name={product.itemName} />
                    </GridItem>

                    {/* RIGHT: Product info */}
                    <GridItem>
                        <Box px={{ base: 4, md: 0 }}>
                            <Box display={{ base: "none", md: "block" }}>
                                <HStack gap={2} mb={2}>
                                    <HStack bg="bg.subtle" border="0.5px solid" borderColor="border.card"
                                        borderRadius="full" px={3} py={1} gap={1.5}>
                                        <Star size={12} fill="var(--chakra-colors-yellow-400)" color="var(--chakra-colors-yellow-400)" />
                                        <Text fontSize="xs" fontWeight="500" color="text.secondary" fontFamily="body">
                                            SKU {product.sku}
                                        </Text>
                                    </HStack>
                                </HStack>
                            </Box>

                            <HStack align="baseline" gap={2} mt={1} flexWrap="wrap">
                                <Text
                                    fontSize={{ base: "lg", md: "2xl" }}
                                    fontWeight="600" color="text.primary" fontFamily="body">
                                    {formatINR(discountedPrice)}
                                </Text>
                                {discount > 0 && (
                                    <>
                                        <Text fontSize={{ base: "sm", md: "md" }} color="text.muted"
                                            textDecoration="line-through" fontFamily="body">
                                            {formatINR(rate)}
                                        </Text>
                                        <Badge bg="bg.subtle" color="state.success"
                                            fontSize="xs" fontWeight="600" borderRadius="md" px={2} py={0.5} fontFamily="ui">
                                            {discount}% OFF
                                        </Badge>
                                    </>
                                )}
                            </HStack>
                            <Text fontSize="xs" color="text.muted" mt={0.5} fontFamily="body">(MRP Inclusive of all taxes)</Text>

                            <Text
                                fontSize={{ base: "sm", md: "md", lg: "lg" }}
                                fontWeight="400" color="text.secondary" mt={2} lineHeight="snug" fontFamily="body">
                                {product.subItemName}
                            </Text>
                            <Text fontSize="xs" color="text.muted" mt={0.5} fontFamily="body" textTransform="uppercase" letterSpacing="0.06em">
                                {product.itemName}
                            </Text>

                            {product.shortDescription && (
                                <Text fontSize={{ base: "xs", md: "sm" }} fontWeight="600" color="state.success" mt={2} fontFamily="body">
                                    {product.shortDescription}
                                </Text>
                            )}

                            {/* <OfferBanner /> */}
                            <AddToBagBar tagNo={product.tagNo} name={product.itemName} image={images[0]?.src} discount={discount} />
                            <DeliverySection />
                            <VideoCallSection />
                            <TrustBadges />
                            <PointsBanner points={points} />

                            <Text fontSize="xs" color="text.muted" textAlign="center" mt={1} fontFamily="body">
                                Learn more on about our{" "}
                                <Text as="span" color="brand.primary" fontWeight="600" cursor="pointer">
                                    TERMS &amp; POLICIES
                                </Text>
                            </Text>

                            <ProductDetailsTabs
                                sku={product.sku}
                                description={product.description}
                                tags={product.tags ?? []}
                                itemName={product.itemName}
                                subItemName={product.subItemName}
                                weight={product.weight}
                                rate={rate}
                                discount={discount}
                                discountedPrice={discountedPrice}
                            />
                        </Box>
                    </GridItem>
                </Grid>
            </Container>
        </Box>
    )
}

export default ProductDetailPage
