import { UserAxios } from "@/frontend/both/api/UserAxoisInstance"
import { ApiRequest } from "@/frontend/both/api/Service/ApiService"
import type { NavItem } from "../type/Header"
import { NAV_API_URL } from "../constant/Header"

const HeaderService = {
    getNavItems: () =>
        ApiRequest<NavItem[]>(() => UserAxios.get(NAV_API_URL)),
}

export default HeaderService
