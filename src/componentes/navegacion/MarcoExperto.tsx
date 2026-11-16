import type { ReactNode } from "react";
import { AccionesCuenta } from "@/componentes/navegacion/AccionesCuenta";
import { AvisoPerfilAprobado } from "@/componentes/expertos/AvisoPerfilAprobado";
import { AvisoPerfilIncompleto } from "@/componentes/expertos/AvisoPerfilIncompleto";
import { CabeceraExperto } from "@/componentes/navegacion/CabeceraExperto";
import { ContenidoAnimado } from "@/componentes/navegacion/ContenidoAnimado";

export function MarcoExperto({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-white text-brand-navy lg:flex">
      <CabeceraExperto />
      <div className="min-w-0 flex-1">
        <header className="hidden min-h-16 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8 lg:flex">
          <p className="hidden text-sm font-medium text-slate-500 lg:block">Panel de experto</p>
          <div className="ml-auto">
            <AccionesCuenta tipo="experto" />
          </div>
        </header>
        <AvisoPerfilAprobado />
        <AvisoPerfilIncompleto />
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
