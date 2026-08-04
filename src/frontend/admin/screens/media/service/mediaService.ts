import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { ApiRequest } from "@/frontend/admin/service/ApiService";
import { ApiResponse } from "@/frontend/admin/Response/ApiResponse";
import { ItemTagUpdateRequest, ItemTagUpdateResponse } from "../type/Media";

const BASE = "/itemtag";

export const mediaService = {
    updateTag: (tagNo: string, payload: ItemTagUpdateRequest): Promise<ApiResponse<ItemTagUpdateResponse>> => {
        console.log(payload,'payload');
        const form = new FormData();

        // "media" → JSON string of [{type, displayOrder}, ...] in the same order as the files
        const mediaMeta = payload.media.map(m => ({
            type:         m.type,
            displayOrder: m.displayOrder,
        }));
        form.append("media", JSON.stringify(mediaMeta));

        // Optional string params
        if (payload.tags?.length)
            form.append("tags", JSON.stringify(payload.tags));

        if (payload.longDescription?.trim())
            form.append("description", payload.longDescription.trim());

        if (payload.shortDescription?.trim())
            form.append("shortDescription", payload.shortDescription.trim());

        if (payload.filterIds?.length)
            form.append("filterIds", JSON.stringify(payload.filterIds));

        // Actual files — appended as "files" so the service can pull them
        // via request.getFiles("files") in the same order as mediaMeta
        payload.media.forEach(m => form.append("images", m.file));

        for(let key of form.entries() ) {
            console.log(key + ', '  ); 
        }
        return ApiRequest(() =>
            globalApi.put(`${BASE}/${tagNo}`, form, {
                headers: { "Content-Type": "multipart/form-data" },
            })
        );
    },
};
