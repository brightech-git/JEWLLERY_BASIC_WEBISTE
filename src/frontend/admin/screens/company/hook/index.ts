import { useApiQuery } from "@/frontend/admin/hooks/query/UseApiQuery";
import { useApiMutation } from "@/frontend/admin/hooks/query/UseMutationQuery";
import { companyService } from "../service/companyService";
import { CompanyRequest, CompanyResponse, CompanyLogoRequest } from "../type/Company";

const KEYS = {
    all:  ["company"] as const,
    byId: (id: number) => ["company", id] as const,
};

export const useGetAllCompanies = () =>
    useApiQuery(KEYS.all, companyService.getAll);

export const useGetCompanyById = (id: number) =>
    useApiQuery(KEYS.byId(id), () => companyService.getById(id), {
        enabled: !!id,
    });

export const useCreateCompany = () =>
    useApiMutation<CompanyResponse, CompanyRequest>(
        companyService.create,
        { invalidateKeys: [KEYS.all] },
    );

export const useUploadCompanyLogo = () =>
    useApiMutation<CompanyResponse, CompanyLogoRequest>(
        companyService.uploadLogo,
        { invalidateKeys: [KEYS.all] },
    );

export const useUpdateCompany = () =>
    useApiMutation<CompanyResponse, { id: number; payload: CompanyRequest }>(
        ({ id, payload }) => companyService.update(id, payload),
        { invalidateKeys: [KEYS.all] },
    );

export const useDeleteCompany = () =>
    useApiMutation<void, number>(
        companyService.remove,
        { invalidateKeys: [KEYS.all] },
    );
