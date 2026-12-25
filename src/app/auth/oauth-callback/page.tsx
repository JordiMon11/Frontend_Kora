"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { completeOAuthSession } from "@/services/auth";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

// Vuelta del login con Google/Facebook: NextAuth ya ha pedido el token a Odoo; el servidor de
// la web lo pasa a la cookie httpOnly de la sesión (la página no lo ve).
export default function OAuthCallbackPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const { signIn } = useAuth();
    useEffect(() => {
        if (status === "loading") return;
        if (!session) {
            router.replace("/auth");
            return;
        }
        completeOAuthSession().then(async (ok) => {
            if (!ok) return router.replace("/auth");
            await signIn();
            router.replace("/profile");
        });
    }, [session, status]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="min-h-screen flex items-center justify-center font-serif">
            <p className="text-gray-400 text-sm">Iniciando sesión...</p>
        </div>
    );
}
