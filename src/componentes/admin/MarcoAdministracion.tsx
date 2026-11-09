"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BookOpen, ClipboardList, LayoutDashboard, Settings, UserRoundCheck, UserRoundX, UsersRound } from "lucide-react";
import { BotonCerrarSesion } from "@/componentes/admin/BotonCerrarSesion";
import { ContenidoAnimado } from "@/componentes/navegacion/ContenidoAnimado";
import { useNotificacionesAdministracion, type ContadoresAdministracion } from "@/funcionalidades/notificaciones/useNotificacionesAdministracion";

type Props = {
  children: ReactNode;
};

const enlaces: { href: string; etiqueta: string; icono: typeof LayoutDashboard; contador?: keyof ContadoresAdministracion }[] = [
  { href: "/admin", etiqueta: "Resumen", icono: LayoutDashboard },
  { href: "/admin/necesidades", etiqueta: "Necesidades", icono: ClipboardList, contador: "necesidades" },
  { href: "/admin/revisiones", etiqueta: "Revisión de expertos", icono: UserRoundCheck, contador: "revisiones" },
  { href: "/admin/expertos", etiqueta: "Expertos", icono: UsersRound },
  { href: "/admin/solicitudes-desactivacion", etiqueta: "Solicitudes de cuenta", icono: UserRoundX, contador: "solicitudes_cuenta" },
  { href: "/admin/cursos", etiqueta: "Cursos obligatorios", icono: BookOpen },
  { href: "/admin/configuracion-comercial", etiqueta: "Comisiones e IVA", icono: Settings },
];

export function MarcoAdministracion({ children }: Props) {
  const pathname = usePathname();
  const { contadores, error } = useNotificacionesAdministracion();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900  ">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col border-r border-slate-200 bg-white   lg:flex">
        <Link className="flex h-[4.75rem] items-center gap-3 border-b border-slate-100 px-6 " href="/admin">
          <Image
            src="/logo_zapatero.jpg"
            alt="Zapatero a tu zapato"
            width={1440}
            height={960}
            className="h-9 w-28 object-cover"
          />
        </Link>

        <div className="px-4 pt-7">
          <p className="px-3 text-[0.68rem] font-semibold uppercase tracking-[0.13em] text-slate-400">
            Espacio de trabajo
          </p>
          <nav className="mt-3 grid gap-1" aria-label="Navegación de administración">
            {enlaces.map((enlace) => {
              const activo = pathname === enlace.href;
              return (
                <Link
                  aria-current={activo ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
                    activo
                      ? "bg-blue-600 text-white hover:bg-blue-700"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-950   "
                  }`}
                  href={enlace.href}
                  key={enlace.href}
                >
                  <span className="grid h-6 w-6 place-items-center text-base" aria-hidden="true">
                    <enlace.icono size={19} />
                  </span>
                  {enlace.etiqueta}
                  {enlace.contador && contadores && contadores[enlace.contador] > 0 && (
                    <span className="ml-auto rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white" aria-label={`${contadores[enlace.contador]} ${enlace.contador === "necesidades" ? "sin ver" : "pendientes"}`}>
                      {contadores[enlace.contador]}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
          {error && <p role="status" className="mt-3 px-3 text-xs text-red-700">{error}</p>}
        </div>

        <div className="mt-auto border-t border-slate-100 p-4 ">
          <div className="mb-4 flex items-center gap-3 rounded-2xl bg-slate-100 p-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-600 text-xs font-semibold text-white">
              AD
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-slate-900">
                Administrador
              </span>
              <span className="mt-0.5 block text-xs text-slate-500">
                Panel administrativo
              </span>
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 px-2">
            <BotonCerrarSesion />
          </div>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="border-b border-slate-200 bg-white lg:hidden">
          <div className="flex justify-end px-5 py-3">
            <BotonCerrarSesion />
          </div>
          <nav className="flex gap-2 overflow-x-auto border-t border-slate-100 px-5 py-2" aria-label="Navegación de administración">
            {enlaces.map((enlace) => {
              const activo = pathname === enlace.href;
              return (
                <Link
                  aria-current={activo ? "page" : undefined}
                  className={`inline-flex items-center gap-2 whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium ${
                    activo
                      ? "bg-blue-600 text-white"
                      : "text-slate-600"
                  }`}
                  href={enlace.href}
                  key={enlace.href}
                >
                  <enlace.icono aria-hidden="true" size={17} /> {enlace.etiqueta}
                  {enlace.contador && contadores && contadores[enlace.contador] > 0 && (
                    <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white" aria-label={`${contadores[enlace.contador]} ${enlace.contador === "necesidades" ? "sin ver" : "pendientes"}`}>
                      {contadores[enlace.contador]}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
          {error && <p role="status" className="px-5 pb-2 text-xs text-red-700">{error}</p>}
        </header>

        <ContenidoAnimado>{children}</ContenidoAnimado>

        <footer className="mx-auto max-w-[1600px] border-t border-slate-200 px-5 py-5 text-xs text-slate-500   sm:px-8">
          Herramientas internas de administración · Sesión y decisiones protegidas
        </footer>
      </div>
    </div>
  );
}
