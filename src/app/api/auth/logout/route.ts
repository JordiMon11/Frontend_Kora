import { NextRequest, NextResponse } from "next/server";
import { isSameOrigin, odooApiUrl, SESSION_COOKIE, sessionCookieOptions } from "@/lib/server/odoo";

/** Cierra la sesión: Odoo revoca el token (deja de valer aunque alguien lo hubiera copiado) y se borra la cookie. */
export async function POST(req: NextRequest) {
  if (!isSameOrigin(req)) return NextResponse.json({ error: "Origen no permitido" }, { status: 403 });
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (token) {
    await fetch(`${odooApiUrl()}/auth/logout`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: "{}",
      cache: "no-store",
    }).catch((error) => console.error("[logout] Odoo no respondió:", error));
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(req), maxAge: 0 });
  return response;
}
