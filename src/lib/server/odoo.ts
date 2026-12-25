// Solo servidor: dirección de Odoo y sesión del cliente.
// La web nunca llama a Odoo desde el navegador: todo pasa por /api/odoo (app/api/odoo/[...path]).

/** Dirección de Odoo vista desde el servidor de la web (API_URL en .env.local). */
export function odooApiUrl(): string {
  const url = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!url) {
    throw new Error("Falta API_URL en .env.local: la dirección de Odoo, por ejemplo http://localhost:8069");
  }
  return url.replace(/\/+$/, "");
}

/** Cookie httpOnly con el JWT que da Odoo al iniciar sesión. El navegador no puede leerla. */
export const SESSION_COOKIE = "token";

const DAY = 60 * 60 * 24;

/** true si la web se está viendo por https (directo o detrás de un proxy como Nginx). */
export function isHttps(req: Request) {
  const forwarded = req.headers.get("x-forwarded-proto");
  return (forwarded ?? new URL(req.url).protocol.replace(":", "")) === "https";
}

/** Cookie httpOnly con la firma de Odoo del dispositivo de confianza («Recuérdame», 30 días). */
export const TRUSTED_COOKIE = "2fa_trusted";

export function trustedCookieOptions(req: Request) {
  return { httpOnly: true, secure: isHttps(req), sameSite: "strict" as const, path: "/", maxAge: 30 * DAY };
}

/** Cookie httpOnly con el "challenge" del segundo paso del login (15 minutos, igual que en Odoo). */
export const CHALLENGE_COOKIE = "2fa_challenge";

export function challengeCookieOptions(req: Request) {
  return { httpOnly: true, secure: isHttps(req), sameSite: "strict" as const, path: "/api/odoo/auth", maxAge: 15 * 60 };
}

/**
 * Protección CSRF: las peticiones que cambian algo solo se aceptan desde la propia web.
 * (Además las cookies son SameSite, así que otra web no puede usar la sesión.)
 */
export function isSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true; // mismo origen sin cabecera Origin (navegadores antiguos, curl)
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function sessionCookieOptions(req: Request, rememberMe = false) {
  return {
    httpOnly: true,
    // Solo por https cuando la web va por https (en local por http también funciona)
    secure: isHttps(req),
    sameSite: "lax" as const,
    path: "/",
    maxAge: rememberMe ? 30 * DAY : DAY,
  };
}
