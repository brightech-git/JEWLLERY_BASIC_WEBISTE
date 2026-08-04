import { useApiQuery } from "@/frontend/admin/hooks/query/UseApiQuery";
import { useApiMutation } from "@/frontend/admin/hooks/query/UseMutationQuery";
import { UserMasterService, AdminUserDto } from "@/frontend/admin/screens/role/UserMaster/service/UserMasterService";

const KEY = ["adminUsers"] as const;

export const useUserMaster = () => ({
  getAll: useApiQuery(KEY, UserMasterService.getAll),
  createUser: useApiMutation(UserMasterService.create, { invalidateKeys: [KEY] }),
  updateUser: useApiMutation((p: { id: number; data: Partial<AdminUserDto> }) => UserMasterService.update(p.id, p.data), { invalidateKeys: [KEY] }),
  deleteUser: useApiMutation(UserMasterService.remove, { invalidateKeys: [KEY] }),
});
