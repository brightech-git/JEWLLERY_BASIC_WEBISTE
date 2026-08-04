// Wishlist is stored entirely client-side (localStorage via redux-persist).
// No backend/API and no login is required to use it.
export interface WishlistItem {
    tagNo: string;
    name: string;
    image: string;
    price?: string | number;
    originalPrice?: string | number;
    discount?: string | number;
    addedAt: number;
}

export type WishlistResponse = WishlistItem[];
