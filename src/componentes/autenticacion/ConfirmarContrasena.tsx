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
    <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
      Confirmar contraseña *
      <span className="relative">
        <input
          aria-describedby={error ? "error-confirmar-contrasena" : undefined}
          aria-invalid={Boolean(error)}
          autoComplete="new-password"
          className="min-h-12 w-full rounded-lg border border-slate-200 bg-white px-3 pr-12 font-normal text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 aria-[invalid=true]:border-red-600"
          type={mostrar ? "text" : "password"}
          {...register("confirmar_contrasena")}
        />
        <button
          aria-label={mostrar ? "Ocultar confirmación de contraseña" : "Mostrar confirmación de contraseña"}
          aria-pressed={mostrar}
          className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
          onClick={() => setMostrar((valor) => !valor)}
          type="button"
        >
          {mostrar ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}
        </button>
      </span>
      {error && (
        <span className="font-normal text-red-700" id="error-confirmar-contrasena" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
