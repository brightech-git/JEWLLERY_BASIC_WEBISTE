"use client";

import { Provider as ReduxProvider} from "react-redux";
import { Provider as ChakraProvider} from "../../components/ui/provider";
import QueryProvider from "../tanstack/ReactQueryProvider";
import { store, persistor } from "@/frontend/admin/store/store";
import { PersistGate } from "redux-persist/integration/react";


// A visible (not null) loading fallback so that if session rehydration ever
// hangs again, it's obvious ("stuck on this spinner") instead of looking
// like a blank/broken white page.
const PersistLoading = () => (
    <div
        style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#0f172a",
            color: "#cbd5e1",
            fontFamily: "system-ui, sans-serif",
            fontSize: 13,
        }}
    >
        Loading admin session…
    </div>
);

export default function AllProviders({ children }: { children: React.ReactNode }) {
    return (
        <ReduxProvider store={store}>
            <PersistGate loading={<PersistLoading />} persistor={persistor}>
                <ChakraProvider>
                    <QueryProvider>
                        {children}
                    </QueryProvider>
                </ChakraProvider>
            </PersistGate>
        </ReduxProvider>
    )
}