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
