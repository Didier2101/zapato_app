"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  LayoutDashboard,
  Settings,
  Star,
  TextAlignEnd,
  UserRound,
  X,
} from "lucide-react";
import { AccionesCuenta } from "@/componentes/navegacion/AccionesCuenta";
import { EnlacePublicoActivo } from "@/componentes/navegacion/EnlacePublicoActivo";
import { LogoMarca } from "@/componentes/navegacion/LogoMarca";

const enlaces = [
  { href: "/expertos/dashboard", etiqueta: "Dashboard", icono: LayoutDashboard },
  { href: "/expertos/perfil", etiqueta: "Mi perfil", icono: UserRound },
  { href: "/expertos/servicios", etiqueta: "Servicios y agenda", icono: CalendarDays },
  { href: "/expertos/oportunidades", etiqueta: "Oportunidades", icono: BriefcaseBusiness },
  { href: "/expertos/cursos", etiqueta: "Mis cursos", icono: BookOpen },
  { href: "/expertos/valoraciones", etiqueta: "Valoraciones", icono: Star },
  { href: "/expertos/cuenta", etiqueta: "Mi cuenta", icono: Settings },
];

export function CabeceraExperto() {
  const pathname = usePathname();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const menu = useRef<HTMLDivElement>(null);
  const botonMenu = useRef<HTMLButtonElement>(null);
  const botonCerrar = useRef<HTMLButtonElement>(null);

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

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <Link
          className="flex h-20 items-center border-b border-slate-100 px-6"
          href="/expertos/dashboard"
          aria-label="Criterio Activo, inicio de experto"
        >
          <LogoMarca className="text-lg font-bold tracking-tight" />
        </Link>
        <div className="px-4 pt-7">
          <p className="px-3 text-[0.68rem] font-semibold uppercase tracking-[0.13em] text-slate-400">
            Espacio profesional
          </p>
          <nav className="mt-3 grid gap-1" aria-label="Navegación de experto">
            {enlaces.map(({ href, etiqueta, icono: Icono }) => (
              <EnlacePublicoActivo
                activeClassName="bg-brand-navy text-brand-white hover:bg-brand-navy"
                className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-950"
                href={href}
                key={href}
              >
                <Icono aria-hidden="true" size={19} />
                {etiqueta}
              </EnlacePublicoActivo>
            ))}
          </nav>
        </div>
        <div className="mt-auto border-t border-slate-100 p-5 text-xs leading-5 text-slate-500">
          Tu espacio para gestionar tu perfil y oportunidades.
        </div>
      </aside>

      <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between border-b border-slate-200 bg-white px-5 lg:hidden">
        <Link href="/expertos/dashboard" aria-label="Criterio Activo, inicio de experto">
          <LogoMarca className="text-base font-bold tracking-tight" />
        </Link>
        <div className="relative" ref={menu}>
          <button
            aria-controls="menu-experto"
            aria-expanded={menuAbierto}
            aria-haspopup="dialog"
            aria-label={menuAbierto ? "Cerrar menú de experto" : "Abrir menú de experto"}
            className="grid h-11 w-11 place-items-center rounded-lg border border-slate-200 text-slate-700"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
            ref={botonMenu}
            type="button"
          >
            <TextAlignEnd aria-hidden="true" size={22} />
          </button>

          {menuAbierto && (
            <div
              aria-labelledby="menu-experto-titulo"
              className="absolute right-0 top-full z-50 mt-2 max-h-[calc(100dvh-5rem)] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-brand-navy shadow-2xl sm:p-6"
              id="menu-experto"
              role="dialog"
            >
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.13em] text-slate-400">Espacio profesional</p>
                  <h2 className="mt-1 text-lg font-semibold" id="menu-experto-titulo">Menú de experto</h2>
                </div>
                <button
                  aria-label="Cerrar menú de experto"
                  className="grid h-10 w-10 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
                  onClick={() => setMenuAbierto(false)}
                  ref={botonCerrar}
                  type="button"
                >
                  <X aria-hidden="true" size={20} />
                </button>
              </div>
              <section aria-label="Cuenta">
                <AccionesCuenta
                  tipo="experto"
                  mostrarTextoSiempre
                  contenidoIntermedio={
                    <nav className="grid gap-1" aria-label="Navegación de experto">
                      {enlaces.map(({ href, etiqueta, icono: Icono }) => {
                        const activo = pathname === href || pathname.startsWith(`${href}/`);
                        return (
                          <Link
                            aria-current={pathname === href ? "page" : undefined}
                            className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium transition ${
                              activo ? "bg-brand-navy text-brand-white hover:bg-brand-navy" : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                            }`}
                            href={href}
                            key={href}
                            onNavigate={() => setMenuAbierto(false)}
                          >
                            <Icono aria-hidden="true" size={19} />
                            {etiqueta}
                          </Link>
                        );
                      })}
                    </nav>
                  }
                />
              </section>
            </div>
          )}
        </div>
      </header>
    </>
  );
}
