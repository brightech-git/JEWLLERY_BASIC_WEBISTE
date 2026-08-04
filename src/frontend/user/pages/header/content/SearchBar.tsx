"use client"

import { Box, Flex, Text, Input, SimpleGrid } from "@chakra-ui/react"
import React, { useState, useRef, useEffect } from "react"
import { LuSearch, LuTrendingUp, LuX } from "react-icons/lu"
import Image from "next/image"

// ─── Types ────────────────────────────────────────────────────────────────────
export interface TrendingItem {
    label: string
    imageUrl?: string
}

export interface RecentItem {
    label: string
    imageUrl?: string
}

export interface SearchBarProps {
    placeholder?: string
    trendingSearches?: TrendingItem[]
    recentlyViewed?: RecentItem[]
    onSearch?: (value: string) => void
    onClear?: () => void
    isMobile?: boolean
}

export interface SearchPanelProps {
    trendingSearches: TrendingItem[]
    recentlyViewed: RecentItem[]
    handleSelect: (label: string) => void
    searchValue?: string
    onSearchChange?: (value: string) => void
    onSearch?: () => void
    placeholder?: string
}

// ─── Default Data ─────────────────────────────────────────────────────────────
const defaultTrending: TrendingItem[] = [
    { label: "Diamond Rings under 20K" },
    { label: "Top Styles for Men" },
    { label: "Easy-to-Wear Bracelets" },
    { label: "22 Karat Gold Hoops" },
    { label: "Modern Mangalsutras" },
    { label: "Cute Pendants for Kids" },
]

const defaultRecent: RecentItem[] = [
    { label: "Gold Ring" },
    { label: "Diamond Necklace" },
    { label: "Bangles" },
    { label: "Mangalsutra" },
    { label: "Earrings" },
]

const SearchPanel = ({
    trendingSearches,
    recentlyViewed,
    handleSelect,
    searchValue = "",
    onSearchChange,
    onSearch,
    placeholder = "Search"
}: SearchPanelProps) => {

    return (
        <Box>
            {/* Search Input inside modal for mobile */}
            {(onSearchChange || onSearch) && (
                <Box px={4} pt={4} mb={2}>
                    <Flex
                        border="1.5px solid"
                        borderColor="border.focus"
                        borderRadius="full"
                        overflow="hidden"
                        alignItems="center"
                        bg="bg.card"
                        transition="border-color 0.15s"
                    >
                        <Input
                            value={searchValue}
                            onChange={(e) => onSearchChange?.(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    onSearch?.()
                                    handleSelect(searchValue)
                                }
                                if (e.key === "Escape") {
                                    // Close modal logic would need to be passed down
                                }
                            }}
                            placeholder={placeholder}
                            border="none"
                            outline="none"
                            bg="transparent"
                            px={4}
                            py={3}
                            fontSize="fluid-md"
                            color="text.primary"
                            fontFamily="body"
                            flex="1"
                            _placeholder={{ color: "text.placeholder" }}
                            _focus={{ boxShadow: "none", border: "none" }}
                            autoFocus
                        />
                        {/* Search button */}
                        <Box
                            as="button"
                            bg="bg.brand"
                            px={4}
                            py={3}
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                            cursor="pointer"
                            _hover={{ bg: "bg.darkBrand" }}
                            transition="background 0.15s"
                            flexShrink={0}
                            onClick={() => {
                                onSearch?.()
                                handleSelect(searchValue)
                            }}
                        >
                            <LuSearch size={20} color="var(--chakra-colors-text-inverse)" />
                        </Box>
                    </Flex>
                </Box>
            )}

            <Box px={4} pt={2} pb={4}>
                <Text fontSize="fluid-sm" fontWeight="semibold" color="text.primary" mb={3} fontFamily="heading">
                    Trending Searches
                </Text>
                <SimpleGrid columns={2} gap={0}>
                    {trendingSearches.map((item) => (
                        <Flex
                            key={item.label}
                            as="button"
                            alignItems="center"
                            gap={3}
                            py="10px"
                            px={2}
                            borderBottom="1px solid"
                            borderColor="border.default"
                            cursor="pointer"
                            _hover={{ bg: "bg.brandSubtle" }}
                            transition="background 0.1s"
                            borderRadius="md"
                            onClick={() => handleSelect(item.label)}
                            textAlign="left"
                            w="full"
                        >
                            <Box color="brand.primary" flexShrink={0}>
                                <LuTrendingUp size={14} />
                            </Box>
                            <Text fontSize="fluid-xs" color="text.secondary" fontFamily="body" lineHeight="1.3">
                                {item.label}
                            </Text>
                            {item.imageUrl && (
                                <Box ml="auto" w="32px" h="32px" borderRadius="md" overflow="hidden" flexShrink={0}>
                                    <Image 
                                        src={item.imageUrl} 
                                        alt={item.label} 
                                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                        loading="lazy"
                                     />
                                </Box>
                            )}
                        </Flex>
                    ))}
                </SimpleGrid>
            </Box>

            {/* Recently Viewed */}
            {recentlyViewed.length > 0 && (
                <Box px={4} pt={2} pb={4}>
                    <Text fontSize="fluid-sm" fontWeight="semibold" color="text.primary" mb={3} fontFamily="heading">
                        Recently Viewed
                    </Text>
                    <Flex gap={3} overflowX="auto" pb={1}
                        css={{ "&::-webkit-scrollbar": { display: "none" }, scrollbarWidth: "none" }}>
                        {recentlyViewed.map((item) => (
                            <Box
                                key={item.label}
                                as="button"
                                flexShrink={0}
                                w="90px"
                                cursor="pointer"
                                onClick={() => handleSelect(item.label)}
                                _hover={{ opacity: 0.8 }}
                                transition="opacity 0.15s"
                            >
                                <Box
                                    w="90px"
                                    h="90px"
                                    bg="bg.subtle"
                                    borderRadius="12px"
                                    overflow="hidden"
                                    border="1px solid"
                                    borderColor="border.default"
                                    display="flex"
                                    alignItems="center"
                                    justifyContent="center"
                                >
                                    {item.imageUrl ? (
                                        <Image 
                                            src={item.imageUrl} 
                                            alt={item.label} 
                                            loading="lazy"
                                            style={{ width: "100%", height: "100%", objectFit: "cover" }} 
                                        />
                                    ) : (
                                        <Text fontSize="10px" color="text.muted" fontFamily="body" textAlign="center" p={1}>
                                            {item.label}
                                        </Text>
                                    )}
                                </Box>
                            </Box>
                        ))}
                    </Flex>
                </Box>
            )}
        </Box>
    )
}

