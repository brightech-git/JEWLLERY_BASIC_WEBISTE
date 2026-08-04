import { useApiQuery } from "@/frontend/both/api/hook/UseApiQuery";
import CompanyService from "../service/Company";

const TEN_MINUTES = 1000 * 60 * 10;

export const useCompany = () =>
    useApiQuery(
        ["company"] as const,
        () => CompanyService.getCompany(),
        { staleTime: TEN_MINUTES }
    );
