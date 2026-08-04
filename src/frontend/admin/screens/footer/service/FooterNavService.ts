import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { ApiRequest } from "@/frontend/admin/service/ApiService";
import type { HeaderNode, HeaderResponse } from "@/frontend/admin/screens/header/type/Header";
import type { NavigationService } from "@/frontend/admin/screens/header/content/HeaderMaster";

export const FooterNavService: NavigationService = {
  getAll: () =>
    ApiRequest<HeaderResponse[]>(() => globalApi.get("/footer")),

  create: (data: HeaderNode) =>
    ApiRequest<HeaderResponse>(() => globalApi.post("/footer", data)),

  update: (id: number, data: HeaderNode) =>
    ApiRequest<HeaderResponse>(() => globalApi.put(`/footer/${id}`, data)),

  deleteById: (id: number) =>
    ApiRequest<void>(() => globalApi.delete(`/footer/${id}`)),
};
