import { useRouter } from "next/navigation";

import { useDispatch ,useSelector } from "react-redux";
import { RootState } from "@/frontend/admin/store/store";

export const useRequireAuth = () => {
    const token = useSelector(
        (state:RootState) => state.auth.token
    );

    const router = useRouter();

    const dispatch = useDispatch();

    const requireAuth = (
        redirectUrl: string
    ) => {
        if (token) {
            return true;
        }
        router.push("/admin/login");

        return false;
    };

    return requireAuth;
};