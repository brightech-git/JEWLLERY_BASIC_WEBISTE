import { useApiQuery } from "@/frontend/admin/hooks/query/UseApiQuery";
import { useApiMutation } from "@/frontend/admin/hooks/query/UseMutationQuery";
import { filterService } from "../service/filterService";
import { FilterRequest, FilterResponse } from "../type/Filter";

const KEYS = {
    all:  ["filter"] as const,
    byId: (id: string) => ["filter", id] as const,
};

export const useGetAllFilters = () =>
    useApiQuery(KEYS.all, filterService.getAll);

export const useGetFilterById = (id: string) =>
    useApiQuery(KEYS.byId(id), () => filterService.getById(id), {
        enabled: !!id,
    });

export const useCreateFilter = () =>
    useApiMutation<FilterResponse, FilterRequest>(
        filterService.create,
        { invalidateKeys: [KEYS.all] },
    );

export const useUpdateFilter = () =>
    useApiMutation<FilterResponse, { id: string; payload: FilterRequest }>(
        ({ id, payload }) => filterService.update(id, payload),
        { invalidateKeys: [KEYS.all] },
    );

export const useDeleteFilter = () =>
    useApiMutation<void, string>(
        filterService.remove,
        { invalidateKeys: [KEYS.all] },
    );
