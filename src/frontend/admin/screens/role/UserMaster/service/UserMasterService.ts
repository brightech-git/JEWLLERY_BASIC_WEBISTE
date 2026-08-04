import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { ApiRequest } from "@/frontend/admin/service/ApiService";

export interface AdminUser {
  name: string;
  password: string;
  active: "Y" | "N";
  id: number
  roleName: string | null
  token: string | null
}

export interface AdminUserDto {
  
  name: string;
  password: string;
  active: "Y" | "N";
}

export const UserMasterService = {
  getAll: () => ApiRequest<AdminUser[]>(() => globalApi.get("/employee")),
  create: (data: AdminUserDto) => ApiRequest<AdminUser>(() => globalApi.post("/employee/create", data)),
  update: (id: number, data: Partial<AdminUserDto>) => ApiRequest<AdminUser>(() => globalApi.put(`/employee/${id}`, data)),
  remove:  (id: number)                => ApiRequest<void>(       () => globalApi.delete(`/admin/users/${id}`)),
};
