import type { ReactNode } from "react";
import { AvisoSolicitudEmpresa } from "@/componentes/empresas/AvisoSolicitudEmpresa";
import { AccionesCuenta } from "@/componentes/navegacion/AccionesCuenta";
import { CabeceraEmpresa } from "@/componentes/navegacion/CabeceraEmpresa";
import { ContenidoAnimado } from "@/componentes/navegacion/ContenidoAnimado";

export function MarcoEmpresa({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-white text-brand-navy lg:flex">
      <CabeceraEmpresa />
      <div className="min-w-0 flex-1">
        <header className="hidden min-h-16 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8 lg:flex">
          <p className="text-sm font-medium text-slate-500">Panel de empresa</p>
          <div className="ml-auto">
            <AccionesCuenta tipo="empresa" />
          </div>
        </header>
        <AvisoSolicitudEmpresa />
        <ContenidoAnimado>{children}</ContenidoAnimado>
        <footer className="mt-12 border-t border-slate-200 bg-white">
          <div className="mx-auto w-full max-w-7xl px-5 py-6 text-sm text-slate-500 sm:px-8">
            Plataforma de conexión entre empresas y talento técnico especializado.
          </div>
        </footer>
      </div>
    </div>
  );
}
