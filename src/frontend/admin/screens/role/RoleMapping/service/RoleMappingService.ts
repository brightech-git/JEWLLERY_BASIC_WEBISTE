import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { ApiRequest } from "@/frontend/admin/service/ApiService";

export interface RoleMapping {
  id: number;
  userId: number;
  roleId: number;
  userName?: string;
  roleName?: string;
}

export interface RoleMappingDto {
  userId: string;
  roleId: string;
}

export const RoleMappingService = {
  getAll:  ()                              => ApiRequest<RoleMapping[]>(() => globalApi.get("/rolemapping")),
  create:  (data: RoleMappingDto)          => ApiRequest<RoleMapping>( () => globalApi.post("/rolemapping", data)),
  update:  (id: number, data: RoleMappingDto) => ApiRequest<RoleMapping>(() => globalApi.put(`/rolemapping/${id}`, data)),
  remove:  (id: number)                    => ApiRequest<void>(         () => globalApi.delete(`/rolemapping/${id}`)),
};
