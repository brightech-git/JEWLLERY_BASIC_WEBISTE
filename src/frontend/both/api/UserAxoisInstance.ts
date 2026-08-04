import axios from "axios";

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8117/v1";

// Public, read-only catalog API — no user auth/session on this site.
export const UserAxios = axios.create({
    baseURL: baseUrl,
    headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    },
});
