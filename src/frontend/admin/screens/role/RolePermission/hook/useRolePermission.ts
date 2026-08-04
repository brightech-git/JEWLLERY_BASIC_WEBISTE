import { useApiQuery } from "@/frontend/admin/hooks/query/UseApiQuery";
import { useApiMutation } from "@/frontend/admin/hooks/query/UseMutationQuery";
import {
  ModuleService, SubModuleService, ContentService, PermDto,
} from "@/frontend/admin/screens/role/RolePermission/service/RolePermissionService";

const MOD_KEY = ["modules"] as const;
const SUB_KEY = ["subModules"] as const;
const CON_KEY = ["contents"] as const;
const VIEW_KEY = ["moduleList"] as const;

export const useModules = () => ({
  getAll: useApiQuery(MOD_KEY, ModuleService.getAll),
  getList: useApiQuery(VIEW_KEY, ModuleService.getList),
  create: useApiMutation(ModuleService.create, { invalidateKeys: [MOD_KEY, VIEW_KEY] }),
  update: useApiMutation((p: { id: number; data: PermDto }) => ModuleService.update(p.id, p.data), { invalidateKeys: [MOD_KEY, VIEW_KEY] }),
  remove: useApiMutation(ModuleService.remove, { invalidateKeys: [MOD_KEY, VIEW_KEY] }),
});

export const useSubModules = (parentId: number | null) => ({
  getAll: useApiQuery([...SUB_KEY, parentId], () => SubModuleService.getAll(parentId!), { enabled: !!parentId }),
  create: useApiMutation((data: PermDto) => SubModuleService.create(parentId!, data), { invalidateKeys: [SUB_KEY] }),
  update: useApiMutation((p: { id: number; data: PermDto }) => SubModuleService.update(p.id, p.data), { invalidateKeys: [SUB_KEY] }),
  remove: useApiMutation(SubModuleService.remove, { invalidateKeys: [SUB_KEY] }),
});

export const useContents = (moduleId: number | null, subModuleId: number | null) => ({
  getByModule: useApiQuery([...CON_KEY, "module", moduleId], () => ContentService.getByModule(moduleId!), { enabled: !!moduleId }),
  getBySubModule: useApiQuery([...CON_KEY, "sub", subModuleId], () => ContentService.getBySubModule(subModuleId!), { enabled: !!subModuleId }),
  createUnderModule: useApiMutation((data: PermDto) => ContentService.createUnderModule(moduleId!, data), { invalidateKeys: [CON_KEY] }),
  createUnderSubModule: useApiMutation((data: PermDto) => ContentService.createUnderSubModule(subModuleId!, data), { invalidateKeys: [CON_KEY] }),
  update: useApiMutation((p: { id: number; data: PermDto }) => ContentService.update(p.id, p.data), { invalidateKeys: [CON_KEY] }),
  remove: useApiMutation(ContentService.remove, { invalidateKeys: [CON_KEY] }),
});
