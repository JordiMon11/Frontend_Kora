"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearSession, getSession, saveSession } from "@/services/auth";
import type { Role } from "@/types/user";

// Sesión del cliente. El token de Odoo vive en una cookie httpOnly (el navegador no lo ve):
// aquí solo se guardan los datos para pintar la web.

type AuthUser = {
  id: number | null;
  name: string;
  username: string;
  email: string;
  role: Role | "";
  photoUrl: string;
  address: string;
};

type AuthContextType = AuthUser & {
  logged: boolean;
  loading: boolean;
  /** Email que se está usando en el flujo de login/registro (antes de tener sesión). */
  setEmail: (email: string) => void;
  /** Cambia datos ya mostrados (p. ej. tras editar el perfil). */
  updateUser: (changes: Partial<AuthUser>) => void;
  /** Guarda el token que da Odoo y carga la sesión. */
  signIn: (token: string, rememberMe?: boolean) => Promise<void>;
  logout: () => Promise<void>;
};

const EMPTY_USER: AuthUser = { id: null, name: "", username: "", email: "", role: "", photoUrl: "", address: "" };
const PENDING_EMAIL_KEY = "register_email";

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser>(EMPTY_USER);
  const [logged, setLogged] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const session = await getSession().catch(() => ({ logged: false }) as const);
    if (session.logged) {
      setUser((prev) => ({
        ...prev,
        id: session.id ?? null,
        name: session.name ?? "",
        username: session.username ?? "",
        email: session.email ?? "",
        role: session.role ?? "",
      }));
    } else {
      setUser({ ...EMPTY_USER, email: sessionStorage.getItem(PENDING_EMAIL_KEY) ?? "" });
    }
    setLogged(session.logged);
  }, []);

  useEffect(() => {
    loadSession().finally(() => setLoading(false));
  }, [loadSession]);

  const setEmail = (email: string) => {
    sessionStorage.setItem(PENDING_EMAIL_KEY, email);
    setUser((prev) => ({ ...prev, email }));
  };

  const updateUser = (changes: Partial<AuthUser>) => setUser((prev) => ({ ...prev, ...changes }));

  const signIn = async (token: string, rememberMe = false) => {
    await saveSession(token, rememberMe);
    sessionStorage.removeItem(PENDING_EMAIL_KEY);
    await loadSession();
  };

  const logout = async () => {
    await clearSession();
    sessionStorage.removeItem(PENDING_EMAIL_KEY);
    setUser(EMPTY_USER);
    setLogged(false);
    router.push("/");
  };

  return (
    <AuthContext.Provider value={{ ...user, logged, loading, setEmail, updateUser, signIn, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}
