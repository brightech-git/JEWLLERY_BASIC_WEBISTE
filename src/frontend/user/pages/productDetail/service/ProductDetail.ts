import { UserAxios } from "@/frontend/both/api/UserAxoisInstance";
import { ApiRequest } from "@/frontend/both/api/Service/ApiService";
import type { ProductDetail } from "../type/ProductDetail";

const productUrl = "/itemtag";

const ProductDetailService = {
    getByTagNo: (tagNo: string | number) =>
        ApiRequest<ProductDetail>(
            () => UserAxios.get(`${productUrl}/${tagNo}`)
        ),
};

export default ProductDetailService;
