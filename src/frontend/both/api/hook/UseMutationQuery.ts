import {
    useMutation,
    UseMutationOptions,
    useQueryClient,
    QueryKey,
} from "@tanstack/react-query";
import { ApiResponse } from "../Response/ApiResponse";

export function useApiMutation<TData, TVariables>(
    mutationFn: (variables: TVariables) => Promise<ApiResponse<TData>>,
   options?: Omit<
    UseMutationOptions<ApiResponse<TData>, Error, TVariables>,
    "mutationFn"
> & {
    invalidateKeys?: QueryKey[];
}
) {
    const queryClient = useQueryClient();
    const { invalidateKeys, onSuccess, ...restOptions } = options ?? {};

    return useMutation({
        mutationFn,
        ...restOptions,
        onSuccess: (data, variables, context, mutation) => {
            if (invalidateKeys?.length) {
                invalidateKeys.forEach((key) =>
                    queryClient.invalidateQueries({ queryKey: key })
                );
            }
            onSuccess?.(data, variables, context, mutation);
        },
    });
}