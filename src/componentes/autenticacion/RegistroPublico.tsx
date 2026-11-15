"use client";

import { useState } from "react";
import { Building2, UserRound } from "lucide-react";
import { FormularioCuentaExperto } from "@/componentes/expertos/FormularioCuentaExperto";
import { FormularioCuentaEmpresa } from "@/componentes/empresas/FormularioCuentaEmpresa";

type RolRegistro = "experto" | "empresa";

type Props = {
  rolInicial: RolRegistro;
};

export function RegistroPublico({ rolInicial }: Props) {
  const [rol, setRol] = useState<RolRegistro>(rolInicial);

  return (
    <section className="w-full max-w-md">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-navy underline decoration-brand-amber underline-offset-4">Bienvenido a Criterio Activo</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-brand-navy">
          Crea tu cuenta
        </h1>
        <p className="mt-2 text-sm leading-6 text-brand-navy">
          Selecciona cómo quieres participar y completa tus datos.
        </p>
      </div>

      <div
        className="mb-5 inline-flex rounded-xl bg-brand-gray-50 p-1"
        aria-label="Tipo de cuenta"
        role="group"
      >
        <button
          aria-label="Registrarme como experto"
          aria-pressed={rol === "experto"}
          className={`inline-flex min-h-10 min-w-12 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber ${
            rol === "experto"
              ? "bg-brand-navy text-brand-white"
              : "text-brand-navy hover:bg-brand-amber"
          }`}
          onClick={() => setRol("experto")}
          type="button"
        >
          <UserRound aria-hidden="true" size={18} />
          <span className="max-lg:sr-only">Experto</span>
        </button>
        <button
          aria-label="Registrarme como empresa"
          aria-pressed={rol === "empresa"}
          className={`inline-flex min-h-10 min-w-12 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber ${
            rol === "empresa"
              ? "bg-brand-navy text-brand-white"
              : "text-brand-navy hover:bg-brand-amber"
          }`}
          onClick={() => setRol("empresa")}
          type="button"
        >
          <Building2 aria-hidden="true" size={18} />
          <span className="max-lg:sr-only">Empresa</span>
        </button>
      </div>

      {rol === "experto" ? (
        <FormularioCuentaExperto />
      ) : (
        <FormularioCuentaEmpresa />
      )}
    </section>
  );
}
