import { useApiQuery } from "@/frontend/both/api/hook/UseApiQuery";
import FooterService from "../service/Footer";

const TEN_MINUTES = 1000 * 60 * 10;

export const useFooterSections = () =>
    useApiQuery(
        ["footer-sections"] as const,
        () => FooterService.getFooterSections(),
        { staleTime: TEN_MINUTES }
    );
