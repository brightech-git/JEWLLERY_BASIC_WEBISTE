import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { AuthUser } from "@/frontend/admin/store/slices/authSlice";

export interface LoginResult {
  user: AuthUser;
  token: string;
  path: string[];
}

// Adjust field names here to match your API's actual response shape
export async function loginUser(userName: string, password: string): Promise<LoginResult> {
  const res = await globalApi.post("/employee/login", { userName, password });
  const body = res.data?.data;
  // Unwrap if the server wraps payload in a `data` key: { data: {...}, message, success }
  const p = body.userDetails ?? body;

  console.log(p, body,'body');

  return {
    user: {
      id:    String(p.id ?? p.userId ?? ""),
      name:  String(p.name ?? p.username ?? ""),
      // email: String(p.email ?? email),
      // role:  String(p.role ?? p.roleName ?? ""),
    },
    token: String(p.token ?? p.accessToken ?? ""),
    path: Array.isArray(body.path) ? body.path : [],
  };
}
