import { useApiQuery } from "@/frontend/admin/hooks/query/UseApiQuery";
import { useApiMutation } from "@/frontend/admin/hooks/query/UseMutationQuery";
import { HeaderService } from "../service/HeaderService";
import type { HeaderNode, HeaderResponse } from "../type/Header";

const KEY = ["header"] as const;

export const useGetAllHeaders = () =>
  useApiQuery(KEY, HeaderService.getAll);

export const useCreateHeader = () =>
  useApiMutation<HeaderResponse, HeaderNode>(HeaderService.create, {
    invalidateKeys: [KEY],
  });

export const useUpdateHeader = () =>
  useApiMutation<HeaderResponse, { id: number; data: HeaderNode }>(
    (p) => HeaderService.update(p.id, p.data),
    { invalidateKeys: [KEY] }
  );

export const useDeleteHeader = () =>
  useApiMutation<void, number>(HeaderService.deleteById, {
    invalidateKeys: [KEY],
  });
