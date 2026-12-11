"use client";

import { useState } from "react";

// Envía el mensaje a Odoo (POST /api/contact). Aparece en el panel de admin > Reportes
// y en Odoo > Kora > Mensajes de contacto, desde donde se responde por correo.
export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const update = (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "No se pudo enviar el mensaje");
      setStatus("sent");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "No se pudo enviar el mensaje");
    }
  };

  const inputClass =
    "w-full rounded-xl border border-gray-200 px-4 py-3 text-sm font-sans focus:border-[#CDB4DB] focus:outline-none transition-colors";

  return (
    <form onSubmit={handleSubmit} className="mt-14 rounded-2xl border border-[#CDB4DB] p-6 sm:p-8">
      <p className="mb-6 text-xs font-bold uppercase tracking-[0.25em] text-black/40">
        Escríbenos desde aquí
      </p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <input className={inputClass} placeholder="Nombre" value={form.name} onChange={update("name")} />
        <input className={inputClass} type="email" required placeholder="Correo electrónico *"
               value={form.email} onChange={update("email")} />
        <input className={`${inputClass} md:col-span-2`} placeholder="Asunto" value={form.subject}
               onChange={update("subject")} />
        <textarea className={`${inputClass} md:col-span-2 min-h-[160px]`} required placeholder="Mensaje *"
                  value={form.message} onChange={update("message")} />
      </div>
      <div className="mt-6 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded-xl bg-black px-8 py-3 text-xs font-bold uppercase tracking-widest text-white transition-colors hover:bg-black/80 disabled:opacity-40"
        >
          {status === "sending" ? "Enviando..." : "Enviar mensaje"}
        </button>
        {status === "sent" && (
          <p className="text-sm text-[#7c3aed]">Mensaje enviado. Te responderemos por correo lo antes posible.</p>
        )}
        {status === "error" && <p className="text-sm text-red-500">{error}</p>}
      </div>
    </form>
  );
}
