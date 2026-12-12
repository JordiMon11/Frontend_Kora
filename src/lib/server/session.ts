import { jwtDecode } from "jwt-decode";
import type { Session, UserPayload } from "@/types/user";

/** Lee el JWT de Odoo (sin verificar la firma: eso lo hace Odoo en cada llamada). */
export function sessionFromToken(token: string | undefined): Session {
  if (!token) return { logged: false };
  try {
    const user = jwtDecode<UserPayload>(token);
    if (user.exp * 1000 < Date.now()) return { logged: false };
    return {
      logged: true,
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.sub,
      role: user.role,
    };
  } catch {
    return { logged: false };
  }
}
