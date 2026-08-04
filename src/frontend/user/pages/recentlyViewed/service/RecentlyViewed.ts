import { UserAxios } from "@/frontend/both/api/UserAxoisInstance";
import { ApiRequest } from "@/frontend/both/api/Service/ApiService";

import {
    RecentlyViewedResponse,
    CreateRecentlyViewed,
} from "../type/RecentlyViewed";
import { RECENTLY_VIEWED_API_URL } from "../constant/RecentlyViewed";

const RecentlyViewed = {
    getRecentlyViewed: () =>
        ApiRequest<RecentlyViewedResponse>(
            () => UserAxios.get(RECENTLY_VIEWED_API_URL)
        ),

    addRecentlyViewed: (data: CreateRecentlyViewed) =>
        ApiRequest<RecentlyViewedResponse>(
            () => UserAxios.post(RECENTLY_VIEWED_API_URL, data)
        ),
};

export default RecentlyViewed;
