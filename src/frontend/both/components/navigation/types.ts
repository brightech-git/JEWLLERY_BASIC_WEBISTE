import type { LucideIcon } from "lucide-react";

export interface NavItem {
    id: string;
    label: string;
    icon: LucideIcon;
    href: string;
    ariaLabel?: string;
    disabled?: boolean;
}

export interface BottomNavigationProps {
    /** Nav items to render. Defaults to BOTTOM_NAV_ITEMS from navigation.config. */
    items?: NavItem[];
    /** Chakra colorPalette used for the active-item accent. */
    colorPalette?: string;
    /** Called after navigation is triggered for an item. */
    onNavigate?: (item: NavItem) => void;
    className?: string;
}

export interface BottomNavItemProps {
    item: NavItem;
    isActive: boolean;
    onSelect: (item: NavItem) => void;
}
