import { api } from "./http";

export type ContactMessage = { name: string; email: string; subject: string; message: string };

/** El mensaje llega a Odoo (Kora > Clientes > Mensajes de contacto) y al panel de admin > Reportes. */
export function sendContactMessage(message: ContactMessage) {
  return api("/api/contact", { method: "POST", body: message });
}
