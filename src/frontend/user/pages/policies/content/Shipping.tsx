"use client";

import { useState, useEffect, useRef } from "react";
import { Box, Flex, Text, VStack, List, Link } from "@chakra-ui/react";
import { Truck } from "lucide-react";
import { SHIPPING_SECTIONS, SHIPPING_TOC, SHIPPING_LAST_UPDATED } from "../constant/Shipping";
import { PolicySection } from "../type/Policy";

// ─── TOC Sidebar ──────────────────────────────────────────────────────────────
function TocSidebar({ activeId }: { activeId: string }) {
    return (
        <Box
            display={{ base: "none", lg: "block" }}
            w="260px"
            minW="260px"
            position="sticky"
            top="28"
            alignSelf="flex-start"
            bg="bg.card"
            border="1px solid"
            borderColor="border.default"
            borderRadius="lg"
            p="4"
            maxH="calc(100vh - 120px)"
            overflowY="auto"
        >
            <Text
                fontSize="xs"
                fontWeight="700"
                letterSpacing="label"
                textTransform="uppercase"
                color="text.muted"
                fontFamily="ui"
                mb="3"
            >
                Contents
            </Text>
            <VStack align="stretch" gap={0}>
                {SHIPPING_TOC.map((item) => (
                    <Link
                        key={item.id}
                        href={`#${item.id}`}
                        as="a"
                        textDecoration="none"
                        display="block"
                        px="3"
                        py="2"
                        borderRadius="md"
                        fontSize="xs"
                        fontFamily="ui"
                        fontWeight={activeId === item.id ? "600" : "400"}
                        color={activeId === item.id ? "text.brand" : "text.secondary"}
                        bg={activeId === item.id ? "bg.brandSubtle" : "transparent"}
                        borderLeft="2px solid"
                        borderColor={activeId === item.id ? "brand.primary" : "transparent"}
                        _hover={{ color: "text.primary", bg: "bg.surface" }}
                        transition="all 0.15s"
                    >
                        {item.label}
                    </Link>
                ))}
            </VStack>
        </Box>
    );
}

