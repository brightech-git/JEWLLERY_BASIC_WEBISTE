import { useApiQuery } from "@/frontend/both/api/hook/UseApiQuery";
import ProductDetailService from "../service/ProductDetail";

export const useGetProductDetail = (tagNo?: string | number | null) =>
    useApiQuery(
        ["product-detail", tagNo] as const,
        () => ProductDetailService.getByTagNo(tagNo as string | number),
        { enabled: tagNo !== undefined && tagNo !== null && tagNo !== "" }
    );
