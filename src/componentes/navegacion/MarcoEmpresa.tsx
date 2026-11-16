import type { ReactNode } from "react";
import { CabeceraEmpresa } from "@/componentes/navegacion/CabeceraEmpresa";
import { ContenidoAnimado } from "@/componentes/navegacion/ContenidoAnimado";

export function MarcoEmpresa({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <CabeceraEmpresa />
      <ContenidoAnimado>{children}</ContenidoAnimado>
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto w-full max-w-7xl px-5 py-6 text-sm text-slate-500 sm:px-8">
          Plataforma de conexión entre empresas y talento técnico especializado.
        </div>
      </footer>
    </div>
  );
}
