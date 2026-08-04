"use client"

import { Box, Flex, Grid, Skeleton, SkeletonCircle } from "@chakra-ui/react"

function CompanyInfoSkeleton() {
    return (
        <Flex direction="column" gap={4}>
            <Skeleton css={{ width: "120px", height: "48px", borderRadius: "8px" }} />
            <Skeleton css={{ width: "160px", height: "20px", borderRadius: "4px" }} />
            <Skeleton css={{ width: "140px", height: "16px", borderRadius: "4px" }} />
            <Skeleton css={{ width: "120px", height: "16px", borderRadius: "4px" }} />
            <Flex gap={3} mt={2}>
                {Array.from({ length: 4 }).map((_, i) => (
                    <SkeletonCircle key={i} css={{ width: "36px", height: "36px" }} />
                ))}
            </Flex>
        </Flex>
    )
}

function ColumnSkeleton() {
    return (
        <Flex direction="column" gap={3}>
            <Skeleton css={{ width: "100px", height: "18px", borderRadius: "4px", marginBottom: "4px" }} />
            {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton
                    key={i}
                    css={{
                        width: `${60 + i * 8}%`,
                        height: "14px",
                        borderRadius: "4px",
                        maxWidth: "140px",
                    }}
                />
            ))}
        </Flex>
    )
}

export default function FooterSkeleton() {
    return (
        <Box
            as="footer"
            w="full"
            bg="bg.surface"
            borderTop="1px solid"
            borderColor="border.default"
            pt={{ base: 8, md: 12 }}
            pb={0}
        >
            <Box maxW="1280px" mx="auto" px={{ base: 4, md: 6, xl: 8 }}>
                {/* Desktop skeleton grid */}
                <Box display={{ base: "none", md: "block" }}>
                    <Grid
                        css={{
                            display: "grid",
                            gridTemplateColumns: "1.5fr repeat(4, 1fr)",
                            gap: "2rem",
                        }}
                    >
                        <CompanyInfoSkeleton />
                        {Array.from({ length: 4 }).map((_, i) => (
                            <ColumnSkeleton key={i} />
                        ))}
                    </Grid>
                </Box>

                {/* Mobile skeleton */}
                <Box display={{ base: "block", md: "none" }}>
                    <CompanyInfoSkeleton />
                    <Flex direction="column" gap={0} mt={8}>
                        {Array.from({ length: 4 }).map((_, i) => (
                            <Flex
                                key={i}
                                justifyContent="space-between"
                                alignItems="center"
                                py={4}
                                borderBottom="1px solid"
                                borderColor="border.default"
                            >
                                <Skeleton css={{ width: "100px", height: "16px", borderRadius: "4px" }} />
                                <Skeleton css={{ width: "16px", height: "16px", borderRadius: "4px" }} />
                            </Flex>
                        ))}
                    </Flex>
                </Box>
            </Box>

            {/* Bottom bar skeleton */}
            <Box
                mt={{ base: 8, md: 12 }}
                py={4}
                borderTop="1px solid"
                borderColor="border.default"
            >
                <Box maxW="1280px" mx="auto" px={{ base: 4, md: 6, xl: 8 }}>
                    <Flex
                        justifyContent={{ base: "center", md: "space-between" }}
                        alignItems="center"
                        direction={{ base: "column", md: "row" }}
                        gap={3}
                    >
                        <Skeleton css={{ width: "220px", height: "14px", borderRadius: "4px" }} />
                        <Flex gap={4}>
                            {Array.from({ length: 3 }).map((_, i) => (
                                <Skeleton key={i} css={{ width: "80px", height: "14px", borderRadius: "4px" }} />
                            ))}
                        </Flex>
                    </Flex>
                </Box>
            </Box>
        </Box>
    )
}
