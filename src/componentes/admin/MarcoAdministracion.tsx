"use client";

import type { ReactNode } from "react";
import { CabeceraAdministracion } from "@/componentes/admin/CabeceraAdministracion";
import { ContenidoAnimado } from "@/componentes/navegacion/ContenidoAnimado";
import { useNotificacionesAdministracion } from "@/funcionalidades/notificaciones/useNotificacionesAdministracion";

type Props = {
  children: ReactNode;
};

export function MarcoAdministracion({ children }: Props) {
  const { contadores, error } = useNotificacionesAdministracion();

  return (
    <div className="min-h-screen bg-brand-white text-brand-navy lg:flex">
      <CabeceraAdministracion contadores={contadores} error={error} />
      <div className="min-w-0 flex-1">
        <header className="hidden min-h-16 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8 lg:flex">
          <p className="text-sm font-medium text-slate-500">Panel de administración</p>
        </header>
        <ContenidoAnimado>{children}</ContenidoAnimado>
        <footer className="mt-12 border-t border-slate-200 bg-white">
          <div className="mx-auto w-full max-w-7xl px-5 py-6 text-sm text-slate-500 sm:px-8">
          Herramientas internas de administración · Sesión y decisiones protegidas
          </div>
        </footer>
      </div>
    </div>
  );
}
