import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { ApiRequest } from "@/frontend/admin/service/ApiService";

export interface RoleMaster {
  roleId: number;
  roleName: string;
  active: "Y" | "N";
}

export interface RoleMasterDto {
  roleName: string;
  active: "Y" | "N";
}

export const RoleMasterService = {
  getAll:    ()              => ApiRequest<RoleMaster[]>(  () => globalApi.get("/rolemaster")),
  getById:   (id: number)    => ApiRequest<RoleMaster>(    () => globalApi.get(`/rolemaster/${id}`)),
  create:    (data: RoleMasterDto)             => ApiRequest<RoleMaster>(() => globalApi.post("/rolemaster", data)),
  update:    (id: number, data: RoleMasterDto) => ApiRequest<RoleMaster>(() => globalApi.put(`/rolemaster/${id}`, data)),
  remove:    (id: number)    => ApiRequest<void>(          () => globalApi.delete(`/rolemaster/${id}`)),
};
