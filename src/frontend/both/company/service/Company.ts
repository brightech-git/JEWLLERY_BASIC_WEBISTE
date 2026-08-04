import { UserAxios } from "@/frontend/both/api/UserAxoisInstance";
import { ApiRequest } from "@/frontend/both/api/Service/ApiService";
import type { CompanyRequest } from "../type/Company";

const CompanyService = {
    getCompany: () =>
        ApiRequest<CompanyRequest>(() => UserAxios.get("/company/1")),
};

export default CompanyService;
