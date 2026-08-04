"use client"

import { Box, Flex, Text, Span } from "@chakra-ui/react"
import React from "react"
import { LuStore, LuGem, LuSparkles } from "react-icons/lu"

// ─── Types ────────────────────────────────────────────────────────────────────
export interface QuickLinkConfig {
    label: string
    sublabel?: string
    icon: React.ReactNode
    badge?: string
    variant: "treasure" | "stores" | "gold"
    onClick?: () => void
}

// ─── Default Links ─────────────────────────────────────────────────────────────
export const defaultQuickLinks: QuickLinkConfig[] = [
    {
        label: "Treasure Chest",
        icon: <LuSparkles size={18} />,
        badge: "NEW",
        variant: "treasure",
    },
    {
        label: "Stores",
        icon: <LuStore size={18} />,
        variant: "stores",
    },
    {
        label: "Gold",
        icon: <LuGem size={16} />,
        variant: "gold",
    },
]

// ─── Styles map ───────────────────────────────────────────────────────────────
const variantStyles = {
    treasure: {
        borderColor: "gold.300",
        color: "gold.600",
    },
    stores: {
        borderColor: "border.default",
        color: "text.secondary",
    },
    gold: {
        borderColor: "warning.600",
        color: "warning.600",
    },
} as const

// ─── Component ────────────────────────────────────────────────────────────────
export const QuickLinkButton = ({ link }: { link: QuickLinkConfig }) => {
    const s = variantStyles[link.variant]

    return (
        <Box
            as="button"
            position="relative"
            display="flex"
            alignItems="center"
            gap={2}
            px={3}
            py="7px"
            border="1.5px solid"
            borderColor={s.borderColor}
            borderRadius="full"
            bg="transparent"
            color={s.color}
            cursor="pointer"
            whiteSpace="nowrap"
            transition="all 0.15s"
            _hover={{ bg: "bg.brandSubtle", borderColor: "brand.primary" }}
            fontFamily="body"
            onClick={link.onClick}
        >
            {/* NEW badge */}
            {link.badge && (
                <Box
                    position="absolute"
                    top="-10px"
                    left="50%"
                    transform="translateX(-50%)"
                    bg="bg.brand"
                    color="text.inverse"
                    fontSize="8px"
                    fontWeight="bold"
                    letterSpacing="wider"
                    px="6px"
                    py="1px"
                    borderRadius="full"
                    lineHeight="1.6"
                >
                    {link.badge}
                </Box>
            )}

            <Flex color="inherit" alignItems="center">
                {link.icon}
            </Flex>

            <Text fontSize="fluid-sm" fontWeight="medium" color="inherit" fontFamily="body">
                {link.variant === "gold" ? (
                    <>
                        <Span fontSize="fluid-xs" fontWeight="bold" color="warning.500">e</Span>
                        {" Gold"}
                    </>
                ) : (
                    link.label
                )}
            </Text>
        </Box>
    )
}

export default QuickLinkButton