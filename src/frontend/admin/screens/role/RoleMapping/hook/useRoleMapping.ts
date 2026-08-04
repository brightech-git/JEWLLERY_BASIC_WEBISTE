import { useApiQuery } from "@/frontend/admin/hooks/query/UseApiQuery";
import { useApiMutation } from "@/frontend/admin/hooks/query/UseMutationQuery";
import { RoleMappingService, RoleMappingDto } from "@/frontend/admin/screens/role/RoleMapping/service/RoleMappingService";

const KEY = ["roleMapping"] as const;

export const useRoleMapping = () => ({
  getMappings: useApiQuery(KEY, RoleMappingService.getAll),
  createMapping: useApiMutation(RoleMappingService.create, { invalidateKeys: [KEY] }),
  updateMapping: useApiMutation((p: { id: number; data: RoleMappingDto }) => RoleMappingService.update(p.id, p.data), { invalidateKeys: [KEY] }),
  deleteMapping: useApiMutation(RoleMappingService.remove, { invalidateKeys: [KEY] }),
});
