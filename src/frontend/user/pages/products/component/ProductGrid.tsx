"use client"

import { memo } from "react"
import { useRouter } from "next/navigation"
import { Box, SimpleGrid, Skeleton, Text } from "@chakra-ui/react"
import { CardGlass } from "@/frontend/both/component/card/productCard/ProductCard2"
import { resolveImage } from "@/frontend/user/utils/image/ResolveImage"
import type { ProductItem } from "../type/Products"
import { formatINR } from "@/frontend/user/utils/format/formatINR"


function getOrderedImageUrls(p: ProductItem): string[] {
    const images = p.images ?? []
    console.log(images,'imagesinrender')
    return [...images]
        .filter(img => img.type === "image")
        .sort((a, b) => Number(a.displayOrder) - Number(b.displayOrder))
        .map(img => resolveImage(img.imgPath))
        .filter((url): url is string => Boolean(url))
}

interface ProductGridProps {
    products: ProductItem[]
    isLoading?: boolean
    isFetchingMore?: boolean
    totalCount?: number
}

const SkeletonGrid = ({ count = 8 }: { count?: number }) => (
    <SimpleGrid columns={{ base: 2, md: 2, lg: 3, xl: 4 }} gap={{ base: 2, md: 4 }}>
        {Array.from({ length: count }).map((_, i) => (
            <Skeleton key={i} h={{ base: "260px", md: "320px" }} borderRadius="xl" />
        ))}
    </SimpleGrid>
)

export const ProductGrid = memo(function ProductGrid({
    products,
    isLoading = false,
    isFetchingMore = false,
    totalCount,
}: ProductGridProps) {
    const router = useRouter();

    console.log(products,'products');

    return (
        <Box flex={1} minW={0}>
            {!isLoading && (
                <Text fontSize="xs" color="text.muted" mb={2} fontFamily="body">
                    {totalCount ?? products.length} designs
                </Text>
            )}

            {isLoading ? (
                <SkeletonGrid />
            ) : products.length === 0 ? (
                <Box py={16} textAlign="center">
                    <Text fontSize="sm" color="text.muted" fontFamily="body">
                        No products found for the selected filters.
                    </Text>
                </Box>
            ) : (
                <>
                    <SimpleGrid columns={{ base: 2, md: 2, lg: 3, xl: 4 }} gap={{ base: 2, md: 4 }}>
                        {products.map((p) => {
                            const rate = Number(p.rate);
                            const discount = Number(p.discount)
                            // finalAmount is the live-computed price (weight/rate/wastage/MC);
                            // fall back to the legacy rate/discount math only if it's absent.
                            const price =
                                p.finalAmount != null
                                    ? Number(p.finalAmount)
                                    : discount > 0
                                        ? rate - (discount * rate) / 100
                                        : rate
                            return (
                                <CardGlass
                                    key={p.sno}
                                    tagNo={p.tagNo}
                                    category={p.subItemName}
                                    name={p.itemName}
                                    price={formatINR(price)}
                                    originalPrice={discount > 0 ? formatINR(rate) : undefined}
                                    discount={discount > 0 ? `${discount}% OFF` : undefined}
                                    images={getOrderedImageUrls(p)}
                                    onClick={() =>
                                        router.push(`products/detail?tagNo=${p.tagNo}`)
                                    }
                                />
                            );
                        })}
                    </SimpleGrid>
                    {isFetchingMore && (
                        <Box mt={{ base: 2, md: 4 }}>
                            <SkeletonGrid count={4} />
                        </Box>
                    )}
                </>
            )}
        </Box>
    )
})
