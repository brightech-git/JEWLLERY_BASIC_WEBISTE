"use client";

import { useRouter } from "next/navigation";
import {
    Box,
    Container,
    VStack,
    HStack,
    Text,
    Heading,
    Button,
    Link,
} from "@chakra-ui/react";

export default function NotFoundPage() {
    const router = useRouter();
    console.log("Not Found Called")

    return (
        <Box
            as="main"
            bg="bg.page"
            position="relative"
            overflow="hidden"
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
        >
            {/* ── Grid texture ── */}
            <Box
                aria-hidden
                position="absolute"
                inset={0}
                backgroundImage="linear-gradient(to right, {colors.gray.200} 1px, transparent 1px), linear-gradient(to bottom, {colors.gray.200} 1px, transparent 1px)"
                backgroundSize="40px 40px"
                opacity={0.4}
                zIndex={0}
                _dark={{
                    backgroundImage:
                        "linear-gradient(to right, {colors.gray.800} 1px, transparent 1px), linear-gradient(to bottom, {colors.gray.800} 1px, transparent 1px)",
                    opacity: 0.3,
                }}
            />

            {/* ── Radial vignette over grid ── */}
            <Box
                aria-hidden
                position="absolute"
                inset={0}
                background={{
                    base: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(255,255,255,0) 0%, white 75%)",
                    _dark:
                        "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(15,15,15,0) 0%, {colors.black} 75%)",
                }}
                zIndex={1}
            />

            {/* ── Brand gold glow ── */}
            <Box
                aria-hidden
                position="absolute"
                top="38%"
                left="50%"
                transform="translate(-50%, -50%)"
                w="560px"
                h="320px"
                borderRadius="full"
                background="radial-gradient(ellipse, {colors.gold.200} 0%, transparent 70%)"
                opacity={0.18}
                _dark={{ opacity: 0.08 }}
                zIndex={1}
            />

            {/* ── Main content ── */}
            <Container
                position="relative"
                zIndex={2}
                maxW="2xl"
                p={4}
                mb={4}
                centerContent
            >
                <VStack gap={0} align="center" textAlign="center">

                    {/* Eyebrow pill */}
                    <Box
                        display="inline-flex"
                        alignItems="center"
                        px={4}
                        py={1}
                       
                        borderRadius="full"
                        bg="bg.brandSubtle"
                        border="1px solid"
                        borderColor="border.default"
                    >
                        <Text
                            fontSize="xs"
                            fontWeight="medium"
                            letterSpacing="widest"
                            textTransform="uppercase"
                            color="brand.primary"
                        >
                            Error 404
                        </Text>
                    </Box>

                    {/* Large outlined numeral */}
                    <Text
                        aria-hidden
                        fontFamily="display"
                        fontSize={{ base: "9rem", md: "13rem" }}
                        fontWeight="300"
                        lineHeight="0.85"
                        letterSpacing="-0.04em"
                        mb={8}
                        userSelect="none"
                        color="transparent"
                        css={{
                            WebkitTextStroke: "1.5px",
                            WebkitTextStrokeColor: "var(--chakra-colors-gold-300)",
                            _dark: {
                                WebkitTextStrokeColor: "var(--chakra-colors-gold-700)",
                            },
                        }}
                    >
                        404
                    </Text>

                    {/* Ornamental divider */}
                    <HStack w="full" maxW="xs" mb={8} aria-hidden>
                        <Box flex={1} h="1px" bg="border.default" />
                        <Box
                            w="6px"
                            h="6px"
                            borderRadius="full"
                            bg="brand.primary"
                            flexShrink={0}
                        />
                        <Box flex={1} h="1px" bg="border.default" />
                    </HStack>

                    {/* Headline */}
                    <Heading
                        as="h1"
                        fontFamily="display"
                        fontSize={{ base: "2xl", md: "4xl" }}
                        fontWeight="600"
                        lineHeight="1.15"
                        letterSpacing="-0.02em"
                        color="text.primary"
                        mb={4}
                    >
                        Page Not Found
                    </Heading>

                    {/* Body copy */}
                    <Text
                        fontSize="sm"
                        lineHeight="tall"
                        color="text.secondary"
                        maxW="sm"
                        mb={10}
                    >
                        The page you're looking for doesn't exist or may have been moved.
                        Double-check the URL, or head back to get back on track.
                    </Text>

                    {/* CTA buttons */}
                    <HStack gap={3} flexWrap="wrap" justify="center">
                        <Button
                            size="md"
                            bg="brand.primary"
                            color="brand.onPrimary"
                            borderRadius="lg"
                            px={6}
                            fontFamily="body"
                            fontWeight="medium"
                            fontSize="sm"
                            letterSpacing="0.01em"
                            _hover={{ bg: "brand.hover" }}
                            _active={{ bg: "brand.hover", transform: "scale(0.98)" }}
                            transition="all 0.15s ease"
                            onClick={() => router.push("/")}
                            // leftIcon={<Icon as={LuHouse} boxSize={4} />}
                        >
                            Back to Home
                        </Button>

                        <Button
                            size="md"
                            variant="outline"
                            bg="button.ghost"
                            color="text.primary"
                            borderColor="border.default"
                            borderRadius="lg"
                            px={6}
                            fontFamily="body"
                            fontWeight="medium"
                            fontSize="sm"
                            letterSpacing="0.01em"
                            _hover={{ bg: "button.ghostHover", borderColor: "border.emphasis" }}
                            _active={{ transform: "scale(0.98)" }}
                            transition="all 0.15s ease"
                            onClick={() => router.back()}
                            // leftIcon={<Icon as={LuChevronLeft} boxSize={4} />}
                        >
                            Go Back
                        </Button>
                    </HStack>
                </VStack>
            </Container>

            {/* ── Footer note ── */}
            <Box
                as="footer"
                position="relative"
                zIndex={2}
                textAlign="center"
            >
                <Text fontSize="xs" color="text.muted" letterSpacing="0.02em">
                    If this keeps happening,{" "}
                    <Link
                        href="/contact"
                        color="brand.primary"
                        textDecoration="none"
                        borderBottom="1px solid"
                        borderColor="border.focus"
                        pb="1px"
                        _hover={{ color: "brand.hover" }}
                        transition="color 0.15s"
                    >
                        let us know
                    </Link>
                    .
                </Text>
            </Box>
        </Box>
    );
}