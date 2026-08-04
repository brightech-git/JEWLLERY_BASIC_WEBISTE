// The admin session itself lives in Redux (persisted to sessionStorage),
// but Next.js middleware runs on the edge and can't read sessionStorage.
// This lightweight cookie is only a presence flag so middleware.ts can
// decide whether to redirect unauthenticated visitors to /admin/login.
const COOKIE_NAME = "admin_token";
const MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours

export function setAdminTokenCookie() {
    if (typeof document === "undefined") return;
    document.cookie = `${COOKIE_NAME}=1; path=/; max-age=${MAX_AGE_SECONDS}; SameSite=Lax`;
}

export function clearAdminTokenCookie() {
    if (typeof document === "undefined") return;
    document.cookie = `${COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}
