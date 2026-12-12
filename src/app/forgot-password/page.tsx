"use client";

import { useState } from "react";
import { forgotPassword } from "@/services/auth";
import AccountLayout, { AccountCard, FormError, StatusCard, SubmitButton, fieldInputClass, fieldLabelClass } from "@/components/Account/AccountLayout";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch {
      setError("Ha ocurrido un error. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AccountLayout back={{ href: "/auth", label: "Volver al inicio de sesión" }}>
      {sent ? (
        <StatusCard kind="mail" title="Revisa tu correo">
          <p>
            Si existe una cuenta con <strong className="text-gray-600">{email}</strong>, recibirás un enlace en los próximos minutos.
          </p>
          <p className="text-xs text-gray-300 mt-3">El enlace expira en 30 minutos.</p>
        </StatusCard>
      ) : (
        <AccountCard
          eyebrow="Recuperar acceso"
          title="¿Olvidaste tu contraseña?"
          intro="Introduce tu correo y te enviaremos un enlace para crear una nueva contraseña."
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label htmlFor="email" className={fieldLabelClass}>Correo electrónico</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => { setError(null); setEmail(e.target.value); }}
                required
                placeholder="tucorreo@email.com"
                className={fieldInputClass}
              />
            </div>
            <FormError message={error} />
            <SubmitButton busy={loading} busyLabel="Enviando...">Enviar enlace</SubmitButton>
          </form>
        </AccountCard>
      )}
    </AccountLayout>
  );
}
