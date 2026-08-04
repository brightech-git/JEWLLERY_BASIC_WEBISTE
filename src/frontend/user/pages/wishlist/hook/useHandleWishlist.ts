"use client";

import { useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";

import { RootState } from "@/frontend/both/store/store";
import { WishlistItem } from "../type/Wishlist";
import { addWishlistItem, removeWishlistItem, clearWishlist } from "../store/WishlistSlice";

export const useWishlistItems = () => {
    // Defensive fallback: guards against a stale/malformed persisted blob
    // (e.g. from an older app version) leaving state.wishlist.items missing.
    return useSelector((state: RootState) => state.wishlist?.items) ?? [];
};

export const useWishlistTagSet = () => {
    const wishlistItems = useWishlistItems();

    return useMemo(
        () => new Set(wishlistItems.map((item) => item.tagNo)),
        [wishlistItems]
    );
};

export const useIsInWishlist = (tagNo?: string | number) => {
    const wishlistTagSet = useWishlistTagSet();

    if (tagNo === undefined || tagNo === null || tagNo === "") return false;

    return wishlistTagSet.has(String(tagNo));
};

// snapshot is the display data captured at the moment the item is added,
// so the wishlist page can render it without any extra API calls.
export type WishlistSnapshot = Omit<WishlistItem, "tagNo" | "addedAt">;

export const useHandleWishlist = () => {
    const dispatch = useDispatch();
    const wishlistItems = useWishlistItems();

    const toggleWishlist = (tagNo?: string | number, snapshot?: WishlistSnapshot) => {
        if (tagNo === undefined || tagNo === null || tagNo === "") return;

        const key = String(tagNo);
        const existing = wishlistItems.find((item) => item.tagNo === key);

        if (existing) {
            dispatch(removeWishlistItem(key));
        } else {
            dispatch(
                addWishlistItem({
                    tagNo: key,
                    name: snapshot?.name ?? "",
                    image: snapshot?.image ?? "",
                    price: snapshot?.price ?? "",
                    originalPrice: snapshot?.originalPrice,
                    discount: snapshot?.discount,
                    addedAt: Date.now(),
                })
            );
        }
    };

    const removeFromWishlist = (tagNo: string | number) => dispatch(removeWishlistItem(String(tagNo)));

    const clearAllWishlist = () => dispatch(clearWishlist());

    return { toggleWishlist, removeFromWishlist, clearAllWishlist, isPending: false };
};
