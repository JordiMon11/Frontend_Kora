import { api, ApiError } from "./http";
import type { Session } from "@/types/user";

// Cuenta: registro, login con contraseña + código por email (2FA) y contraseñas.
// Los códigos de error (INVALID_CREDENTIALS, USERNAME_TAKEN...) los interpretan las páginas.

async function withCodes<T>(request: Promise<T>, codes: Record<number, string>, fallback: string): Promise<T> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError) throw new Error(codes[error.status] ?? (error.message || fallback));
    throw new Error(fallback);
  }
}

export function checkEmail(email: string) {
  return api<{ nextStep: "LOGIN" | "REGISTER" }>("/auth/check-email", { method: "POST", body: { email } });
}

/** true si el nombre de usuario está libre. */
export function checkUsername(username: string) {
  return api<boolean>("/auth/check-username", { method: "POST", body: { username } });
}

/**
 * Primer paso: la contraseña. Odoo devuelve la sesión si el dispositivo es de confianza;
 * si no, envía el código por email y devuelve un "challenge" para el segundo paso.
 */
// El token nunca llega a la página: el servidor de la web lo guarda en una cookie httpOnly
// y aquí solo se recibe si ya hay sesión ("logged").
export type LoginResult = { logged: true } | { logged: false; twoFactorRequired: true };

export function login(email: string, password: string, rememberMe = false) {
  return withCodes(
    api<LoginResult>("/auth/login", { method: "POST", body: { email, password, rememberMe } }),
    { 401: "INVALID_CREDENTIALS", 403: "INVALID_CREDENTIALS" },
    "LOGIN_FAILED",
  );
}

export function register(name: string, username: string, email: string, password: string) {
  return withCodes(
    api<{ logged: boolean }>("/auth/register", { method: "POST", body: { name, username, email, password } }),
    {},
    "Error en registro",
  );
}

export function changePassword(currentPassword: string, newPassword: string) {
  return withCodes(
    // Odoo cierra las demás sesiones; el servidor de la web guarda la nueva de este dispositivo
    api<{ logged: boolean }>("/auth/change-password", { method: "POST", body: { currentPassword, newPassword } }),
    { 401: "INVALID_CURRENT_PASSWORD", 403: "INVALID_CURRENT_PASSWORD" },
    "CHANGE_FAILED",
  );
}

export function forgotPassword(email: string) {
  return withCodes(api("/auth/forgot-password", { method: "POST", body: { email } }), {}, "FORGOT_FAILED");
}

export function resetPasswordWithToken(token: string, newPassword: string) {
  return withCodes(
    api("/auth/reset-password", { method: "POST", body: { token, newPassword } }),
    { 400: "INVALID_TOKEN" },
    "RESET_FAILED",
  );
}

// El "challenge" del primer paso lo guarda y lo envía el servidor de la web (cookie httpOnly)
export function resend2FA() {
  return withCodes(api("/auth/2fa/resend", { method: "POST", body: {} }), {}, "RESEND_2FA_ERROR");
}

/** Segundo paso: el código del email. Con "Recuérdame" Odoo firma también el dispositivo. */
export function verify2FA(code: string, rememberMe: boolean) {
  return withCodes(
    api<{ logged: boolean }>("/auth/2fa/verify", {
      method: "POST",
      body: { code, rememberMe },
    }),
    { 401: "INVALID_CODE" },
    "VERIFY_2FA_ERROR",
  );
}

// ── Sesión de la web (cookie httpOnly gestionada por /api/auth/*) ───────────

export async function getSession(): Promise<Session> {
  const res = await fetch("/api/auth/me", { cache: "no-store" });
  return res.ok ? res.json() : { logged: false };
}

/** Vuelta de Google/Facebook: el servidor de la web pasa la sesión a la cookie httpOnly. */
export async function completeOAuthSession() {
  const res = await fetch("/api/auth/oauth-complete", { method: "POST" });
  return res.ok;
}

export async function clearSession() {
  await fetch("/api/auth/logout", { method: "POST" });
}
