import axios from "axios";
import { store } from "../store/store";
import { clearCredentials } from "../store/slices/authSlice";
import { clearAdminTokenCookie } from "../utils/adminTokenCookie";

const BASEURL = process.env.NEXT_PUBLIC_APIBASEURL || "https://api.vrajewels.com/v1";
console.log(BASEURL ,"BASEURL");



export const globalApi = axios.create({
    baseURL:BASEURL,
    headers:{
        Accept :"application/json",
        "Content-Type":"application/json"
    }
})

// Attach stored auth token on every request
globalApi.interceptors.request.use((config) => {
    try {
      
        const user = store.getState().auth.user;
        const token = store.getState().auth.token;
        
        if (token) {

            if (token) config.headers.Authorization = `Bearer ${token}`;
            config.headers['USERID'] = user?.id ;
        }
    } catch {}
    return config;
})

// Session expired / not authorised — drop the admin session and bounce to login.
globalApi.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;

        if (status === 401 || status === 403) {
            store.dispatch(clearCredentials());
            clearAdminTokenCookie();

            if (typeof window !== "undefined") {
                setTimeout(() => {
                    window.location.href = "/admin/login";
                }, 500);
            }
        }

        return Promise.reject(error);
    }
);