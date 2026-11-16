"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { TextAlignEnd, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AccionesCuenta } from "@/componentes/navegacion/AccionesCuenta";
import { BotonCerrarSesion } from "@/componentes/admin/BotonCerrarSesion";
import { LogoMarca } from "@/componentes/navegacion/LogoMarca";

export type EnlacePanel = {
  href: string;
  etiqueta: string;
  icono: LucideIcon;
  exacto?: boolean;
  contador?: number;
  etiquetaContador?: string;
};

type Props = {
  baseHref: string;
  nombreEspacio: string;
  tituloMenu: string;
  ariaLabel: string;
  tipoCuenta: "experto" | "empresa" | "administracion";
  enlaces: EnlacePanel[];
  descripcion: string;
  error?: string | null;
};

export function NavegacionPanel({
  baseHref,
  nombreEspacio,
  tituloMenu,
  ariaLabel,
  tipoCuenta,
  enlaces,
  descripcion,
  error,
}: Props) {
  const pathname = usePathname();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const botonMenu = useRef<HTMLButtonElement>(null);
  const botonCerrar = useRef<HTMLButtonElement>(null);
  const esAdministracion = tipoCuenta === "administracion";

  useEffect(() => {
    if (!menuAbierto) return;
    function cerrarAlHacerClickFuera(evento: MouseEvent) {
      if (evento.target instanceof Node && !menu.current?.contains(evento.target)) {
        setMenuAbierto(false);
      }
    }

    function cerrarConEscape(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        setMenuAbierto(false);
        botonMenu.current?.focus();
      }
    }

    document.addEventListener("pointerdown", cerrarAlHacerClickFuera);
    document.addEventListener("keydown", cerrarConEscape);
    botonCerrar.current?.focus();
    return () => {
      document.removeEventListener("pointerdown", cerrarAlHacerClickFuera);
      document.removeEventListener("keydown", cerrarConEscape);
    };
  }, [menuAbierto]);

  function enlaceActivo(enlace: EnlacePanel): boolean {
    return pathname === enlace.href
      || (!enlace.exacto && pathname.startsWith(`${enlace.href}/`));
  }

  function listaEnlaces(movil = false) {
    return enlaces.map((enlace) => {
      const activo = enlaceActivo(enlace);
      const etiquetaConteo = enlace.etiquetaContador ?? "pendientes";
      return (
        <Link
          aria-current={activo ? "page" : undefined}
          className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
            activo
              ? "bg-brand-navy text-brand-white hover:bg-brand-navy"
              : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
          }`}
          href={enlace.href}
          key={enlace.href}
          onNavigate={movil ? () => setMenuAbierto(false) : undefined}
        >
          <enlace.icono aria-hidden="true" size={19} />
          {enlace.etiqueta}
          {enlace.contador !== undefined && enlace.contador > 0 && (
            <span
              aria-label={`${enlace.contador} ${etiquetaConteo}`}
              className="ml-auto rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white"
            >
              {enlace.contador}
            </span>
          )}
        </Link>
      );
    });
  }

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <Link
          aria-label={`Criterio Activo, inicio de ${tipoCuenta}`}
          className="flex h-20 items-center border-b border-slate-100 px-6"
          href={baseHref}
        >
          <LogoMarca className="text-lg font-bold tracking-tight" />
        </Link>
        <div className="px-4 pt-7">
          <p className="px-3 text-[0.68rem] font-semibold uppercase tracking-[0.13em] text-slate-400">
            {nombreEspacio}
          </p>
          <nav aria-label={ariaLabel} className="mt-3 grid gap-1">
            {listaEnlaces()}
          </nav>
          {error && (
            <p className="mt-3 px-3 text-xs text-red-700" role="status">
              {error}
            </p>
          )}
        </div>
        <div className="mt-auto border-t border-slate-100 p-5">
          {esAdministracion ? (
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-3 rounded-2xl bg-brand-gray-50 p-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-navy text-xs font-semibold text-white">
                  AD
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium text-brand-navy">
                    Administrador
                  </span>
                  <span className="mt-0.5 block text-xs text-slate-500">
                    Panel administrativo
                  </span>
                </span>
              </div>
              <BotonCerrarSesion mostrarTextoSiempre />
            </div>
          ) : (
            <p className="text-xs leading-5 text-slate-500">{descripcion}</p>
          )}
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-5 lg:hidden">
        <Link href={baseHref} aria-label={`Criterio Activo, inicio de ${tipoCuenta}`}>
          <LogoMarca className="text-base font-bold tracking-tight" />
        </Link>
        <div className="relative" ref={menu}>
          <button
            aria-controls="menu-panel"
            aria-expanded={menuAbierto}
            aria-haspopup="dialog"
            aria-label={menuAbierto ? `Cerrar menú de ${tipoCuenta}` : `Abrir menú de ${tipoCuenta}`}
            className="grid h-11 w-11 place-items-center rounded-lg border border-slate-200 text-slate-700"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
            ref={botonMenu}
            type="button"
          >
            <TextAlignEnd aria-hidden="true" size={22} />
          </button>

          {menuAbierto && (
            <div
              aria-labelledby="menu-panel-titulo"
              className="absolute right-0 top-full z-50 mt-2 max-h-[calc(100dvh-5rem)] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-brand-navy shadow-2xl sm:p-6"
              id="menu-panel"
              role="dialog"
            >
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.13em] text-slate-400">
                    {nombreEspacio}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold" id="menu-panel-titulo">
                    {tituloMenu}
                  </h2>
                </div>
                <button
                  aria-label={`Cerrar menú de ${tipoCuenta}`}
                  className="grid h-10 w-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
                  onClick={() => setMenuAbierto(false)}
                  ref={botonCerrar}
                  type="button"
                >
                  <X aria-hidden="true" size={20} />
                </button>
              </div>
              {esAdministracion ? (
                <div className="grid gap-4">
                  <nav aria-label={ariaLabel} className="grid gap-1">
                    {listaEnlaces(true)}
                  </nav>
                  {error && <p className="text-xs text-red-700" role="status">{error}</p>}
                  <BotonCerrarSesion mostrarTextoSiempre />
                </div>
              ) : (
                <AccionesCuenta
                  tipo={tipoCuenta}
                  mostrarTextoSiempre
                  contenidoIntermedio={
                    <nav aria-label={ariaLabel} className="grid gap-1">
                      {listaEnlaces(true)}
                    </nav>
                  }
                />
              )}
            </div>
          )}
        </div>
      </header>
    </>
  );
}
