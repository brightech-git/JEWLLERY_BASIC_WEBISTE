import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    /* config options here */
    // trailingSlash:true,
    output : "export",
    images : {unoptimized :true},
    allowedDevOrigins: ['192.168.0.12']
 
};

export default nextConfig;
