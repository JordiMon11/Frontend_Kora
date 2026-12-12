import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/server/odoo";
import { sessionFromToken } from "@/lib/server/session";

/** Datos de la sesión actual, sacados del token de la cookie httpOnly. */
export async function GET(req: NextRequest) {
  const session = sessionFromToken(req.cookies.get(SESSION_COOKIE)?.value);
  return NextResponse.json(session, { status: session.logged ? 200 : 401 });
}
