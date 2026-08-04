"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";

export default function QueryProvider({ children }: { children: ReactNode }) {
    

    const queryClient = new QueryClient({
        defaultOptions :{
            queries :{
                gcTime:1000 * 60 * 5,
                staleTime : 1000 * 60 * 5,
                refetchOnWindowFocus: false,
                retry: 1,
            }
        }
    })

    return (
        <QueryClientProvider client={queryClient} >
        { children }
        </QueryClientProvider>
    );
}
