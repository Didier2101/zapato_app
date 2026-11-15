"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { UseFormRegister } from "react-hook-form";
import type { FormularioRegistro } from "@/funcionalidades/autenticacion/esquemas/registro.schema";

export function ConfirmarContrasena({
  register,
  error,
}: {
  register: UseFormRegister<FormularioRegistro>;
  error?: string;
}) {
  const [mostrar, setMostrar] = useState(false);

  return (
    <label className="grid gap-1.5 text-sm font-semibold text-brand-navy">
      Confirmar contraseña *
      <span className="relative">
        <input
          aria-describedby={error ? "error-confirmar-contrasena" : undefined}
          aria-invalid={Boolean(error)}
          autoComplete="new-password"
          className="min-h-12 w-full rounded-lg bg-brand-gray-50 px-3 pr-12 font-normal text-brand-navy outline-none transition focus:ring-2 focus:ring-brand-amber"
          placeholder="Repite tu contraseña"
          type={mostrar ? "text" : "password"}
          {...register("confirmar_contrasena")}
        />
        <button
          aria-label={mostrar ? "Ocultar confirmación de contraseña" : "Mostrar confirmación de contraseña"}
          aria-pressed={mostrar}
          className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-brand-navy transition hover:bg-brand-amber hover:text-brand-white focus-visible:outline-2 focus-visible:outline-brand-amber"
          onClick={() => setMostrar((valor) => !valor)}
          type="button"
        >
          {mostrar ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}
        </button>
      </span>
      {error && (
        <span className="font-normal text-brand-navy" id="error-confirmar-contrasena" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
