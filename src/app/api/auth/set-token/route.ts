import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, sessionCookieOptions } from "@/lib/server/odoo";
import { sessionFromToken } from "@/lib/server/session";

/** Guarda el token que da Odoo al iniciar sesión en una cookie httpOnly. */
export async function POST(req: NextRequest) {
  const { token, rememberMe } = await req.json();
  if (!sessionFromToken(token).logged) {
    return NextResponse.json({ error: "Token no válido" }, { status: 400 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(req, Boolean(rememberMe)));
  return response;
}
