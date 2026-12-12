export type Role = "USER" | "ADMIN";

/** Contenido del JWT que da Odoo al iniciar sesión. */
export type UserPayload = {
  sub: string; // email
  id: number;
  name: string;
  username: string;
  role: Role;
  iat: number;
  exp: number;
};

/** Sesión actual, tal como la devuelve /api/auth/me. */
export type Session = {
  logged: boolean;
  id?: number;
  name?: string;
  username?: string;
  email?: string;
  role?: Role;
};

/** Perfil del cliente (GET /users/me). */
export type UserProfile = {
  id: number;
  name: string;
  username: string;
  email: string;
  role: Role;
  address: string | null;
  photoUrl: string | null;
};
