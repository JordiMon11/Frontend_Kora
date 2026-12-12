// Cliente HTTP del navegador. Todas las llamadas a Odoo pasan por el puente /api/odoo,
// que añade la sesión del cliente: los servicios no manejan tokens.

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public data?: unknown,
  ) {
    super(message);
  }
}

type Query = Record<string, string | number | boolean | undefined | null>;

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  /** Objeto que se envía como JSON, o FormData para subir archivos. */
  body?: unknown;
  query?: Query;
};

function buildUrl(path: string, query?: Query) {
  const url = `/api/odoo${path}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

function parse(text: string): unknown {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function errorMessage(data: unknown, status: number): string {
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    const message = record.error ?? record.message;
    if (typeof message === "string" && message) return message;
  }
  if (typeof data === "string" && data) return data;
  return `Error ${status}`;
}

/** Llama a la API de Odoo. Devuelve el JSON de la respuesta o lanza ApiError. */
export async function api<T = unknown>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, query } = options;
  const isForm = body instanceof FormData;
  const res = await fetch(buildUrl(path, query), {
    method,
    headers: body !== undefined && !isForm ? { "Content-Type": "application/json" } : undefined,
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    cache: "no-store",
  });
  const data = parse(await res.text());
  if (!res.ok) throw new ApiError(res.status, errorMessage(data, res.status), data);
  return data as T;
}
