import { useApiQuery } from "@/frontend/admin/hooks/query/UseApiQuery";
import { useApiMutation } from "@/frontend/admin/hooks/query/UseMutationQuery";
import { RoleTransactionService, RoleTransactionDto } from "@/frontend/admin/screens/role/RoleTransaction/service/RoleTransactionService";

const KEY = ["roleTransaction"] as const;

export const useRoleTransaction = (roleId?: number | null) => ({
  getAll: useApiQuery(KEY, () => RoleTransactionService.getAll()),
  getByRoleId: useApiQuery([...KEY, "role", roleId ?? 0], () => RoleTransactionService.getByRoleId(roleId!), { enabled: !!roleId }),
  saveBulk: useApiMutation(RoleTransactionService.saveBulk, { invalidateKeys: [KEY] }),
  remove: useApiMutation(RoleTransactionService.remove, { invalidateKeys: [KEY] }),
  toggle: useApiMutation(RoleTransactionService.toggle, { invalidateKeys: [KEY] }),
});
