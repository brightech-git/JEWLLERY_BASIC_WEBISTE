"use client";

import { useState, useEffect, useRef } from "react";
import { Box, Flex, Text, VStack, List, Link } from "@chakra-ui/react";
import { ShieldCheck } from "lucide-react";
import { PRIVACY_SECTIONS, PRIVACY_TOC, PRIVACY_LAST_UPDATED } from "../constant/Privacy";
import { PrivacySection } from "../type/Privacy";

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
                {PRIVACY_TOC.map((item) => (
                    <Link
                        href={`#${item.id}`}
                        textDecoration="none"
                        key={item.id}
                        as="a"
                        // href={`#${item.id}`}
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

                        display="block">
                        {item.label}
                    </Link>


                ))}
            </VStack>
        </Box>
    );
}

// ─── Section Block ─────────────────────────────────────────────────────────────
function SectionBlock({ section, isLast }: { section: PrivacySection; isLast: boolean }) {
    const isConsent = section.id === "consent";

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
                    color={isConsent ? "text.primary" : "text.secondary"}
                    fontFamily="body"
                    lineHeight="relaxed"
                    fontWeight={isConsent ? "600" : "400"}
                    mb={i < (section.paragraphs?.length ?? 0) - 1 ? "3" : "0"}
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
                                <Box
                                    as="span"
                                    mt="1.5"
                                    w="5px"
                                    h="5px"
                                    borderRadius="full"
                                    bg="brand.primary"
                                    flexShrink={0}
                                />
                                {item}
                            </List.Item>
                        ))}
                    </List.Root>
                </Box>
            ))}

            {section.bullets && (
                <List.Root ps="0" gap="1" mt={section.paragraphs?.length ? "3" : "0"}>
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
                            <Box
                                as="span"
                                mt="1.5"
                                w="5px"
                                h="5px"
                                borderRadius="full"
                                bg="brand.primary"
                                flexShrink={0}
                            />
                            {item}
                        </List.Item>
                    ))}
                </List.Root>
            )}
        </Box>
    );
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function PrivacyPage() {
    const [activeId, setActiveId] = useState("overview");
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

        PRIVACY_SECTIONS.forEach((s) => {
            const el = document.getElementById(s.id);
            if (el) observerRef.current?.observe(el);
        });

        return () => observerRef.current?.disconnect();
    }, []);

    return (
        <Box bg="bg.surface" >
            {/* Hero */}
            <Box
                bg="bg.card"
                borderBottom="1px solid"
                borderColor="border.default"
                px={{ base: "2", md: "2" }}
                py={{ base: "4", md: "4" }}
            >
                <Box maxW="container" mx="auto">
                    <Flex align="center" gap="3" >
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
                            <ShieldCheck size={22} />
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
                                Privacy Policy
                            </Text>
                            <Text fontSize="2xs" color="text.muted" fontFamily="body">
                                JAIGURU Gems &amp; Jewels &nbsp;&middot;&nbsp; Last updated {PRIVACY_LAST_UPDATED}
                            </Text>
                        </Box>
                    </Flex>
                    <Text
                        fontSize={{ base: "xs", md: "sm" }}
                        color="text.secondary"
                        fontFamily="body"
                        // maxW="680px"
                        lineHeight="relaxed"
                    >
                        We are committed to protecting your personal information. This policy
                        explains what we collect, how we use it, and the choices available to you.
                    </Text>
                </Box>
            </Box>

            {/* Body */}
            <Box maxW="container" mx="auto" p={{ base: "2", md: "4" }}>
                <Flex gap="8" align="flex-start">
                    <TocSidebar activeId={activeId} />

                    {/* Content */}
                    <Box flex="1" minW={0}>
                        <Box
                            bg="bg.card"
                            // border="1px solid"
                            // borderColor="border.default"
                            // borderRadius="lg"
                            p={{ base: "2", md: "4" }}
                        >
                            {PRIVACY_SECTIONS.map((section, i) => (
                                <SectionBlock
                                    key={section.id}
                                    section={section}
                                    isLast={i === PRIVACY_SECTIONS.length - 1}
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
                            <Text
                                fontSize="sm"
                                fontWeight="700"
                                color="text.brand"
                                fontFamily="heading"
                                mb="1"
                            >
                                Questions about your privacy?
                            </Text>
                            <Text fontSize="xs" color="text.secondary" fontFamily="body">
                                Reach us at{" "}
                                <Link
                                    href="mailto:privacy@JAIGURUgems.com"
                                    color="brand.primary"
                                    fontWeight="600"
                                    textDecoration="none"
                                >
                                    privacy@JAIGURUgems.com
                                </Link>{" "}
                                and we will respond promptly.
                            </Text>
                        </Box>
                    </Box>
                </Flex>
            </Box>
        </Box>
    );
}
