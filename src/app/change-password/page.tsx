"use client";

import { useState } from "react";
import Link from "next/link";
import { changePassword } from "@/services/auth";
import { useAuth } from "@/context/AuthContext";
import { isValidPassword, PASSWORD_HINT } from "@/lib/password";
import { useRequireLogin } from "@/hooks/useRequireLogin";
import AccountLayout, { AccountCard, FormError, StatusCard, SubmitButton } from "@/components/Account/AccountLayout";
import PasswordField from "@/components/Account/PasswordField";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function ChangePasswordPage() {
  const { ready } = useRequireLogin();
  const { signIn } = useAuth();
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const mismatch = Boolean(form.confirmPassword) && form.newPassword !== form.confirmPassword;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mismatch) return setError("Las contraseñas nuevas no coinciden.");
    if (!isValidPassword(form.newPassword)) return setError(PASSWORD_HINT);
    if (form.newPassword === form.currentPassword) return setError("La nueva contraseña no puede ser igual a la actual.");

    setSubmitting(true);
    try {
      // Odoo cierra las sesiones de los demás dispositivos; esta sigue con el token nuevo
      const data = await changePassword(form.currentPassword, form.newPassword);
      await signIn(data.token);
      setDone(true);
    } catch (err) {
      setError(
        err instanceof Error && err.message === "INVALID_CURRENT_PASSWORD"
          ? "La contraseña actual no es correcta."
          : "Ha ocurrido un error. Inténtalo de nuevo.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!ready) return <LoadingSpinner />;

  return (
    <AccountLayout back={{ href: "/profile", label: "Volver al perfil" }}>
      {done ? (
        <StatusCard kind="success" title="Contraseña actualizada" action={{ href: "/profile", label: "Volver al perfil" }}>
          Tu contraseña ha sido cambiada correctamente.<br />Te hemos enviado un correo de confirmación.
        </StatusCard>
      ) : (
        <AccountCard eyebrow="Seguridad" title={<>Cambiar<br />contraseña</>} intro="Introduce tu contraseña actual y elige una nueva.">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <PasswordField
              label="Contraseña actual"
              name="currentPassword"
              value={form.currentPassword}
              onChange={handleChange}
              labelAction={
                <Link href="/forgot-password" className="mb-1.5 text-[10px] text-[#CDB4DB] hover:text-[#a66fc6] font-bold tracking-wide transition-colors">
                  ¿La olvidaste?
                </Link>
              }
            />
            <PasswordField label="Nueva contraseña" name="newPassword" value={form.newPassword} onChange={handleChange} showStrength />
            <PasswordField
              label="Confirmar contraseña"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              error={mismatch ? "Las contraseñas no coinciden" : null}
            />
            <p className="text-[11px] text-gray-400 -mt-2">{PASSWORD_HINT}</p>
            <FormError message={error} />
            <SubmitButton busy={submitting} busyLabel="Guardando...">Cambiar contraseña</SubmitButton>
          </form>
        </AccountCard>
      )}
    </AccountLayout>
  );
}
