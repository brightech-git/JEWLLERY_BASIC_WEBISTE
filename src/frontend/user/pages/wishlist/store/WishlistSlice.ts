import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { WishlistItem } from "../type/Wishlist";

interface WishlistState {
    items: WishlistItem[];
}

const initialState: WishlistState = {
    items: [],
};

const WishlistSlice = createSlice({
    name: "wishlist",
    initialState,

    reducers: {
        addWishlistItem: (state, action: PayloadAction<WishlistItem>) => {
            const tagNo = String(action.payload.tagNo);
            if (!state.items.some((item) => item.tagNo === tagNo)) {
                state.items.push({ ...action.payload, tagNo });
            }
        },

        removeWishlistItem: (state, action: PayloadAction<string | number>) => {
            const tagNo = String(action.payload);
            state.items = state.items.filter((item) => item.tagNo !== tagNo);
        },

        clearWishlist: (state) => {
            state.items = [];
        },
    },
});

export const {
    addWishlistItem,
    removeWishlistItem,
    clearWishlist,
} = WishlistSlice.actions;

export default WishlistSlice.reducer;
