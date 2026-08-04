import { Home, ShoppingBag, Heart } from "lucide-react";
import type { NavItem } from "./types";

// Single source of truth for the bottom navigation. Add/remove/reorder
// items here — BottomNavigation renders whatever this array contains.
// This is a view-only catalog site: no cart, no account/login.
export const BOTTOM_NAV_ITEMS: NavItem[] = [
    { id: "home", label: "Home", icon: Home, href: "/" },
    { id: "shop", label: "Shop", icon: ShoppingBag, href: "/products" },
    { id: "wishlist", label: "Wishlist", icon: Heart, href: "/wishlist" },
];
