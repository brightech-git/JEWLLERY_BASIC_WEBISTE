"use client"

import { Box, Flex, Text, useBreakpointValue } from "@chakra-ui/react"
import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { LuHeart } from "react-icons/lu"

import { SearchBar, SearchBarProps } from "./SearchBar"
import { PincodeModal, PincodeModalProps } from "./PincodeModal"
import { NavMegaMenu, NavMegaMenuProps } from "./NavMegaMenu"
import { QuickLinkConfig } from "./QuickLinkButton"
import Image from "next/image"

// ─── Types ────────────────────────────────────────────────────────────────────

export interface HeaderProps {
    logo?: string
    search?: SearchBarProps
    quickLinks?: QuickLinkConfig[]
    pincode?: PincodeModalProps
    wishlistCount?: number
    nav?: NavMegaMenuProps
    onWishlistClick?: () => void
}

// ─── Default Logo ─────────────────────────────────────────────────────────────

const DefaultLogo = () => (
    <Flex
        w="40px"
        h="40px"
        borderRadius="full"
        border="2px solid"
        borderColor="brand.primary"
        alignItems="center"
        justifyContent="center"
        position="relative"
    >
        <Box
            w="28px"
            h="28px"
            borderRadius="full"
            border="2px dotted"
            borderColor="brand.primary"
            opacity={0.7}
        />
        <Text
            position="absolute"
            fontSize="14px"
            fontWeight="bold"
            color="brand.primary"
            fontFamily="logo"
        >
            C
        </Text>
    </Flex>
)

// ─── Animated Hamburger ───────────────────────────────────────────────────────

const HamburgerButton = ({
    isOpen,
    onClick,
}: {
    isOpen: boolean
    onClick: () => void
}) => (
    <Flex
        as="button"
        display={{ base: "flex", md: "none" }}
        direction="column"
        justifyContent="center"
        alignItems="center"
        gap="5px"
        w="36px"
        h="36px"
        flexShrink={0}
        cursor="pointer"
        borderRadius="md"
        transition="background 0.2s"
        _hover={{ bg: "bg.brandSubtle" }}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        onClick={onClick}
    >
        {/* Bar 1 */}
        <Box
            as="span"
            display="block"
            w="20px"
            h="2px"
            bg="text.primary"
            borderRadius="full"
            transition="transform 0.3s ease"
            transform={isOpen ? "translateY(7px) rotate(45deg)" : "none"}
        />
        {/* Bar 2 */}
        <Box
            as="span"
            display="block"
            w="20px"
            h="2px"
            bg="text.primary"
            borderRadius="full"
            transition="opacity 0.2s ease, transform 0.3s ease"
            opacity={isOpen ? 0 : 1}
            transform={isOpen ? "scaleX(0)" : "scaleX(1)"}
        />
        {/* Bar 3 */}
        <Box
            as="span"
            display="block"
            w="20px"
            h="2px"
            bg="text.primary"
            borderRadius="full"
            transition="transform 0.3s ease"
            transform={isOpen ? "translateY(-7px) rotate(-45deg)" : "none"}
        />
    </Flex>
)

// ─── Badge Dot ────────────────────────────────────────────────────────────────

const BadgeDot = ({ count }: { count: number }) => {
    if (!count) return null
    return (
        <Box
            position="absolute"
            top="0px"
            right="0px"
            minW="15px"
            h="15px"
            bg="bg.brand"
            borderRadius="full"
            display="flex"
            alignItems="center"
            justifyContent="center"
          
        >
            <Text fontSize="9px" color="text.inverse" fontWeight="bold" lineHeight="1">
                {count}
            </Text>
        </Box>
    )
}

// ─── Header ───────────────────────────────────────────────────────────────────

