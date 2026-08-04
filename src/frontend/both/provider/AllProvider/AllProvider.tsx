"use client";

import { Provider as ReduxProvider} from "react-redux";
import { Provider as ChakraProvider} from "../../components/ui/provider";
import QueryProvider from "../tanstack/ReactQueryProvider";
import { store ,persistor } from "@/frontend/both/store/store";
import { PersistGate } from "redux-persist/integration/react";
import { Toaster } from "../../components/ui/toaster";
import MaintenanceGate from "@/frontend/user/pages/maintenance/content/MaintenanceGate";


export default function AllProviders({ children }: { children: React.ReactNode }) {
    return (
        <ReduxProvider store={store}>
            <PersistGate loading={null} persistor={persistor}>
                <ChakraProvider>
                    <QueryProvider>
                        <MaintenanceGate>{children}</MaintenanceGate>
                        <Toaster />
                    </QueryProvider>
                </ChakraProvider>
            </PersistGate>
        </ReduxProvider>
    )
}