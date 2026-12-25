"use client";

import KoraIcon from "@/components/Icons/KoraIcon";
import { useEffect, useState } from "react";
import styles from "@/styles/buttons.module.css";
import GoogleButton from "@/components/GoogleButton";
import FacebookButton from "@/components/FacebookButton";
import { login } from "@/services/auth";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import TwoFactorModal from "@/components/Modals/TwoFactorModal";
import { trustedDeviceToken } from "@/lib/trustedDevice";

export default function LoginPage() {
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [loading, setLoading] = useState(false);
    const [challenge, setChallenge] = useState<string | null>(null);

    const router = useRouter();
    const { email, signIn } = useAuth();

    useEffect(() => {
        setError(false);
        setErrorMsg("");
        if (!email) router.push("/auth");
    }, [email, router]);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(false);
        setErrorMsg("");
        setLoading(true);

        try {
            const data = await login(email, password, trustedDeviceToken());

            if ("token" in data) {
                // Dispositivo de confianza (firmado por Odoo): entra directamente
                await signIn(data.token, rememberMe);
                router.push("/profile");
            } else {
                // Odoo ya ha enviado el código por email; el modal inicia la sesión al validarlo
                setChallenge(data.challenge);
            }

        } catch (err) {
            if (err instanceof Error) {
                if (err.message === "INVALID_CREDENTIALS") {
                    setError(true);
                } else if (err.message.startsWith("No se pudo enviar el código")) {
                    setErrorMsg("No se pudo enviar el código de verificación. Comprueba tu correo o inténtalo de nuevo.");
                } else {
                    setErrorMsg("Error al iniciar sesión. Inténtalo de nuevo.");
                }
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex flex-col items-center text-black font-serif ">
            <div className="mb-12">
                <div className="relative w-28 h-28">
                    <KoraIcon className="w-full h-full" />
                </div>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col">
                <label>
                    CONTRASEÑA
                </label>
                <input
                    type="password"
                    value={password}
                    required
                    onChange={(e) => setPassword(e.target.value)}
                    className={`${styles.inputBox} w-[587px] h-[59px] mb-[10px] px-6`}
                />

                {error && (
                    <p className="text-red-500 text-sm text-start mb-[30px]">
                        Contraseña incorrecta, vuelve a intentarlo
                    </p>
                )}

                {errorMsg && (
                    <p className="text-red-500 text-sm text-start mb-[30px]">
                        {errorMsg}
                    </p>
                )}

                <div className="flex justify-start w-[577px] mb-[20px]">
                    <input
                        type="checkbox"
                        id="remember"
                        name="remember"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        className="mr-2"
                    />
                    <label htmlFor="remember" className="text-sm">
                        Recuérdame
                    </label>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className={`${styles.btnBasic} md:w-[587px] w-[85vw] h-[59px] text-[25px] md:text-[36px] disabled:opacity-50`}
                >
                    {loading ? "Verificando..." : "CONTINUAR"}
                </button>
            </form>

            <div className="flex flex-col gap-3 mt-4 w-[587px]">
                <GoogleButton />
                <FacebookButton />
            </div>

            {challenge && (
                <TwoFactorModal
                    email={email}
                    challenge={challenge}
                    rememberMe={rememberMe}
                    onSuccess={() => router.push("/profile")}
                    onClose={() => setChallenge(null)}
                />
            )}
        </div>
    );
}