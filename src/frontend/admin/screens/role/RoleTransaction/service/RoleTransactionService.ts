import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { ApiRequest } from "@/frontend/admin/service/ApiService";

export interface RoleTransaction {
  sno: number;
  roleId: number;
  roleName: string;
  moduleId: number;
  moduleName: string;
  subModuleId?: number;
  subModuleName?: string;
  contentId: number;
  contentName: string;
  active: boolean;
}

export interface RoleTransactionDto {

  roleId: number;
  roleName: string | null;
  moduleId: number | null;
  moduleName?: string | null;
  subModuleId?: number | null;
  subModuleName?: string| null;
  contentId: number| null;
  contentName: string;
  active: boolean;
} 

export const RoleTransactionService = {
  getAll:           ()             => ApiRequest<RoleTransaction[]>(  () => globalApi.get("/roletran")),
  getByRoleId:      (roleId: number) => ApiRequest<RoleTransaction[]>(() => globalApi.get(`/roletran/role/${roleId}`)),
  saveBulk:         (data: RoleTransactionDto[]) => ApiRequest<RoleTransaction[]>(() => globalApi.post("/roletran/insert", data)
  ),
  remove:           (sno: number)  => ApiRequest<void>(               () => globalApi.delete(`/roletran/${sno}`)),
  toggle:           (sno: number)  => ApiRequest<void>(               () => globalApi.put(`/roletran/${sno}/toggle`, {})),
};
