import { useApiMutation } from "@/frontend/admin/hooks/query/UseMutationQuery";
import { mediaService } from "../service/mediaService";
import { ItemTagUpdateRequest, ItemTagUpdateResponse } from "../type/Media";

export const useUpdateItemTag = () =>
    useApiMutation<ItemTagUpdateResponse, { tagNo: string; payload: ItemTagUpdateRequest }>(
        ({ tagNo, payload }) => mediaService.updateTag(tagNo, payload),
    );
