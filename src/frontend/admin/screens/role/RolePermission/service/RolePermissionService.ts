import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { ApiRequest } from "@/frontend/admin/service/ApiService";

export interface Module      { id: number; name: string; active?: boolean; displayOrder?: number; subModulel?: SubModule[]; moduleContent?: Content[] }
export interface SubModule   { id: number; name: string; active?: boolean; module?: { id: number; name: string }; moduleContent?: Content[] }
export interface Content     { id: number; name: string; active?: boolean; module?: { id: number; name: string }; subModule?: { id: number; name: string } }

export interface PermDto     { name: string; displayOrder?: number; active?: boolean }

export const ModuleService = {
  getAll:    ()                    => ApiRequest<Module[]>(() => globalApi.get("/module")),
  getList:   ()                    => ApiRequest<Module[]>(() => globalApi.get("/module/list")),
  create:    (data: PermDto)       => ApiRequest<Module>( () => globalApi.post("/module", data)),
  update:    (id: number, data: PermDto) => ApiRequest<Module>(() => globalApi.put(`/module/${id}`, data)),
  remove:    (id: number)          => ApiRequest<void>(   () => globalApi.delete(`/module/${id}`)),
};

export const SubModuleService = {
  getAll:    (parentId: number)            => ApiRequest<SubModule[]>(() => globalApi.get(`/submodule/${parentId}`)),
  create:    (parentId: number, data: PermDto) => ApiRequest<SubModule>(() => globalApi.post(`/submodule/${parentId}`, data)),
  update:    (id: number, data: PermDto)   => ApiRequest<SubModule>(   () => globalApi.put(`/submodule/${id}`, data)),
  remove:    (id: number)                  => ApiRequest<void>(         () => globalApi.delete(`/submodule/${id}`)),
};

export const ContentService = {
  getBySubModule: (subModuleId: number) => ApiRequest<Content[]>(() => globalApi.get(`/content/submodule/${subModuleId}`)),
  getByModule:    (moduleId: number)    => ApiRequest<Content[]>(() => globalApi.get(`/content/module/${moduleId}`)),
  createUnderModule:    (moduleId: number, data: PermDto)    => ApiRequest<Content>(() => globalApi.post(`/content/module/${moduleId}`, data)),
  createUnderSubModule: (subModuleId: number, data: PermDto) => ApiRequest<Content>(() => globalApi.post(`/content/submodule/${subModuleId}`, data)),
  update: (id: number, data: PermDto) => ApiRequest<Content>(() => globalApi.put(`/content/${id}`, data)),
  remove: (id: number)                => ApiRequest<void>(   () => globalApi.delete(`/content/${id}`)),
};
