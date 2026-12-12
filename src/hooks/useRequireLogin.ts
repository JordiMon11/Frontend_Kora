"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

/** Páginas que exigen sesión: si no hay, manda a /auth. `ready` es true cuando se puede pintar. */
export function useRequireLogin() {
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!auth.loading && !auth.logged) router.replace("/auth");
  }, [auth.loading, auth.logged, router]);

  return { ...auth, ready: !auth.loading && auth.logged };
}
