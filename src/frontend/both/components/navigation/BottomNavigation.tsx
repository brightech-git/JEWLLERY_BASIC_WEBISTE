"use client";

import React, { useMemo } from "react";
import { Box } from "@chakra-ui/react";
import { BottomNavItem } from "./BottomNavItem";
import { useBottomNavigation } from "./hooks/useBottomNavigation";
import { BOTTOM_NAV_ITEMS } from "./navigation.config";
import type { BottomNavigationProps } from "./types";

function BottomNavigationImpl({
    items = BOTTOM_NAV_ITEMS,
    colorPalette = "gold",
    onNavigate,
    className,
}: BottomNavigationProps) {
    const { activeId, navigate } = useBottomNavigation({
        items,
        onNavigate,
    });

    const navItems = useMemo(
        () =>
            items.map((item) => (
                <BottomNavItem
                    key={item.id}
                    item={item}
                    isActive={item.id === activeId}
                    onSelect={navigate}
                />
            )),
        [items, activeId, navigate]
    );

    return (
        <Box
            as="nav"
            aria-label="Primary"
            colorPalette={colorPalette}
            className={className}
            position="fixed"
            insetX="0"
            bottom="0"
            zIndex="dropdown"
            display={{ base: "block", lg: "none" }}
            pb="env(safe-area-inset-bottom)"
        >
            <Box
                display="flex"
                alignItems="stretch"
                justifyContent="space-between"
                bg="bg.card/85"
                backdropFilter="blur(16px)"
                borderTopRadius="2xl"
                borderTop="1px solid"
                borderColor="border.default"
                boxShadow="xl"
                px="2"
                pt="1"
            >
                {navItems}
            </Box>
        </Box>
    );
}

export const BottomNavigation = React.memo(BottomNavigationImpl);
