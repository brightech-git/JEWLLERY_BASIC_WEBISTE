import { UserAxios } from "@/frontend/both/api/UserAxoisInstance";
import { ApiRequest } from "@/frontend/both/api/Service/ApiService";
import { SoftControl } from "../type/Maintenance";

const maintenanceUrl = "/softcontrol/under_main";

const Maintenance = {
    getStatus: () =>
        ApiRequest<SoftControl>(() => UserAxios.get(maintenanceUrl)),
};

export default Maintenance;
