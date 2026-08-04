import { useApiQuery } from "@/frontend/admin/hooks/query/UseApiQuery";
import { useApiMutation } from "@/frontend/admin/hooks/query/UseMutationQuery";
import { RoleMasterService, RoleMasterDto } from "@/frontend/admin/screens/role/RoleMaster/service/RoleMasterService";

const KEY = ["roleMaster"] as const;

export const useRoleMaster = () => ({
  getRoles: useApiQuery(KEY, RoleMasterService.getAll),
  createRole: useApiMutation(RoleMasterService.create, { invalidateKeys: [KEY] }),
  updateRole: useApiMutation((p: { id: number; data: RoleMasterDto }) => RoleMasterService.update(p.id, p.data), { invalidateKeys: [KEY] }),
  deleteRole: useApiMutation(RoleMasterService.remove, { invalidateKeys: [KEY] }),
});
