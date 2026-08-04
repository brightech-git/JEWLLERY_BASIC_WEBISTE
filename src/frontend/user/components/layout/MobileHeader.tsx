"use client";

import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import { Box, Flex, HStack, Icon, Text } from "@chakra-ui/react";
import { LuArrowLeft, LuHeart } from "react-icons/lu";
import { RootState } from "@/frontend/both/store/store";

export interface MobileHeaderProps {
    /** Show the back chevron on the left. Defaults to `router.back()` unless `onBack` is given. */
    back?: boolean;
    onBack?: () => void;
    title: string;
    /** Right-side icon toggles */
    wishlist?: boolean;
}

const BadgeDot = ({ count }: { count: number }) => {
    if (!count) return null;
    return (
        <Box
            position="absolute"
            top="-2px"
            right="-2px"
            minW="15px"
            h="15px"
            px="3px"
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
    );
};

export function MobileHeader({
    back = false,
    onBack,
    title,
    wishlist = false,
}: MobileHeaderProps) {
    const router = useRouter();
    const wishlistCount = useSelector((s: RootState) => s.wishlist?.items?.length ?? 0);

    const handleBack = () => {
        if (onBack) return onBack();
        router.back();
    };

    return (
        <Flex
            as="header"
            position="fixed"
            width={"full"}
            top={0}
            zIndex="max"
            align="center"
            justify="space-between"
            gap={2}
            h="16"

            px={3}
            bg="bg.card"
            borderBottom="1px solid"
            borderColor="border.default"
        >
            <HStack gap={2} flex={1} minW={0}>
                {back && (
                    <Box
                        as="button"
                        aria-label="Go back"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        w="32px"
                        h="32px"
                        borderRadius="full"
                        color="text.primary"
                        flexShrink={0}
                        _hover={{ bg: "bg.brandSubtle" }}
                        transition="background 0.15s"
                        onClick={handleBack}
                    >
                        <Icon as={LuArrowLeft} boxSize={5} />
                    </Box>
                )}
                <Text
                    fontSize="md"
                    fontWeight="700"
                    color="text.primary"
                    fontFamily="heading"
                    lineClamp={1}
                >
                    {title}
                </Text>
            </HStack>

            <HStack gap={1} flexShrink={0}>
                {wishlist && (
                    <Box
                        as="button"
                        aria-label="Wishlist"
                        position="relative"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        w="36px"
                        h="36px"
                        borderRadius="full"
                        color="text.secondary"
                        _hover={{ bg: "bg.brandSubtle", color: "text.brand" }}
                        transition="all 0.15s"
                        onClick={() => router.push("/wishlist")}
                    >
                        <Icon as={LuHeart} boxSize={5} />
                        <BadgeDot count={wishlistCount} />
                    </Box>
                )}
            </HStack>
        </Flex>
    );
}
