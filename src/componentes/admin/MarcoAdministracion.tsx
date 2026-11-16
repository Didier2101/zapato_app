"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { CabeceraAdministracion } from "@/componentes/admin/CabeceraAdministracion";
import { ContenidoAnimado } from "@/componentes/navegacion/ContenidoAnimado";
import { useNotificacionesAdministracion } from "@/funcionalidades/notificaciones/useNotificacionesAdministracion";

type Props = {
  children: ReactNode;
};

export function MarcoAdministracion({ children }: Props) {
  const pathname = usePathname();
  const { contadores, error } = useNotificacionesAdministracion();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <CabeceraAdministracion pathname={pathname} contadores={contadores} error={error} />
      <div className="lg:pl-72">
        <ContenidoAnimado>{children}</ContenidoAnimado>
        <footer className="mx-auto max-w-[1600px] border-t border-slate-200 px-5 py-5 text-xs text-slate-500 sm:px-8">
          Herramientas internas de administración · Sesión y decisiones protegidas
        </footer>
      </div>
    </div>
  );
}
