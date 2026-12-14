import { api } from "./http";

export type ContactMessage = { name: string; email: string; subject: string; message: string };

/** El mensaje llega a Odoo (Kora > Mensajes de contacto), donde se responde. */
export function sendContactMessage(message: ContactMessage) {
  return api("/api/contact", { method: "POST", body: message });
}
