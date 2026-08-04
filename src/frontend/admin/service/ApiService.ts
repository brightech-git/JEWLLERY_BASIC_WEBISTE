
import { ApiResponse } from "../Response/ApiResponse"


export const ApiRequest = async<T>(
    fn: () => Promise<{ data: ApiResponse<T> }>
): Promise<ApiResponse<T>> => {
    try {
        return (await fn()).data;
    } catch (err: any) {
        throw new Error(
    err.response?.data?.message ||
    err.message
    );
    }
};