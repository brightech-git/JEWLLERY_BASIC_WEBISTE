import { configureStore, combineReducers } from "@reduxjs/toolkit";

import storage from "redux-persist/lib/storage";
import {
    persistReducer,
    persistStore,
    FLUSH,
    REHYDRATE,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER,
} from "redux-persist";

import wishlistReducer from "../../user/pages/wishlist/store/WishlistSlice";
import locationReducer from "./location/LocationSlice";

const rootReducer = combineReducers({
    wishlist: wishlistReducer,
    location: locationReducer,
});

const persistConfig = {
    // Bumped from "root" -> "root_v2": the old persisted blob (from before
    // cart/auth were removed and the wishlist schema changed from
    // { wishlistData } to { items }) is incompatible with the current
    // reducers and was crashing on rehydrate (state.wishlist.items was
    // undefined). Using a new key means old data is simply ignored instead
    // of being merged in and corrupting the shape.
    key: "root_v2",
    storage,

    // wishlist is intentionally persisted to localStorage — there's no
    // backend wishlist and no user login, so this is the only source of truth.
    whitelist: [
        "wishlist",
        "location",
    ],
};

const persistedReducer = persistReducer(
    persistConfig,
    rootReducer
);

export const store = configureStore({
    reducer: persistedReducer,

    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [
                    FLUSH,
                    REHYDRATE,
                    PAUSE,
                    PERSIST,
                    PURGE,
                    REGISTER,
                ],
            },
        }),
});

export const persistor = persistStore(store);

export type RootState =
    ReturnType<typeof store.getState>;

export type AppDispatch =
    typeof store.dispatch;