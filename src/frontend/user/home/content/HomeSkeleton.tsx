"use client";
import { Box, Flex, Skeleton, SkeletonCircle } from "@chakra-ui/react";

function SliderSkeleton() {
  return (
    <Skeleton
      css={{
        width: "100%",
        aspectRatio: { base: "4/3", md: "16/6" },
        borderRadius: "0",
      }}
    />
  );
}

function CategorySkeleton() {
  return (
    <Box css={{ width: "100%", px: 4, py: 6 }}>
      <Skeleton css={{ height: "24px", width: "160px", mb: 4, mx: "auto" }} />
      <Flex css={{ gap: 4, overflowX: "hidden", justifyContent: "center" }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Flex
            key={i}
            css={{ flexDirection: "column", alignItems: "center", gap: 2 }}
          >
            <SkeletonCircle css={{ width: "80px", height: "80px" }} />
            <Skeleton css={{ height: "14px", width: "64px" }} />
          </Flex>
        ))}
      </Flex>
    </Box>
  );
}

function GridSkeleton() {
  return (
    <Box css={{ width: "100%", px: 4, py: 6 }}>
      <Skeleton css={{ height: "24px", width: "160px", mb: 4 }} />
      <Flex css={{ gap: 3 }}>
        <Skeleton css={{ flex: 2, height: "240px", borderRadius: "8px" }} />
        <Flex css={{ flex: 1, flexDirection: "column", gap: 3 }}>
          <Skeleton css={{ flex: 1, height: "114px", borderRadius: "8px" }} />
          <Skeleton css={{ flex: 1, height: "114px", borderRadius: "8px" }} />
        </Flex>
      </Flex>
    </Box>
  );
}

export default function HomeSkeleton() {
  return (
    <Box
      as="section"
      css={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <SliderSkeleton />
      <CategorySkeleton />
      <GridSkeleton />
    </Box>
  );
}
