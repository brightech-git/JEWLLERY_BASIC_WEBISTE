import { UserAxios } from "@/frontend/both/api/UserAxoisInstance";
import { ApiRequest } from "@/frontend/both/api/Service/ApiService";
import type {
    ProductFilterParams, ProductListResponse,
    FilterListResponse, FilterQueryParams,
} from "../type/Products";

const productUrl = "/itemtag";
const filterUrl = "/filters";

const Product = {
    getFilteredProducts: (params?: ProductFilterParams) =>
        ApiRequest<ProductListResponse>(
            () => { console.log(params, "params"); return UserAxios.get(productUrl, { params })}
        ),
    getFilters: (params?: FilterQueryParams) =>
        ApiRequest<FilterListResponse>(
            () => UserAxios.get(filterUrl, { params })
        ),
};

export default Product;
