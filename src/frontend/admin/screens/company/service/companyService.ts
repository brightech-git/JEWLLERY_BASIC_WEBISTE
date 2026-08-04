import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { ApiRequest } from "@/frontend/admin/service/ApiService";
import { ApiResponse } from "@/frontend/admin/Response/ApiResponse";
import { CompanyRequest, CompanyResponse, CompanyLogoRequest } from "../type/Company";

const BASE = "/company";

export const companyService = {
    // POST  /company  — save company details (logo handled separately)
    create: (payload: CompanyRequest): Promise<ApiResponse<CompanyResponse>> =>
        ApiRequest(() => globalApi.post(BASE, payload)),

    // POST  /company/{id}/logo  — upload logo as multipart/form-data
    uploadLogo: ({ id, file }: CompanyLogoRequest): Promise<ApiResponse<CompanyResponse>> => {
        const form = new FormData();
        form.append("file", file);
        return ApiRequest(() =>
            globalApi.post(`${BASE}/${id}/logo`, form, {
                headers: { "Content-Type": "multipart/form-data" },
            })
        );
    },

    // GET   /company  — fetch all companies
    getAll: (): Promise<ApiResponse<CompanyResponse[]>> =>
        ApiRequest(() => globalApi.get(BASE)),

    // GET   /company/{id}  — fetch single company
    getById: (id: number): Promise<ApiResponse<CompanyResponse>> =>
        ApiRequest(() => globalApi.get(`${BASE}/${id}`)),

    // PUT   /company/{id}  — update company details
    update: (id: number, payload: CompanyRequest): Promise<ApiResponse<CompanyResponse>> =>
        ApiRequest(() => globalApi.put(`${BASE}/${id}`, payload)),

    // DELETE /company/{id}  — remove a company
    remove: (id: number): Promise<ApiResponse<void>> =>
        ApiRequest(() => globalApi.delete(`${BASE}/${id}`)),
};
