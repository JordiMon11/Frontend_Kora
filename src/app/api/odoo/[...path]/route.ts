import { NextRequest, NextResponse } from "next/server";
import {
  CHALLENGE_COOKIE, challengeCookieOptions, isSameOrigin, odooApiUrl, SESSION_COOKIE, sessionCookieOptions,
  TRUSTED_COOKIE, trustedCookieOptions,
} from "@/lib/server/odoo";

// Puente único entre la web y la API de Odoo (módulo kora_api).
// /api/odoo/<ruta> -> <API_URL>/<ruta>, con el token de sesión (cookie httpOnly) como "Authorization: Bearer".
// Solo deja pasar las rutas de la tienda: el resto de Odoo (backend, /web, /odoo...) no es accesible desde aquí.
const ALLOWED_ROOTS = new Set(["auth", "users", "products", "reviews", "bag", "checkout", "orders", "wishlist"]);
const ALLOWED_API = new Set(["promotions", "contact"]); // /api/<...> de kora_api

function isAllowed(path: string[]) {
  if (path[0] === "api") return ALLOWED_API.has(path[1]);
  return ALLOWED_ROOTS.has(path[0]);
}

// Respuestas de Odoo que traen la sesión: el token se guarda aquí, en cookies httpOnly, y se
// quita de la respuesta. Así el JavaScript de la página nunca llega a ver el token.
const SESSION_ROUTES = new Set(["auth/login", "auth/2fa/verify", "auth/register", "auth/change-password"]);
// Rutas del segundo paso: el "challenge" también va en cookie httpOnly, nunca por la página
const CHALLENGE_ROUTES = new Set(["auth/2fa/verify", "auth/2fa/resend", "auth/2fa/send"]);

type Context = { params: Promise<{ path: string[] }> };

async function forward(req: NextRequest, { params }: Context) {
  const { path } = await params;
  if (!path.length || !isAllowed(path)) {
    return NextResponse.json({ error: "Ruta no permitida" }, { status: 404 });
  }

  const hasBody = !["GET", "HEAD"].includes(req.method);
  if (hasBody && !isSameOrigin(req)) {
    return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
  }
  const route = path.join("/");
  if (route === "auth/logout") {
    return NextResponse.json({ error: "Usa /api/auth/logout" }, { status: 404 });
  }

  const target = `${odooApiUrl()}/${path.map(encodeURIComponent).join("/")}${req.nextUrl.search}`;
  const headers = new Headers();
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (token) headers.set("authorization", `Bearer ${token}`);

  let body: ArrayBuffer | string | undefined = hasBody ? await req.arrayBuffer() : undefined;
  let rememberMe = false;
  if ((SESSION_ROUTES.has(route) || CHALLENGE_ROUTES.has(route)) && body) {
    const json = JSON.parse(new TextDecoder().decode(body) || "{}");
    rememberMe = Boolean(json.rememberMe);
    // El dispositivo de confianza lo pone el servidor desde su cookie httpOnly, no la página
    if (route === "auth/login") json.trustedDevice = req.cookies.get(TRUSTED_COOKIE)?.value;
    if (CHALLENGE_ROUTES.has(route)) json.challenge = req.cookies.get(CHALLENGE_COOKIE)?.value;
    body = JSON.stringify(json);
  }
  try {
    const res: Response = await fetch(target, { method: req.method, headers, body, cache: "no-store" });
    if (SESSION_ROUTES.has(route) && res.ok) return keepSession(req, res, rememberMe);
    const responseHeaders = new Headers();
    const resType = res.headers.get("content-type");
    if (resType) responseHeaders.set("content-type", resType);
    const data = res.status === 204 ? null : await res.arrayBuffer();
    return new NextResponse(data, { status: res.status, headers: responseHeaders });
  } catch (error) {
    console.error(`[odoo] ${req.method} /${path.join("/")}:`, error);
    return NextResponse.json({ error: "No se puede conectar con Odoo" }, { status: 503 });
  }
}

/** Guarda la sesión y el dispositivo de confianza en cookies httpOnly y los quita de la respuesta. */
async function keepSession(req: NextRequest, res: Response, rememberMe: boolean) {
  const { token, trustedDevice, challenge, ...rest } = await res.json();
  const response = NextResponse.json({ ...rest, logged: Boolean(token) }, { status: res.status });
  if (challenge) response.cookies.set(CHALLENGE_COOKIE, challenge, challengeCookieOptions(req));
  if (token) response.cookies.set(CHALLENGE_COOKIE, "", { ...challengeCookieOptions(req), maxAge: 0 });
  if (token) response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(req, rememberMe));
  if (trustedDevice) response.cookies.set(TRUSTED_COOKIE, trustedDevice, trustedCookieOptions(req));
  return response;
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