// ─── Component ────────────────────────────────────────────────────────────────
export const SearchBar = ({
    placeholder = "Search",
    trendingSearches = defaultTrending,
    recentlyViewed = defaultRecent,
    isMobile,
    onSearch,
    onClear,
}: SearchBarProps) => {
    const [value, setValue] = useState("")
    const [open, setOpen] = useState(false)
    const containerRef = useRef<HTMLDivElement>(null)
    const mobileInputRef = useRef<HTMLInputElement>(null)

    // Close on outside click (only for desktop)
    useEffect(() => {
        if (isMobile) return // Don't add outside click handler for mobile

        const handler = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false)
            }
        }
        document.addEventListener("mousedown", handler)
        return () => document.removeEventListener("mousedown", handler)
    }, [isMobile])

    // Prevent body scroll when mobile modal is open
    useEffect(() => {
        if (open && isMobile) {
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = 'unset'
        }
        return () => {
            document.body.style.overflow = 'unset'
        }
    }, [open, isMobile])

    // Focus input when mobile modal opens
    useEffect(() => {
        if (open && isMobile && mobileInputRef.current) {
            setTimeout(() => {
                mobileInputRef.current?.focus()
            }, 100)
        }
    }, [open, isMobile])

    const handleSearch = () => {
        onSearch?.(value)
        setOpen(false)
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter") handleSearch()
        if (e.key === "Escape") setOpen(false)
    }

    const handleSelect = (label: string) => {
        setValue(label)
        onSearch?.(label)
        setOpen(false)
    }

    return (
        <Box position="relative" flex="1" minW={{ base: "full", sm: "250px", md: "400px" }} ref={containerRef}>
            {/* Input Row */}
            <Flex
                border="1.5px solid"
                borderColor={open && !isMobile ? "border.focus" : "border.default"}
                borderRadius={open && !isMobile ? "16px 16px 0 0" : "full"}
                overflow="hidden"
                alignItems="center"
                bg="bg.card"
                transition="border-color 0.15s, border-radius 0.15s"
                boxShadow={open && !isMobile ? "0 2px 12px rgba(109,40,217,0.08)" : "none"}
                onClick={() => {
                    if (isMobile) {
                        setOpen(true)
                    }
                }}
                cursor={isMobile ? "pointer" : "default"}
            >
                <Input
                    value={value}
                    onChange={(e) => {
                        setValue(e.target.value)
                        if (!isMobile) setOpen(true)
                    }}
                    onFocus={() => {
                        if (!isMobile) setOpen(true)
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    border="none"
                    outline="none"
                    bg="transparent"
                    px={4}
                    py={2}
                    fontSize="fluid-sm"
                    color="text.primary"
                    fontFamily="body"
                    flex="1"
                    _placeholder={{ color: "text.placeholder" }}
                    _focus={{ boxShadow: "none", border: "none" }}
                    readOnly={isMobile}
                    cursor={isMobile ? "pointer" : "text"}
                />
                {/* Clear button */}
                {value && !isMobile && (
                    <Box
                        as="button"
                        px={2}
                        color="text.muted"
                        cursor="pointer"
                        _hover={{ color: "text.primary" }}
                        onClick={() => { setValue(""); onClear?.() }}
                    >
                        <LuX size={16} />
                    </Box>
                )}
                {/* Search button */}
                <Box
                    as="button"
                    bg="bg.brand"
                    px={4}
                    h="38px"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    cursor="pointer"
                    _hover={{ bg: "bg.darkBrand" }}
                    transition="background 0.15s"
                    flexShrink={0}
                    onClick={handleSearch}
                    borderRadius={open && !isMobile ? "0 14px 0 0" : "0"}
                >
                    <LuSearch size={18} color="var(--chakra-colors-text-inverse)" />
                </Box>
            </Flex>

            {/* Desktop Dropdown */}
            {open && !isMobile && (
                <Box
                    position="absolute"
                    top="100%"
                    left={0}
                    right={0}
                    bg="bg.card"
                    border="1.5px solid"
                    borderColor="border.focus"
                    borderTop="none"
                    borderRadius="0 0 16px 16px"
                    zIndex={200}
                    boxShadow="0 8px 24px rgba(109,40,217,0.12)"
                    pb={4}
                    maxW="100%"
                    maxH="70vh"
                    overflowY="auto"
                    overflowX="hidden"
                >
                    <SearchPanel
                        trendingSearches={trendingSearches}
                        recentlyViewed={recentlyViewed}
                        handleSelect={handleSelect}
                    />
                </Box>
            )}

            {/* Mobile Modal */}
            {open && isMobile && (
                <>
                    {/* BACKDROP */}
                    <Box
                        position="fixed"
                        inset={0}
                        bg="blackAlpha.600"
                        zIndex="sticky"
                        onClick={() => setOpen(false)}
                    />

                    {/* MODAL SHEET */}
                    <Box
                        position="fixed"
                        top={0}
                        left={0}
                        right={0}
                        bottom={0}
                        bg="bg.card"
                        zIndex="sticky"
                        overflowY="auto"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            animation: "slideUp 0.3s ease",
                        }}
                    >
                        <SearchPanel
                            trendingSearches={trendingSearches}
                            recentlyViewed={recentlyViewed}
                            handleSelect={handleSelect}
                            searchValue={value}
                            onSearchChange={(newValue) => {
                                setValue(newValue)
                                if (newValue) {
                                    onSearch?.(newValue)
                                }
                            }}
                            onSearch={() => {
                                onSearch?.(value)
                                setOpen(false)
                            }}
                            placeholder={placeholder}
                        />

                        {/* Close button at top right */}
                        <Box
                            as="button"
                            position="sticky"
                            top={4}
                            right={4}
                            float="right"
                            bg="blackAlpha.700"
                            borderRadius="full"
                            p={2}
                            mr={4}
                            mt={4}
                            zIndex={1}
                            onClick={() => setOpen(false)}
                            _hover={{ bg: "blackAlpha.800" }}
                        >
                            <LuX size={20} color="var(--chakra-colors-text-inverse)" />
                        </Box>
                    </Box>
                </>
            )}
        </Box>
    )
}

export default SearchBar