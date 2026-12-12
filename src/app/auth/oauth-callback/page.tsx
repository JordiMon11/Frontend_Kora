"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

// Vuelta del login con Google/Facebook: NextAuth ya ha pedido a Odoo el token (backendToken).
export default function OAuthCallbackPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const { signIn } = useAuth();
    const token = (session as { backendToken?: string } | null)?.backendToken;

    useEffect(() => {
        if (status === "loading") return;
        if (token) {
            signIn(token).then(() => router.replace("/profile"));
        } else {
            router.replace("/auth");
        }
    }, [token, status]); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <div className="min-h-screen flex items-center justify-center font-serif">
            <p className="text-gray-400 text-sm">Iniciando sesión...</p>
        </div>
    );
}
