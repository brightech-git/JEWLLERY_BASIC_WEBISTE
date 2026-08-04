import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import { ApiResponse } from "../Response/ApiResponse";

export function useApiQuery<T>(
    queryKey: readonly unknown[],
    fn: () => Promise<ApiResponse<T>>,
    options?: Omit<
        UseQueryOptions<ApiResponse<T>>,
        "queryKey" | "queryFn"
    >
) {
    return useQuery({
        queryKey,
        queryFn: async () => {
            return fn();
        },
        ...options,
    });
}