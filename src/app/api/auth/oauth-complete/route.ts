import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { isHttps, isSameOrigin, SESSION_COOKIE, sessionCookieOptions } from "@/lib/server/odoo";

/**
 * Vuelta del login con Google o Facebook. El token de Odoo está dentro de la cookie cifrada de
 * NextAuth: se lee aquí, en el servidor, se guarda en la cookie httpOnly de la sesión y se borra
 * la de NextAuth. La página nunca ve el token.
 */
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
  const secure = isHttps(req);
  const jwt = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, secureCookie: secure });
  const backendToken = typeof jwt?.backendToken === "string" ? jwt.backendToken : null;
  const response = NextResponse.json({ logged: Boolean(backendToken) }, { status: backendToken ? 200 : 401 });
  if (backendToken) response.cookies.set(SESSION_COOKIE, backendToken, sessionCookieOptions(req));
  for (const name of req.cookies.getAll().map((cookie) => cookie.name)) {
    if (name.includes("authjs.session-token")) response.cookies.set(name, "", { path: "/", maxAge: 0 });
  }
  return response;
}