// ─── Section Block ─────────────────────────────────────────────────────────────
function SectionBlock({ section, isLast }: { section: PolicySection; isLast: boolean }) {
    return (
        <Box
            id={section.id}
            pb={isLast ? 0 : "8"}
            mb={isLast ? 0 : "8"}
            borderBottom={isLast ? "none" : "1px solid"}
            borderColor="border.default"
            scrollMarginTop="120px"
        >
            <Text
                fontSize={{ base: "sm", md: "lg" }}
                fontWeight="700"
                color="text.brand"
                fontFamily="heading"
                letterSpacing="tight"
                mb="3"
            >
                {section.heading}
            </Text>

            {section.paragraphs?.map((para, i) => (
                <Text
                    key={i}
                    fontSize={{ base: "xs", md: "sm" }}
                    color="text.secondary"
                    fontFamily="body"
                    lineHeight="relaxed"
                    mb="2"
                >
                    {para}
                </Text>
            ))}

            {section.subsections?.map((sub) => (
                <Box key={sub.label} mt="4">
                    <Text
                        fontSize="xs"
                        fontWeight="700"
                        color="text.muted"
                        textTransform="uppercase"
                        letterSpacing="label"
                        fontFamily="ui"
                        mb="2"
                    >
                        {sub.label}
                    </Text>
                    <List.Root ps="0" gap="1">
                        {sub.items.map((item, i) => (
                            <List.Item
                                key={i}
                                fontSize={{ base: "xs", md: "sm" }}
                                color="text.secondary"
                                fontFamily="body"
                                lineHeight="relaxed"
                                display="flex"
                                alignItems="flex-start"
                                gap="2"
                                listStyleType="none"
                            >
                                <Box as="span" mt="1.5" w="5px" h="5px" borderRadius="full" bg="brand.primary" flexShrink={0} />
                                {item}
                            </List.Item>
                        ))}
                    </List.Root>
                </Box>
            ))}

            {section.bullets && (
                <List.Root ps="0" gap="1">
                    {section.bullets.map((item, i) => (
                        <List.Item
                            key={i}
                            fontSize={{ base: "xs", md: "sm" }}
                            color="text.secondary"
                            fontFamily="body"
                            lineHeight="relaxed"
                            display="flex"
                            alignItems="flex-start"
                            gap="2"
                            listStyleType="none"
                        >
                            <Box as="span" mt="1.5" w="5px" h="5px" borderRadius="full" bg="brand.primary" flexShrink={0} />
                            {item}
                        </List.Item>
                    ))}
                </List.Root>
            )}

            {section.afterNote && (
                <Text
                    mt="3"
                    fontSize={{ base: "xs", md: "sm" }}
                    color="text.secondary"
                    fontFamily="body"
                    lineHeight="relaxed"
                >
                    {section.afterNote}
                </Text>
            )}
        </Box>
    );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function ShippingPage() {
    const [activeId, setActiveId] = useState("shipping");
    const observerRef = useRef<IntersectionObserver | null>(null);

    useEffect(() => {
        observerRef.current = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        setActiveId(entry.target.id);
                        break;
                    }
                }
            },
            { rootMargin: "-20% 0px -70% 0px" }
        );

        SHIPPING_SECTIONS.forEach((s) => {
            const el = document.getElementById(s.id);
            if (el) observerRef.current?.observe(el);
        });

        return () => observerRef.current?.disconnect();
    }, []);

    return (
        <Box bg="bg.surface">
            {/* Hero */}
            <Box
                bg="bg.card"
                borderBottom="1px solid"
                borderColor="border.default"
                px={{ base: "2", md: "2" }}
                py={{ base: "4", md: "4" }}
            >
                <Box maxW="container" mx="auto">
                    <Flex align="center" gap="3">
                        <Flex
                            w="44px"
                            h="44px"
                            borderRadius="full"
                            bg="bg.brandSubtle"
                            align="center"
                            justify="center"
                            color="brand.primary"
                            flexShrink={0}
                        >
                            <Truck size={22} />
                        </Flex>
                        <Box>
                            <Text
                                fontSize={{ base: "lg", md: "2xl" }}
                                fontWeight="700"
                                color="text.primary"
                                fontFamily="heading"
                                letterSpacing="tight"
                                lineHeight="tight"
                            >
                                Shipping &amp; Return Policy
                            </Text>
                            <Text fontSize="2xs" color="text.muted" fontFamily="body">
                                JAIGURU Gems &amp; Jewels &nbsp;&middot;&nbsp; Last updated {SHIPPING_LAST_UPDATED}
                            </Text>
                        </Box>
                    </Flex>
                    <Text
                        fontSize={{ base: "xs", md: "sm" }}
                        color="text.secondary"
                        fontFamily="body"
                        lineHeight="relaxed"
                        mt="2"
                    >
                        Everything you need to know about how we ship your orders and our return &amp; refund policy.
                    </Text>
                </Box>
            </Box>

            {/* Body */}
            <Box maxW="container" mx="auto" p={{ base: "2", md: "4" }}>
                <Flex gap="8" align="flex-start">
                    <TocSidebar activeId={activeId} />

                    <Box flex="1" minW={0}>
                        <Box bg="bg.card" p={{ base: "2", md: "4" }}>
                            {SHIPPING_SECTIONS.map((section, i) => (
                                <SectionBlock
                                    key={section.id}
                                    section={section}
                                    isLast={i === SHIPPING_SECTIONS.length - 1}
                                />
                            ))}
                        </Box>

                        {/* Contact footer */}
                        <Box
                            mt="4"
                            p={{ base: "2", md: "4" }}
                            bg="bg.brandSubtle"
                            border="1px solid"
                            borderColor="border.focus"
                            borderRadius="lg"
                        >
                            <Text fontSize="sm" fontWeight="700" color="text.brand" fontFamily="heading" mb="1">
                                Questions about your order?
                            </Text>
                            <Text fontSize="xs" color="text.secondary" fontFamily="body">
                                Reach us at{" "}
                                <Link
                                    href="mailto:JAIGURUgems@gmail.com"
                                    color="brand.primary"
                                    fontWeight="600"
                                    textDecoration="none"
                                >
                                    JAIGURUgems@gmail.com
                                </Link>{" "}
                                or call{" "}
                                <Link
                                    href="tel:+919487371818"
                                    color="brand.primary"
                                    fontWeight="600"
                                    textDecoration="none"
                                >
                                    94873 71818
                                </Link>
                                {" "}and we will be happy to help.
                            </Text>
                        </Box>
                    </Box>
                </Flex>
            </Box>
        </Box>
    );
}
