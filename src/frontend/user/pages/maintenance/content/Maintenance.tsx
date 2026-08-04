"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Flex, Text, VStack, Link, SimpleGrid, Input } from "@chakra-ui/react";
import { motion } from "framer-motion";
import { Wrench, Mail, Phone, RefreshCw, Sparkles, Lock } from "lucide-react";
import { MAINTENANCE_CONTENT } from "../constant/Maintenance";
import {
    useMaintenanceCountdown,
    useMaintenanceStatus,
    useMaintenanceBypass,
} from "../hook/useMaintenance";

const MotionBox = motion.create(Box);

// ─── Countdown unit ─────────────────────────────────────────────────────────
function CountdownUnit({ value, label }: { value: number; label: string }) {
    return (
        <VStack
            gap="1"
            bg="bg.card"
            border="1px solid"
            borderColor="border.default"
            borderRadius="lg"
            px={{ base: "3", md: "5" }}
            py={{ base: "2", md: "3" }}
            minW={{ base: "64px", md: "80px" }}
        >
            <Text
                fontSize={{ base: "xl", md: "3xl" }}
                fontWeight="700"
                color="text.brand"
                fontFamily="heading"
                lineHeight="1"
            >
                {String(value).padStart(2, "0")}
            </Text>
            <Text
                fontSize="2xs"
                color="text.muted"
                fontFamily="ui"
                textTransform="uppercase"
                letterSpacing="label"
            >
                {label}
            </Text>
        </VStack>
    );
}

