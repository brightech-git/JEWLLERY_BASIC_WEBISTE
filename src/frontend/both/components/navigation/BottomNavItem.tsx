"use client";

import React from "react";
import { Box, Text, chakra } from "@chakra-ui/react";
import type { BottomNavItemProps } from "./types";

const NavButton = chakra("button");

function BottomNavItemImpl({ item, isActive, onSelect }: BottomNavItemProps) {
    const Icon = item.icon;

    const handleClick = () => onSelect(item);

    return (
        <NavButton
            type="button"
            role="link"
            aria-current={isActive ? "page" : undefined}
            aria-label={item.ariaLabel ?? item.label}
            disabled={item.disabled}
            onClick={handleClick}
            position="relative"
            flex="1"
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap="1"
            minW="44px"
            minH="44px"
            py="2"
            px="1"
            bg="transparent"
            border="none"
            cursor={item.disabled ? "not-allowed" : "pointer"}
            opacity={item.disabled ? 0.4 : 1}
            outline="none"
            borderRadius="lg"
            _focusVisible={{
                outline: "2px solid",
                outlineColor: "colorPalette.focusRing",
                outlineOffset: "2px",
            }}
        >
            {/* Icon capsule — only this small centered shape carries the fill + radius */}
            <Box
                position="relative"
                overflow="hidden"
                borderRadius="lg"
                w="42px"
                h="26px"
                display="flex"
                alignItems="center"
                justifyContent="center"
            >
                {/* Active fill — animates height 0% -> 100%, top-anchored so it grows top-to-bottom */}
                <Box
                    position="absolute"
                    top="0"
                    left="0"
                    right="0"
                    height={isActive ? "100%" : "0%"}
                    bg="colorPalette.solid"
                    zIndex={0}
                    transition="height 0.38s cubic-bezier(0.4, 0, 0.2, 1)"
                    pointerEvents="none"
                />

                <Box
                    position="relative"
                    zIndex={1}
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                    color={isActive ? "colorPalette.contrast" : "fg.muted"}
                    transition="color 0.32s cubic-bezier(0.4, 0, 0.2, 1), transform 0.32s cubic-bezier(0.4, 0, 0.2, 1)"
                    transform={isActive ? "scale(1.03)" : "scale(1)"}
                >
                    <Icon size={20} strokeWidth={isActive ? 2.25 : 2} />
                </Box>
            </Box>

            <Text
                fontSize="10px"
                lineHeight="1"
                fontWeight={isActive ? "semibold" : "medium"}
                color={isActive ? "colorPalette.fg" : "fg.muted"}
                transition="color 0.32s cubic-bezier(0.4, 0, 0.2, 1)"
            >
                {item.label}
            </Text>
        </NavButton>
    );
}

export const BottomNavItem = React.memo(BottomNavItemImpl);
