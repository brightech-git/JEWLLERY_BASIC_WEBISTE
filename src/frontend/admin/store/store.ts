import { configureStore, combineReducers } from "@reduxjs/toolkit";

import storage from "redux-persist/lib/storage/session";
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

import authReducer from "./slices/authSlice";

const rootReducer = combineReducers({
    auth: authReducer,
});

const persistConfig = {
    // Bumped so any stale/incompatible session-storage entry from earlier
    // testing (before the admin panel's schema stabilized) is ignored
    // instead of silently corrupting rehydration and leaving the app stuck
    // showing nothing (PersistGate never resolves -> blank white screen).
    key: "admin_root_v2",
    storage,
    whitelist: ["auth"],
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