// ─── Root ────────────────────────────────────────────────────────────────────
export default function MaintenancePage() {
    const router = useRouter();
    const { isUnderMaintenance, estimatedEndTime, isFetching, refetch, isFetched } =
        useMaintenanceStatus();
    const countdown = useMaintenanceCountdown(estimatedEndTime);
    const { unlock, error: bypassError } = useMaintenanceBypass();
    const [password, setPassword] = useState("");

    useEffect(() => {
        if (isFetched && !isUnderMaintenance) {
            router.replace("/");
        }
    }, [isFetched, isUnderMaintenance, router]);

    const handleUnlock = () => {
        if (unlock(password)) {
            router.replace("/");
        }
    };

    return (
        <Box
            minH="100dvh"
            bg="bg.surface"
            display="flex"
            alignItems="center"
            justifyContent="center"
            px={{ base: "4", md: "6" }}
            py={{ base: "10", md: "16" }}
        >
            <Box maxW="720px" w="full" textAlign="center">
                {/* Icon */}
                <Flex justify="center" mb="6">
                    <MotionBox
                        w={{ base: "84px", md: "104px" }}
                        h={{ base: "84px", md: "104px" }}
                        borderRadius="full"
                        bg="bg.brandSubtle"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        color="brand.primary"
                        animate={{ rotate: [0, -12, 12, -8, 8, 0] }}
                        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <Wrench size={44} strokeWidth={1.75} />
                    </MotionBox>
                </Flex>

                {/* Tagline */}
                <Flex align="center" justify="center" gap="2" mb="3">
                    <Sparkles size={14} color="var(--chakra-colors-brand-primary)" />
                    <Text
                        fontSize="xs"
                        fontWeight="700"
                        letterSpacing="label"
                        textTransform="uppercase"
                        color="text.brand"
                        fontFamily="ui"
                    >
                        {MAINTENANCE_CONTENT.tagline}
                    </Text>
                </Flex>

                {/* Title */}
                <Text
                    fontSize={{ base: "2xl", md: "4xl" }}
                    fontWeight="700"
                    color="text.primary"
                    fontFamily="heading"
                    letterSpacing="tight"
                    lineHeight="tight"
                    mb="4"
                >
                    {MAINTENANCE_CONTENT.title}
                </Text>

                {/* Message */}
                <Text
                    fontSize={{ base: "sm", md: "md" }}
                    color="text.secondary"
                    fontFamily="body"
                    lineHeight="relaxed"
                    maxW="560px"
                    mx="auto"
                    mb="8"
                >
                    {MAINTENANCE_CONTENT.message}
                </Text>

                {/* Countdown */}
                {estimatedEndTime && !countdown.isComplete && (
                    <Flex justify="center" gap={{ base: "2", md: "3" }} mb="8" flexWrap="wrap">
                        <CountdownUnit value={countdown.days} label="Days" />
                        <CountdownUnit value={countdown.hours} label="Hours" />
                        <CountdownUnit value={countdown.minutes} label="Minutes" />
                        <CountdownUnit value={countdown.seconds} label="Seconds" />
                    </Flex>
                )}

                {/* Highlights */}
                <SimpleGrid columns={{ base: 1, sm: 3 }} gap="3" mb="8">
                    {MAINTENANCE_CONTENT.highlights.map((item) => (
                        <Flex
                            key={item.id}
                            align="center"
                            gap="2"
                            bg="bg.card"
                            border="1px solid"
                            borderColor="border.default"
                            borderRadius="md"
                            px="3"
                            py="2.5"
                        >
                            <Box
                                as="span"
                                w="6px"
                                h="6px"
                                borderRadius="full"
                                bg="brand.primary"
                                flexShrink={0}
                            />
                            <Text fontSize="xs" color="text.secondary" fontFamily="body" textAlign="left">
                                {item.label}
                            </Text>
                        </Flex>
                    ))}
                </SimpleGrid>

                {/* Retry */}
                <Flex justify="center" mb="10">
                    <Flex
                        as="button"
                        onClick={() => !isFetching && refetch()}
                        align="center"
                        gap="2"
                        bg={isFetching ? "button.disabled" : "button.primary"}
                        color="white"
                        fontFamily="ui"
                        fontWeight="600"
                        fontSize="sm"
                        px="6"
                        py="2.5"
                        borderRadius="full"
                        _hover={isFetching ? undefined : { bg: "button.primaryHover" }}
                        cursor={isFetching ? "not-allowed" : "pointer"}
                        transition="background 0.15s"
                    >
                        <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
                        {isFetching ? "Checking..." : "Check Again"}
                    </Flex>
                </Flex>

                {/* Dev/QA bypass */}
                <Flex justify="center" mb="10">
                    <Flex
                        align="center"
                        gap="2"
                        w="full"
                        maxW="360px"
                    >
                        <Flex
                            align="center"
                            flex="1"
                            gap="2"
                            border="1px solid"
                            borderColor={bypassError ? "state.error" : "border.default"}
                            borderRadius="full"
                            px="4"
                            py="2"
                            bg="bg.card"
                        >
                            <Lock size={14} color="var(--chakra-colors-text-muted)" />
                            <Input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleUnlock()}
                                placeholder="Access password"
                                border="none"
                                outline="none"
                                bg="transparent"
                                p="0"
                                h="auto"
                                fontSize="xs"
                                fontFamily="body"
                                color="text.primary"
                                _placeholder={{ color: "text.placeholder" }}
                                _focus={{ boxShadow: "none" }}
                            />
                        </Flex>
                        <Flex
                            as="button"
                            onClick={handleUnlock}
                            align="center"
                            justify="center"
                            bg="button.primary"
                            color="white"
                            fontFamily="ui"
                            fontWeight="600"
                            fontSize="xs"
                            px="4"
                            py="2.5"
                            borderRadius="full"
                            cursor="pointer"
                            _hover={{ bg: "button.primaryHover" }}
                            transition="background 0.15s"
                            flexShrink={0}
                        >
                            Unlock
                        </Flex>
                    </Flex>
                </Flex>

                {/* Contact footer */}
                <Box
                    p={{ base: "4", md: "5" }}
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
                        mb="2"
                    >
                        Need help in the meantime?
                    </Text>
                    <Flex justify="center" gap={{ base: "3", md: "6" }} flexWrap="wrap">
                        <Flex align="center" gap="2">
                            <Mail size={14} color="var(--chakra-colors-brand-primary)" />
                            <Link
                                href={`mailto:${MAINTENANCE_CONTENT.contactEmail}`}
                                color="brand.primary"
                                fontWeight="600"
                                fontSize="xs"
                                fontFamily="body"
                                textDecoration="none"
                            >
                                {MAINTENANCE_CONTENT.contactEmail}
                            </Link>
                        </Flex>
                        <Flex align="center" gap="2">
                            <Phone size={14} color="var(--chakra-colors-brand-primary)" />
                            <Link
                                href={`tel:${MAINTENANCE_CONTENT.contactPhone}`}
                                color="brand.primary"
                                fontWeight="600"
                                fontSize="xs"
                                fontFamily="body"
                                textDecoration="none"
                            >
                                {MAINTENANCE_CONTENT.contactPhone}
                            </Link>
                        </Flex>
                    </Flex>
                </Box>
            </Box>
        </Box>
    );
}
