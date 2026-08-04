const apiBaseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:8093/api/v1";
const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_URL || apiBaseUrl.replace(/\/api\/v1\/?$/, "");


export const resolveImage = (imagePath?: string) => {
    if (!imagePath) return "";

    if (imagePath.startsWith("http") || imagePath.startsWith("blob:")) return imagePath;
    const base = imageBaseUrl.replace(/\/v1\/?$/, "");

    return `${base}${imagePath.startsWith("/") ? imagePath : `/${imagePath}`}`
}
