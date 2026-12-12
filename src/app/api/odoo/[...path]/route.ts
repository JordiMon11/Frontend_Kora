import { NextRequest, NextResponse } from "next/server";
import { odooApiUrl, SESSION_COOKIE } from "@/lib/server/odoo";

// Puente único entre la web y la API de Odoo (módulo kora_api).
// /api/odoo/<ruta> -> <API_URL>/<ruta>, con el token de sesión (cookie httpOnly) como "Authorization: Bearer".
// Solo deja pasar las rutas de la tienda: el resto de Odoo (backend, /web, /odoo...) no es accesible desde aquí.
const ALLOWED_ROOTS = new Set(["auth", "users", "products", "reviews", "bag", "checkout", "orders", "wishlist"]);
const ALLOWED_API = new Set(["admin", "promotions", "contact"]); // /api/<...> de kora_api

function isAllowed(path: string[]) {
  if (path[0] === "api") return ALLOWED_API.has(path[1]);
  return ALLOWED_ROOTS.has(path[0]);
}

type Context = { params: Promise<{ path: string[] }> };

async function forward(req: NextRequest, { params }: Context) {
  const { path } = await params;
  if (!path.length || !isAllowed(path)) {
    return NextResponse.json({ error: "Ruta no permitida" }, { status: 404 });
  }

  const target = `${odooApiUrl()}/${path.map(encodeURIComponent).join("/")}${req.nextUrl.search}`;
  const headers = new Headers();
  const contentType = req.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (token) headers.set("authorization", `Bearer ${token}`);

  const hasBody = !["GET", "HEAD"].includes(req.method);
  try {
    const res = await fetch(target, {
      method: req.method,
      headers,
      body: hasBody ? await req.arrayBuffer() : undefined,
      cache: "no-store",
    });
    const responseHeaders = new Headers();
    const resType = res.headers.get("content-type");
    if (resType) responseHeaders.set("content-type", resType);
    const body = res.status === 204 ? null : await res.arrayBuffer();
    return new NextResponse(body, { status: res.status, headers: responseHeaders });
  } catch (error) {
    console.error(`[odoo] ${req.method} /${path.join("/")}:`, error);
    return NextResponse.json({ error: "No se puede conectar con Odoo" }, { status: 503 });
  }
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
