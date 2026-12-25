"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { resetPasswordWithToken } from "@/services/auth";
import { isValidPassword, PASSWORD_HINT } from "@/lib/password";
import AccountLayout, { AccountCard, FormError, StatusCard, SubmitButton } from "@/components/Account/AccountLayout";
import PasswordField from "@/components/Account/PasswordField";

type Step = "form" | "success" | "invalid";

export default function ResetPasswordPage() {
  const [token] = useState(useSearchParams().get("token"));
  const [step, setStep] = useState<Step>(token ? "form" : "invalid");

  // El enlace del correo lleva el token: se quita de la barra y del historial al abrir la página
  useEffect(() => {
    if (token) window.history.replaceState(null, "", "/reset-password");
  }, [token]);
  const [form, setForm] = useState({ newPassword: "", confirmPassword: "" });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const mismatch = Boolean(form.confirmPassword) && form.newPassword !== form.confirmPassword;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mismatch) return setError("Las contraseñas no coinciden.");
    if (!isValidPassword(form.newPassword)) return setError(PASSWORD_HINT);

    setSubmitting(true);
    try {
      await resetPasswordWithToken(token!, form.newPassword);
      setStep("success");
    } catch (err) {
      if (err instanceof Error && err.message === "INVALID_TOKEN") setStep("invalid");
      else setError("Ha ocurrido un error. Inténtalo de nuevo.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AccountLayout back={{ href: "/auth", label: "Volver al inicio de sesión" }}>
      {step === "invalid" && (
        <StatusCard kind="error" title="Enlace inválido" action={{ href: "/forgot-password", label: "Solicitar nuevo enlace" }}>
          Este enlace ya ha sido usado o ha expirado.<br />Solicita uno nuevo.
        </StatusCard>
      )}

      {step === "success" && (
        <StatusCard kind="success" title="Contraseña cambiada" action={{ href: "/auth", label: "Iniciar sesión" }}>
          Tu contraseña ha sido actualizada correctamente.<br />Te hemos enviado un correo de confirmación.
        </StatusCard>
      )}

      {step === "form" && (
        <AccountCard eyebrow="Nueva contraseña" title={<>Elige una contraseña<br />segura</>} intro={PASSWORD_HINT}>
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <PasswordField label="Nueva contraseña" name="newPassword" value={form.newPassword} onChange={handleChange} showStrength />
            <PasswordField
              label="Confirmar contraseña"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              error={mismatch ? "Las contraseñas no coinciden" : null}
            />
            <FormError message={error} />
            <SubmitButton busy={submitting} busyLabel="Guardando...">Establecer contraseña</SubmitButton>
          </form>
        </AccountCard>
      )}
    </AccountLayout>
  );
}
