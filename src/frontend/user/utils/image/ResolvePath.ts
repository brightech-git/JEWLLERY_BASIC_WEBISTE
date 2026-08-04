export function resolveNavPath(value?: string) {
    if (!value) return undefined;
    return value.startsWith("/") ? value : `/${value}`;
}