"use client";

import { useRouter } from "next/navigation";
import {
    Box,
    Container,
    Flex,
    Grid,
    HStack,
    VStack,
    Text,
    Heading,
    Button,
    Badge,
    IconButton,
    Image
} from "@chakra-ui/react";
import {
    LuX,
    LuHeart,
    LuChevronRight,
} from "react-icons/lu";
import { Icon } from "@chakra-ui/react";
import Link from "next/link";

import { useWishlistItems, useHandleWishlist } from "@/frontend/user/pages/wishlist/hook/useHandleWishlist";
import { WishlistItem } from "@/frontend/user/pages/wishlist/type/Wishlist";

// ── Wishlist Card ─────────────────────────────────────────────────────────────
function WishlistCard({
    item,
    onRemove,
    onView,
}: {
    item: WishlistItem;
    onRemove: (tagNo: string) => void;
    onView: (tagNo: string) => void;
}) {
    return (
        <Box
            position="relative"
            bg="bg.card"
            overflow="hidden"
            transition="all 0.2s ease"
            _hover={{
                borderColor: "border.emphasis",
                transform: "translateY(-2px)",
                shadow: "0 8px 32px rgba(124,58,237,0.08)",
            }}
            role="group"
            cursor="pointer"
            onClick={() => onView(item.tagNo)}
        >
            {/* Discount badge */}
            {item.discount ? (
                <Box position="absolute" top={0} left={1} zIndex={1}>
                    <Badge
                        bg="brand.primary"
                        color="brand.onPrimary"
                        fontSize="10px"
                        fontWeight="600"
                        letterSpacing="0.06em"
                        px={2}
                        py={0.5}
                        borderRadius="md"
                        fontFamily="body"
                    >
                        {item.discount}% OFF
                    </Badge>
                </Box>
            ) : null}

            {/* Remove button */}
            <IconButton
                aria-label="Remove from wishlist"
                position="absolute"
                top={0}
                right={1}
                zIndex={1}
                size="2xs"
                variant="ghost"
                color="text.muted"
                _hover={{ color: "state.error", bg: "red.50", _dark: { bg: "red.900" } }}
                onClick={(e) => { e.stopPropagation(); onRemove(item.tagNo); }}
                transition="opacity 0.15s"
            >
                <Icon as={LuX} boxSize={4} />
            </IconButton>

            {/* Product image — strict 1:1 square, never distorted */}
            <Box
                bg="bg.subtle"
                _dark={{ bg: "bg.surface" }}
                position="relative"
                w="full"
                css={{ aspectRatio: "1 / 1" }}
                overflow="hidden"
            >
                <Image
                    src={item.image}
                    alt={item.name}
                    position="absolute"
                    inset={0}
                    w="full"
                    h="full"
                    objectFit="cover"
                    transition="transform 0.3s ease"
                    _groupHover={{ transform: "scale(1.04)" }}
                />
            </Box>

            {/* Details */}
            <VStack gap={3} p={2} align="stretch">
                <Text
                    fontSize="xs"
                    fontWeight="500"
                    color="text.primary"
                    fontFamily="body"
                    lineHeight="snug"
                >
                    {item.name}
                </Text>

                <HStack gap={2} align="baseline">
                    <Text
                        fontFamily="display"
                        fontSize={{ base: "sm", lg: "md" }}
                        fontWeight="600"
                        color="text.primary"
                        letterSpacing="-0.02em"
                    >
                        {item.price}
                    </Text>
                    {item.originalPrice ? (
                        <Text
                            fontSize={{ base: "xs", lg: "sm" }}
                            color="text.muted"
                            textDecoration="line-through"
                            fontFamily="body"
                        >
                            {item.originalPrice}
                        </Text>
                    ) : null}
                </HStack>

                <Button
                    size="sm"
                    w="full"
                    borderRadius="lg"
                    fontFamily="body"
                    fontWeight="500"
                    fontSize="xs"
                    letterSpacing="0.06em"
                    textTransform="uppercase"
                    bg="transparent"
                    color="text.primary"
                    border="1px solid"
                    borderColor="border.default"
                    _hover={{
                        bg: "brand.primary",
                        color: "brand.onPrimary",
                        borderColor: "brand.primary",
                    }}
                    _active={{ transform: "scale(0.98)" }}
                    transition="all 0.15s ease"
                    onClick={(e) => { e.stopPropagation(); onView(item.tagNo); }}
                >
                    View Product
                </Button>
            </VStack>
        </Box>
    );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function WishlistPage() {
    const router = useRouter();

    const items = useWishlistItems();
    const { removeFromWishlist } = useHandleWishlist();

    const handleRemove = (tagNo: string) => removeFromWishlist(tagNo);
    const handleView = (tagNo: string) => router.push(`/products/detail?tagNo=${tagNo}`);

    return (
        <Box as="main" bg="bg.page">

            {/* ── Top action bar ── */}
            <Box
                borderBottom="1px solid"
                borderColor="border.default"
                bg="bg.surface"
                _dark={{ bg: "bg.surface" }}
            >
                <Container maxW="90%" px={{ base: 4, md: 8 }}>
                    <Flex
                        h={46}
                        align="center"
                        justify="space-between"
                        gap={3}
                    >
                        {/* Breadcrumb */}
                        <HStack gap={1.5} fontSize="xs" color="text.muted" fontFamily="body">
                            <Link href="/">
                                Home
                            </Link>
                            <Icon as={LuChevronRight} boxSize={3} />
                            <Text color="text.primary" fontWeight="500">
                                Wishlist
                            </Text>
                        </HStack>
                    </Flex>
                </Container>
            </Box>

            <Container maxW="90%" px={{ base: 4, md: 8 }} py={{ base: 6, md: 10 }}>
                {/* ── Page header ── */}
                <Flex
                    align={{ base: "flex-start", md: "flex-end" }}
                    justify="space-between"
                    flexDir={{ base: "column", md: "row" }}
                    gap={4}
                    mb={8}
                >
                    <VStack align="flex-start" gap={1}>
                        <HStack gap={2} align="center">
                            <Icon as={LuHeart} boxSize={5} color="brand.primary" />
                            <Heading
                                fontFamily="display"
                                fontSize={{ base: "xl", md: "3xl" }}
                                fontWeight="600"
                                letterSpacing="-0.02em"
                                color="text.primary"
                            >
                                Your Wishlist
                            </Heading>
                            <Badge
                                bg="bg.brandSubtle"
                                color="brand.primary"
                                border="1px solid"
                                borderColor="border.focus"
                                borderRadius="full"
                                fontSize="xs"
                                fontWeight="600"
                                px={2.5}
                                py={0.5}
                                fontFamily="body"
                            >
                                {items.length}
                            </Badge>
                        </HStack>
                    </VStack>
                </Flex>

                {/* ── Items grid ── */}
                {items.length > 0 ? (
                    <Grid
                        templateColumns={{
                            base: "repeat(2, 1fr)",
                            md: "repeat(3, 1fr)",
                            lg: "repeat(4, 1fr)",
                            xl: "repeat(5, 1fr)",
                        }}
                        gap={4}
                    >
                        {items.map((item) => (
                            <WishlistCard
                                key={item.tagNo}
                                item={item}
                                onRemove={handleRemove}
                                onView={handleView}
                            />
                        ))}
                    </Grid>
                ) : (
                    /* ── Empty state ── */
                    <VStack
                        gap={5}
                        py={24}
                        align="center"
                        textAlign="center"
                    >
                        <Box
                            w="80px"
                            h="80px"
                            borderRadius="full"
                            bg="bg.brandSubtle"
                            border="1px solid"
                            borderColor="border.focus"
                            display="flex"
                            alignItems="center"
                            justifyContent="center"
                        >
                            <Icon as={LuHeart} boxSize={8} color="brand.primary" />
                        </Box>
                        <VStack gap={1}>
                            <Heading
                                fontFamily="display"
                                fontSize="2xl"
                                fontWeight="600"
                                color="text.primary"
                            >
                                Your wishlist is empty
                            </Heading>
                            <Text fontSize="sm" color="text.muted" fontFamily="body" maxW="xs">
                                Save pieces you love and come back to them anytime.
                            </Text>
                        </VStack>
                        <Button
                            size="md"
                            bg="brand.primary"
                            color="brand.onPrimary"
                            borderRadius="lg"
                            fontFamily="body"
                            fontWeight="500"
                            _hover={{ bg: "brand.hover" }}
                            onClick={() => router.push("/")}
                        >
                            Explore Collection
                        </Button>
                    </VStack>
                )}
            </Container>
        </Box>
    );
}