export const Header = ({
    logo,
    search,
    pincode,
    wishlistCount = 0,
    nav,
    onWishlistClick,
}: HeaderProps) => {
    const router = useRouter()
    const isMobile = useBreakpointValue({ base: true, md: false })
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

    const toggleMobileMenu = () => setMobileMenuOpen((v) => !v)
    const closeMobileMenu = () => setMobileMenuOpen(false)

    return (
        <Box
            as="header"
            w="full"
            fontFamily="body"
            position="sticky"
            top={0}
            zIndex="sticky"
            shadow={{ base: "xs", lg: "md" }}
        >
            {/* ── Main Header Row ─────────────────────────────────────────── */}
            <Box
                bg="bg.page"
                borderBottom="1px solid"
                borderColor="border.default"
                px={{ base: "2",  xl: "4" }}
                py={{base:"2", lg: "1" }}
            >
                <Flex direction="column" gap="2">
                    <Flex
                        alignItems="center"
                        gap={{ base: "2", md: "4" }}
                        justifyContent="space-between"
                        w="full"
                    >   
                    <Flex gap={"4"} alignItems={'center'}>

                        {/* Hamburger — mobile only, before logo */}
                        <HamburgerButton isOpen={mobileMenuOpen} onClick={toggleMobileMenu} />

                        {/* Logo */}
                            <Box
                                flexShrink={0}
                                cursor="pointer"
                                onClick={() => router.push("/")}
                                h={{ base: "10", lg: "14" }}
                            >
                                {logo ? (
                                    <Image
                                        src={logo}
                                        alt=""
                                        width={200}
                                        height={80}
                                        style={{
                                            height: "100%",
                                            width: "auto",
                                            objectFit: "contain",
                                        }}
                                    />
                                ) : (
                                    <DefaultLogo />
                                )}
                            </Box>
                    </Flex>

                        {/* Search — desktop only */}
                        <Box display={{ base: "none", md: "flex" }} flex="1" mx={4} maxW={'60vh'}>
                            <SearchBar {...search} isMobile={isMobile} />
                        </Box>

                        {/* Spacer — desktop */}
                        <Box display={{ base: "none", md: "block" }} flex="0 0 auto" />

                        {/* Utility cluster: pincode + icon actions, grouped as one unit */}
                        <Flex alignItems="center" gap={{ base: "2", lg: "3" }} flexShrink={0}>
                            {/* Pincode */}
                            <Box
                                flexShrink={0}
                                px={{ base: "0", lg: "3" }}
                                py={{ base: "0", lg: "1.5" }}
                                borderRadius="full"
                                bg={{ base: "transparent", lg: "bg.subtle" }}
                                transition="background 0.15s"
                            >
                                <PincodeModal {...pincode} />
                            </Box>

                            {/* Divider */}
                            <Box
                                display={{ base: "none", lg: "block" }}
                                w="1px"
                                h="28px"
                                bg="border.default"
                                flexShrink={0}
                            />

                            {/* Icon actions — grouped in a single pill container */}
                            <Flex
                                alignItems="center"
                                gap="1"
                                display={{ base: "none", lg: "flex" }}
                                bg="bg.subtle"
                                borderRadius="full"
                                p="1"
                            >
                                {/* Wishlist */}
                                <Box
                                    as="button"
                                    position="relative"
                                    p={"2"}
                                    borderRadius="full"
                                    color="text.secondary"
                                    cursor="pointer"
                                    transition="all 0.15s"
                                    _hover={{ bg: "bg.card", color: "text.brand", shadow: "xs" }}
                                    fontSize={{ base: "fluid-lg", md: "fluid-xl" }}
                                    onClick={onWishlistClick}
                                    aria-label="Wishlist"
                                >
                                    <LuHeart />
                                    <BadgeDot count={wishlistCount} />
                                </Box>
                            </Flex>
                        </Flex>
                    </Flex>

                    {/* Search — mobile only, full width below */}
                    <Box display={{ base: "flex", md: "none" }}>
                        <SearchBar {...search} isMobile={isMobile} />
                    </Box>
                </Flex>
            </Box>

            {/* ── Navigation Row ──────────────────────────────────────────── */}
            <NavMegaMenu
                logo={logo}
                onItemClick={nav?.onItemClick}
                mobileOpen={mobileMenuOpen}
                onMobileMenuClose={closeMobileMenu}
            />
        </Box>
    )
}

export default Header
