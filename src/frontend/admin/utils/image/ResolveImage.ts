const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_URL || "https://vrajewels.com";

export const resolveImage = (imagePath?:string)=>{
    if (!imagePath) return null;

    if (imagePath.startsWith("http") || imagePath.startsWith("blob:")) return imagePath;
    const base = imageBaseUrl.replace(/\/v1\/?$/,"");

    console.log(`${base}${imagePath.startsWith("/") ? imagePath : `/${imagePath}`}`,'resolvedImg')

    return `${base}${imagePath.startsWith("/") ? imagePath : `/${imagePath}`}`
}
