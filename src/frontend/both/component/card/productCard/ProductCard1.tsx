"use client"

import Image from "next/image"
import { useState } from "react"
import {
    Box,
    Button,
    Card,
    HStack,
    IconButton,
    Text,
    Badge,
   
} from "@chakra-ui/react"
import { Heart} from "lucide-react"

interface JewelleryCardMinimalProps {
    category: string
    name: string
    price: string
    originalPrice?: string
    discount?: string
    images: [string, string] // [front, back]
    badge?: string
}

/**
 * Card 1 — Clean Minimal
 * Pure white surface, light lift on hover.
 * Image zooms in (1.08×) and cross-fades to back image on hover.
 * Matches the reference screenshot layout exactly.
 */
export const CardMinimal = ({
    category = "Earrings",
    name = "Hexa Diamond Stud",
    price = "₹49,434",
    originalPrice = "₹53,462",
    discount = "9% OFF",
    images = [
        "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=500&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&auto=format&fit=crop",
    ],
    badge,
}: JewelleryCardMinimalProps) => {
    const [wished, setWished] = useState(false)
    const [hovered, setHovered] = useState(false)

    return (
        <Card.Root
            overflow="hidden"
            maxW="260px"
            border="0.5px solid"
            borderColor="border.card"
            borderRadius="2xl"
            bg="bg.card"
            boxShadow="sm"
            transition="box-shadow 0.25s ease, transform 0.25s ease"
            _hover={{ boxShadow: "lg", transform: "translateY(-3px)" }}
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
            >
                {/* Discount badge */}
                {discount && (
                    <Badge
                        position="absolute"
                        top={2.5}
                        left={2.5}
                        zIndex={2}
                        bg="bg.brandSubtle"
                        color="text.brand"
                        fontSize="10px"
                        fontWeight="500"
                        borderRadius="full"
                        px={2}
                        py={0.5}
                    >
                        {discount}
                    </Badge>
                )}

                {/* Wishlist button */}
                <IconButton
                    aria-label="Add to wishlist"
                    position="absolute"
                    top={2}
                    right={2}
                    zIndex={2}
                    size="sm"
                    borderRadius="full"
                    bg="bg.card"
                    color={wished ? "state.error" : "text.muted"}
                    _hover={{ bg: "bg.card" }}
                    onClick={() => setWished((w) => !w)}
                    variant="ghost"
                >
                    <Heart
                        size={15}
                        fill={wished ? "currentColor" : "none"}
                        stroke="currentColor"
                    />
                </IconButton>

                {/* Front image */}
                <Box
                    position="absolute"
                    inset={0}
                    transition="transform 0.45s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.3s ease"
                    transform={hovered ? "scale(1.08)" : "scale(1)"}
                    opacity={hovered ? 0 : 1}
                    p={3}
                >
                    <Image
                        src={images[0]}
                        alt={name}
                        fill
                        style={{ objectFit: "cover", padding: "12px" }}
                        sizes="260px"
                        loading="lazy"
                    />
                </Box>

                {/* Back image */}
                <Box
                    position="absolute"
                    inset={0}
                    transition="opacity 0.3s ease, transform 0.45s ease"
                    opacity={hovered ? 1 : 0}
                    transform={hovered ? "scale(1)" : "scale(0.96)"}
                >
                    <Image
                        src={images[1]}
                        alt={`${name} alternate view`}
                        fill
                        style={{ objectFit: "cover", padding: "12px" }}
                        sizes="260px"
                        loading="lazy"
                    />
                </Box>
            </Box>

            {/* ── Nav row ── */}
            {/* <HStack px={2} pt={2.5} justify="space-between"> */}
                {/* Dot indicators */}
                {/* <HStack gap={1}>
                    {[0, 1, 2].map((i) => (
                        <Box
                            key={i}
                            h="5px"
                            w={i === 0 ? "12px" : "5px"}
                            borderRadius="full"
                            bg={i === 0 ? "purple.600" : "gray.200"}
                            transition="all 0.2s"
                        />
                    ))}
                </HStack> */}

                {/* View Similar */}
                {/* <HStack
                    gap={1}
                    fontSize="11px"
                    color="purple.600"
                    fontWeight="500"
                    cursor="pointer"
                    _hover={{ color: "purple.700" }}
                >
                    <Copy size={12} />
                    <Text fontSize="11px">View Similar</Text>
                </HStack> */}
            {/* </HStack> */}

            {/* ── Body ── */}
            <Card.Body px={2} pt={1} pb={1} gap={1}>
                <Text fontSize="10px" color="text.muted" textTransform="uppercase" letterSpacing="wider">
                    {category}
                </Text>
                <Card.Title fontSize="sm" fontWeight="600" color="text.primary" fontFamily="productName">
                    {name}
                </Card.Title>

                <HStack align="baseline" gap={1.5} >
                    <Text fontSize="xl" fontWeight="500" color="text.primary" fontFamily="ui">
                        {price}
                    </Text>
                    {originalPrice && (
                        <Text fontSize="sm" color="text.muted" textDecoration="line-through">
                            {originalPrice}
                        </Text>
                    )}
                </HStack>

                {/* <HStack gap={1} color="purple.600" fontSize="xs" fontWeight="500" cursor="pointer">
                    <Truck size={12} />
                    <Text fontSize="xs">Check Delivery Date</Text>
                </HStack> */}
            </Card.Body>

            {/* ── Footer ── */}
            <Card.Footer px={2} pb={2} pt={1} gap={1}>
                <Button
                    flex={1}
                    size="sm"
                    variant="outline"
                    borderColor="border.strong"
                    color="text.primary"
                    borderRadius="full"
                    fontWeight="500"
                    fontFamily="ui"
                    _hover={{ bg: "bg.card", color: "text.primary" }}
                   
                >
                    Add to Cart
                </Button>
                {/* <IconButton
                    aria-label="View video"
                    size="sm"
                    borderRadius="full"
                    bg="green.100"
                    color="green.800"
                    _hover={{ bg: "green.200" }}
                    variant="ghost"
                >
                    <Video size={15} />
                </IconButton> */}
            </Card.Footer>
        </Card.Root>
    )
}