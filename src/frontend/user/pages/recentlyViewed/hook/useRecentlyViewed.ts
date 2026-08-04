"use client";

import { useEffect, useRef } from "react";

import { useApiMutation } from "@/frontend/both/api/hook/UseMutationQuery";

import RecentlyViewed from "../service/RecentlyViewed";
import { RECENTLY_VIEWED_QUERY_KEY } from "../constant/RecentlyViewed";

// This site has no user login/session, so "recently viewed" is not tied to
// an account. Logging is disabled for now (kept as a no-op stub) rather than
// removed outright, since ProductDetail still calls useLogRecentlyViewed.
export const useAddRecentlyViewed = () =>
    useApiMutation(RecentlyViewed.addRecentlyViewed, {
        invalidateKeys: [RECENTLY_VIEWED_QUERY_KEY],
    });

// Fire-and-forget: call from a product detail page to log the view once per tagNo.
export const useLogRecentlyViewed = (tagNo?: string | number) => {
    const loggedRef = useRef<string | number | null>(null);

    useEffect(() => {
        if (tagNo === undefined || tagNo === null || tagNo === "") return;
        if (loggedRef.current === tagNo) return;
        loggedRef.current = tagNo;
        // No-op: recently-viewed tracking requires a user session, which this
        // view-only site no longer has.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tagNo]);
};
