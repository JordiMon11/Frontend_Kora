"use client";

import Link from "next/link";
import KoraIcon from "@/components/Icons/KoraIcon";

// Marco común de las páginas de cuenta (contraseña olvidada, restablecer, cambiar).

type Props = {
  children: React.ReactNode;
  back: { href: string; label: string };
};

export default function AccountLayout({ children, back }: Props) {
  return (
    <div className="min-h-screen bg-[#f5f5f5] flex items-start justify-center px-4 pt-12 font-[Helvetica_Neue,Helvetica,Arial,sans-serif]">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <Link href="/" className="w-16 h-16" aria-label="Inicio">
            <KoraIcon className="w-full h-full text-black" />
          </Link>
        </div>
        {children}
        <Link
          href={back.href}
          className="mt-4 block w-full py-2.5 text-center text-xs text-gray-400 hover:text-gray-600 transition-colors tracking-widest uppercase"
        >
          ← {back.label}
        </Link>
      </div>
    </div>
  );
}

export function AccountCard({ eyebrow, title, intro, children }: {
  eyebrow: string;
  title: React.ReactNode;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#CDB4DB] to-[#a66fc6]" />
      <div className="p-8">
        <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#CDB4DB] mb-2">{eyebrow}</p>
        <h1 className="text-2xl font-black tracking-tight text-black mb-2">{title}</h1>
        <p className="text-sm text-gray-400 mb-8 leading-relaxed">{intro}</p>
        {children}
      </div>
    </div>
  );
}

const STATUS_ICONS = {
  success: { bg: "bg-green-50", color: "text-green-500", path: "M5 13l4 4L19 7" },
  error: {
    bg: "bg-red-50",
    color: "text-red-400",
    path: "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z",
  },
  mail: {
    bg: "bg-[#f0eaf5]",
    color: "text-[#CDB4DB]",
    path: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  },
};

/** Tarjeta de resultado: icono, título, texto y botón opcional. */
export function StatusCard({ kind, title, children, action }: {
  kind: keyof typeof STATUS_ICONS;
  title: string;
  children: React.ReactNode;
  action?: { href: string; label: string };
}) {
  const icon = STATUS_ICONS[kind];
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-8 flex flex-col items-center text-center gap-5">
      <div className={`w-14 h-14 rounded-full ${icon.bg} flex items-center justify-center`}>
        <svg className={`w-7 h-7 ${icon.color}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d={icon.path} />
        </svg>
      </div>
      <div>
        <h2 className="text-xl font-black tracking-tight text-black">{title}</h2>
        <div className="text-sm text-gray-400 mt-2 leading-relaxed">{children}</div>
      </div>
      {action && (
        <Link
          href={action.href}
          className="w-full py-3 bg-[#CDB4DB] text-white text-xs font-black tracking-widest uppercase rounded-xl hover:bg-[#a66fc6] transition-colors"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-500">{message}</div>;
}

export function SubmitButton({ busy, busyLabel, children }: { busy: boolean; busyLabel: string; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="w-full py-3 mt-1 bg-[#CDB4DB] text-white text-xs font-black tracking-widest uppercase rounded-xl hover:bg-[#a66fc6] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {busy ? (
        <span className="flex items-center justify-center gap-2">
          <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          {busyLabel}
        </span>
      ) : (
        children
      )}
    </button>
  );
}

export const fieldLabelClass = "text-[10px] font-bold tracking-[0.15em] uppercase text-gray-400 block mb-1.5";
export const fieldInputClass =
  "w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-black bg-[#fafafa] focus:outline-none focus:border-[#CDB4DB] transition-colors";
