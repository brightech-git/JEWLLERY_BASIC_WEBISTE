import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { ApiRequest } from "@/frontend/admin/service/ApiService";
import type { HeaderNode, HeaderResponse } from "../type/Header";

export const HeaderService = {
  getAll: () =>
    ApiRequest<HeaderResponse[]>(() => globalApi.get("/header")),

  getById: (id: number) =>
    ApiRequest<HeaderResponse>(() => globalApi.get(`/header/${id}`)),

  create: (data: HeaderNode) =>
    ApiRequest<HeaderResponse>(() => globalApi.post("/header", data)),

  update: (id: number, data: HeaderNode) =>
    ApiRequest<HeaderResponse>(() => globalApi.put(`/header/${id}`, data)),

  deleteById: (id: number) =>
    ApiRequest<void>(() => globalApi.delete(`/header/${id}`)),
};
