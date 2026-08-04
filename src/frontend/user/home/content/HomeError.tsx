"use client";
import { Box, Flex, Text, Button } from "@chakra-ui/react";

export default function HomeError({ onRetry }: { onRetry?: () => void }) {
  return (
    <Box
      as="section"
      css={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Slider placeholder */}
      <Box
        css={{
          width: "100%",
          aspectRatio: { base: "4/3", md: "16/6" },
          bg: "#f5f5f5",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Flex
          css={{
            flexDirection: "column",
            alignItems: "center",
            gap: 3,
            textAlign: "center",
            px: 4,
          }}
        >
          <Text css={{ fontSize: "2xl", color: "#ccc" }}>⚠</Text>
          <Text css={{ fontSize: "sm", color: "#999", fontWeight: 500 }}>
            Failed to load banners
          </Text>
          {onRetry && (
            <Button
              size="sm"
              variant="outline"
              onClick={onRetry}
              css={{ borderColor: "#ddd", color: "#666", mt: 1 }}
            >
              Try again
            </Button>
          )}
        </Flex>
      </Box>

      {/* Category placeholder */}
      <Box css={{ width: "100%", px: 4, py: 6 }}>
        <Box
          css={{
            height: "120px",
            bg: "#f5f5f5",
            borderRadius: "8px",
          }}
        />
      </Box>

      {/* Grid placeholder */}
      <Box css={{ width: "100%", px: 4, pb: 6 }}>
        <Flex css={{ gap: 3 }}>
          <Box
            css={{ flex: 2, height: "240px", bg: "#f5f5f5", borderRadius: "8px" }}
          />
          <Flex css={{ flex: 1, flexDirection: "column", gap: 3 }}>
            <Box
              css={{ flex: 1, height: "114px", bg: "#f5f5f5", borderRadius: "8px" }}
            />
            <Box
              css={{ flex: 1, height: "114px", bg: "#f5f5f5", borderRadius: "8px" }}
            />
          </Flex>
        </Flex>
      </Box>
    </Box>
  );
}
