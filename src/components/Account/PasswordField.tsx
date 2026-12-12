"use client";

import { useState } from "react";
import { passwordStrength } from "@/lib/password";
import { fieldLabelClass } from "./AccountLayout";

const STRENGTH_LABEL = ["", "Débil", "Regular", "Buena", "Fuerte"];
const STRENGTH_COLOR = ["", "bg-red-400", "bg-orange-400", "bg-yellow-400", "bg-green-500"];

type Props = {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  /** Muestra la barra de fuerza debajo. */
  showStrength?: boolean;
  /** Mensaje de error bajo el campo (y borde rojo). */
  error?: string | null;
  /** Elemento a la derecha de la etiqueta (p. ej. "¿La olvidaste?"). */
  labelAction?: React.ReactNode;
};

/** Campo de contraseña con botón para ver/ocultar. */
export default function PasswordField({ label, name, value, onChange, showStrength, error, labelAction }: Props) {
  const [visible, setVisible] = useState(false);
  const strength = passwordStrength(value);

  return (
    <div>
      <div className="flex items-center justify-between">
        <label htmlFor={name} className={fieldLabelClass}>{label}</label>
        {labelAction}
      </div>
      <div className="relative">
        <input
          id={name}
          type={visible ? "text" : "password"}
          name={name}
          value={value}
          onChange={onChange}
          required
          placeholder="••••••••"
          className={`w-full border rounded-xl px-4 py-3 text-sm text-black bg-[#fafafa] focus:outline-none transition-colors pr-12 ${
            error ? "border-red-300 focus:border-red-400" : "border-gray-200 focus:border-[#CDB4DB]"
          }`}
        />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          tabIndex={-1}
          aria-label={visible ? "Ocultar contraseña" : "Ver contraseña"}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            {visible ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
            ) : (
              <>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </>
            )}
          </svg>
        </button>
      </div>

      {showStrength && value.length > 0 && (
        <div className="mt-2 flex items-center gap-2">
          <div className="flex gap-1 flex-1">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength ? STRENGTH_COLOR[strength] : "bg-gray-200"}`}
              />
            ))}
          </div>
          <span className="text-[10px] text-gray-400 font-bold tracking-wide w-14 text-right">{STRENGTH_LABEL[strength]}</span>
        </div>
      )}
      {error && <p className="text-[11px] text-red-400 mt-1">{error}</p>}
    </div>
  );
}
