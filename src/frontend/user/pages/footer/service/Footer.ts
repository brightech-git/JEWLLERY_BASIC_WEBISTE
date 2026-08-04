import { UserAxios } from "@/frontend/both/api/UserAxoisInstance";
import { ApiRequest } from "@/frontend/both/api/Service/ApiService";
import type { FooterResponse } from "../type/Footer";

const FooterService = {
    getFooterSections: () =>
        ApiRequest<FooterResponse[]>(() => UserAxios.get("/footer")),
};

export default FooterService;
