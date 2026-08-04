"use client"

import Image from "next/image"
import { useState } from "react"
import {
    Box, Card, HStack, IconButton, Text, Badge,
} from "@chakra-ui/react"
import { Heart } from "lucide-react"

import { useHandleWishlist, useIsInWishlist } from "@/frontend/user/pages/wishlist/hook/useHandleWishlist"

export interface JewelleryCardGlassProps {
    tagNo?: string | number
    category?: string
    name?: string
    price?: string
    originalPrice?: string
    discount?: string
    images?: string[]
    onClick?: () => void
}

export const CardGlass = ({
    tagNo,
    category = "Bangles",
    name = "Kundan Meenakari Set",
    price = "₹32,500",
    originalPrice = "₹37,200",
    discount = "13% OFF",
    images = [
        "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1573408301185-9519f94f8871?w=500&auto=format&fit=crop",
    ],
    onClick
}: JewelleryCardGlassProps) => {
    const [hovered, setHovered] = useState(false)

    const { toggleWishlist, isPending: isWishlistPending } = useHandleWishlist()
    const wished = useIsInWishlist(tagNo)

    const frontImage = images[0]
    const backImage = images[1]

    return (
        <Card.Root
            overflow="hidden"
            w="100%"
            border="0.5px solid"
            borderColor="border.card"
            borderRadius="lg"
            bg="bg.surface"
            transition="box-shadow 0.25s ease, transform 0.25s ease"
            _hover={{
                boxShadow: "lg",
                transform: "translateY(-2px)",
            }}
        >
            {/* ── Image area ── */}
            <Box
                position="relative"
                w="100%"
                aspectRatio="1/1"
                overflow="hidden"
                bg="bg.subtle"
                cursor="pointer"
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
                onClick={onClick}
            >
                {/* Discount badge */}
                {discount && (
                    <Badge
                        position="absolute"
                        top={{ base: 1.5, md: 2.5 }}
                        left={{ base: 1.5, md: 2.5 }}
                        zIndex={2}
                        bg="bg.brandSubtle"
                        color="text.brand"
                        border="0.5px solid"
                        borderColor="border.default"
                        fontSize={{ base: "fluid-xs", md: "xs" }}
                        fontWeight="500"
                        borderRadius="full"
                        px={{ base: 1.5, md: 2 }}
                        py={0.5}
                    >
                        {discount}
                    </Badge>
                )}

                <IconButton
                    aria-label="Add to wishlist"
                    position="absolute"
                    top={{ base: 1.5, md: 2 }}
                    right={{ base: 1.5, md: 2 }}
                    zIndex={2}
                    size={{ base: "xs", md: "sm" }}
                    borderRadius="full"
                    bg="bg.card"
                    color={wished ? "state.error" : "text.muted"}
                    _hover={{ bg: "bg.card", color: "state.error" }}
                    onClick={(e) => {
                        e.stopPropagation()
                        toggleWishlist(tagNo, { name, image: frontImage ?? "", price, originalPrice, discount })
                    }}
                    disabled={isWishlistPending}
                    variant="ghost"
                >
                    <Heart
                        size={wished ? 14 : 13}
                        fill={wished ? "currentColor" : "none"}
                        stroke="currentColor"
                    />
                </IconButton>

                {/* Front image */}
                {frontImage && (
                    <Box
                        position="absolute" inset={0}
                        transition="transform 0.45s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.3s ease"
                        transform={hovered ? "scale(1.08)" : "scale(1)"}
                        opacity={hovered && backImage ? 0 : 1}
                    >
                        <Image
                            src={frontImage}
                            alt={name ?? "product"}
                            fill
                            style={{ objectFit: "cover" }}
                            sizes="(max-width: 768px) 50vw, 260px"
                            loading="lazy"
                        />
                    </Box>
                )}

                {/* Back image */}
                {backImage && (
                    <Box
                        position="absolute" inset={0}
                        transition="opacity 0.3s ease, transform 0.45s ease"
                        opacity={hovered ? 1 : 0}
                        transform={hovered ? "scale(1)" : "scale(0.96)"}
                    >
                        <Image
                            src={backImage}
                            alt={`${name} alternate`}
                            fill
                            style={{ objectFit: "cover" }}
                            sizes="(max-width: 768px) 50vw, 260px"
                            loading="lazy"
                        />
                    </Box>
                )}
            </Box>

            {/* ── Info panel ── */}
            <Box
                px={{ base: 2, md: 4 }}
                pt={{ base: 2, md: 3 }}
                pb={{ base: 2.5, md: 4 }}
                bg="bg.card"
                borderTop="0.5px solid"
                borderColor="border.card"
            >
                <Card.Body p={0}>
                    {/* Category label */}
                    <Text
                        fontSize={{ base: "fluid-xs", md: "xs" }}
                        color="text.secondaryBrand"
                        textTransform="uppercase"
                        letterSpacing="label"
                        fontWeight="500"
                        mb={{ base: 0.5, md: 1 }}
                    >
                        {category}
                    </Text>

                    {/* Name */}
                    <Text
                        fontFamily="productName"
                        fontSize={{ base: "fluid-sm", md: "sm" }}
                        fontWeight="600"
                        color="text.primary"
                        lineHeight="snug"
                        mb={{ base: 1, md: 1.5 }}
                        lineClamp={"1"}
                    >
                        {name}
                    </Text>

                    {/* Price row */}
                    <HStack align="baseline" gap={{ base: 1, md: 2 }}>
                        <Text
                            fontFamily="ui"
                            fontSize={{ base: "fluid-md", md: "lg" }}
                            fontWeight="500"
                            color="text.primary"
                            letterSpacing="tight"
                        >
                            {price}
                        </Text>
                        {originalPrice && (
                            <Text
                                fontSize={{ base: "fluid-xs", md: "xs" }}
                                color="text.muted"
                                textDecoration="line-through"
                            >
                                {originalPrice}
                            </Text>
                        )}
                    </HStack>
                </Card.Body>
            </Box>
        </Card.Root>
    )
}