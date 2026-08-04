"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";

function makeQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                gcTime: 1000 * 60 * 10,
                staleTime: 1000 * 60 * 5,
                refetchOnWindowFocus: false,
                retry: 1,
            },
        },
    });
}

export default function QueryProvider({ children }: { children: ReactNode }) {
    // useState factory ensures one stable QueryClient per mount — never recreated on re-render
    const [queryClient] = useState(makeQueryClient);

    return (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    );
}
