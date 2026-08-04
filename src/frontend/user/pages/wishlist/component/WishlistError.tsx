"use client";

import { Box, Button, Heading, Icon, Text, VStack } from "@chakra-ui/react";
import { LuServerCrash } from "react-icons/lu";

export function WishlistError({ onRetry }: { onRetry: () => void }) {
    return (
        <VStack gap={5} py={24} align="center" textAlign="center">
            <Box
                w="80px"
                h="80px"
                borderRadius="full"
                bg="bg.subtle"
                border="1px solid"
                borderColor="border.default"
                display="flex"
                alignItems="center"
                justifyContent="center"
            >
                <Icon as={LuServerCrash} boxSize={8} color="state.error" />
            </Box>
            <VStack gap={1}>
                <Heading fontFamily="display" fontSize="2xl" fontWeight="600" color="text.primary">
                    Couldn&apos;t load your wishlist
                </Heading>
                <Text fontSize="sm" color="text.muted" fontFamily="body" maxW="xs">
                    Something went wrong while fetching your wishlist. Please try again.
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
                onClick={onRetry}
            >
                Retry
            </Button>
        </VStack>
    );
}
