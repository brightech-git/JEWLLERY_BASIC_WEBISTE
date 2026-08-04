"use client";

import { Box, Grid, HStack, VStack, Skeleton, SkeletonCircle } from "@chakra-ui/react";

function WishlistCardSkeleton() {
    return (
        <Box bg="bg.card" overflow="hidden">
            <Skeleton w="full" css={{ aspectRatio: "1 / 1" }} />
            <VStack gap={3} p={2} align="stretch">
                <Skeleton height="12px" width="80%" borderRadius="4px" />
                <Skeleton height="18px" width="60%" borderRadius="4px" />
                <Skeleton height="32px" width="100%" borderRadius="lg" />
            </VStack>
        </Box>
    );
}

export function WishlistSkeleton() {
    return (
        <VStack align="stretch" gap={8}>
            <HStack gap={2}>
                <SkeletonCircle boxSize={5} />
                <Skeleton height="28px" width="180px" borderRadius="4px" />
            </HStack>
            <Grid
                templateColumns={{
                    base: "repeat(2, 1fr)",
                    md: "repeat(3, 1fr)",
                    lg: "repeat(4, 1fr)",
                    xl: "repeat(5, 1fr)",
                }}
                gap={4}
            >
                {Array.from({ length: 10 }).map((_, i) => (
                    <WishlistCardSkeleton key={i} />
                ))}
            </Grid>
        </VStack>
    );
}
