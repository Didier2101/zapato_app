import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, Building2, Handshake, Home, LogIn, Menu, Users, UserRound } from "lucide-react";
import { ContenidoAnimado } from "@/componentes/navegacion/ContenidoAnimado";
import { EnlacePublicoActivo } from "@/componentes/navegacion/EnlacePublicoActivo";
import { LogoMarca } from "@/componentes/navegacion/LogoMarca";

type Props = {
  children: ReactNode;
  mostrarPie?: boolean;
};

const enlacesNavegacion = [
  { href: "/para-empresas", etiqueta: "Empresas", icono: Building2 },
  { href: "/para-expertos", etiqueta: "Expertos", icono: UserRound },
  { href: "/nosotros", etiqueta: "Quiénes somos", icono: Users },
  { href: "/trabaja-con-nosotros", etiqueta: "Trabaja con nosotros", icono: Handshake },
];

const enlacesHeader = [
  { href: "/", etiqueta: "Inicio", icono: Home },
  ...enlacesNavegacion,
];

export function MarcoPublico({ children, mostrarPie = true }: Props) {
  return (
    <div className="min-h-screen bg-brand-white text-brand-navy">
      <header className="sticky top-0 z-30  bg-brand-white">
        <div className="mx-auto flex min-h-20 w-full max-w-7xl items-center justify-between gap-3 px-8 py-2 sm:px-10 lg:px-12">
          <Link className="flex shrink-0 items-center" href="/" aria-label="Criterio Activo, inicio">
            <LogoMarca className="text-xl font-bold tracking-tight sm:text-2xl" />
          </Link>

          <nav
            className="hidden items-center gap-7 text-sm font-medium text-brand-navy lg:flex"
            aria-label="Navegación principal"
          >
            {enlacesHeader.map((enlace) => (
              <EnlacePublicoActivo
                activeClassName="bg-brand-amber text-brand-white"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-2 transition hover:bg-brand-gray-50 hover:text-brand-navy"
                href={enlace.href}
                key={enlace.etiqueta}
              >
                <enlace.icono aria-hidden="true" size={16} /> {enlace.etiqueta}
              </EnlacePublicoActivo>
            ))}
          </nav>

          <details className="group relative ml-auto lg:hidden">
            <summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-lg border border-brand-navy text-brand-navy marker:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber">
              <span className="sr-only">Abrir menú de navegación</span>
              <Menu aria-hidden="true" size={20} />
            </summary>
            <nav
              aria-label="Navegación principal"
              className="absolute right-0 top-12 z-40 grid w-64 gap-1 rounded-xl border border-brand-navy bg-brand-white p-2 text-sm font-medium text-brand-navy"
            >
              {enlacesHeader.map((enlace) => (
                <EnlacePublicoActivo
                  activeClassName="bg-brand-amber text-brand-white"
                  className="flex items-center gap-2 rounded-md px-3 py-2.5 transition hover:bg-brand-gray-50 hover:text-brand-navy"
                  href={enlace.href}
                  key={enlace.href}
                >
                  <enlace.icono aria-hidden="true" size={16} /> {enlace.etiqueta}
                </EnlacePublicoActivo>
              ))}
              <EnlacePublicoActivo
                className="flex items-center gap-2 rounded-md px-3 py-2.5 transition hover:bg-brand-gray-50 hover:text-brand-navy"
                href="/acceso"
              >
                <LogIn aria-hidden="true" size={16} /> Ingresar
              </EnlacePublicoActivo>
            </nav>
          </details>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <EnlacePublicoActivo
              className="hidden rounded-md px-3 py-2 text-sm font-semibold text-brand-navy transition hover:bg-brand-gray-50 hover:text-brand-navy lg:inline"
              href="/acceso"
            >
              Ingresar
            </EnlacePublicoActivo>
            <Link
              className="inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-md border border-brand-amber bg-brand-navy px-3 text-xs font-semibold text-brand-white transition hover:bg-brand-amber hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber sm:text-sm"
              href="/registro"
            >
              <span className="max-lg:sr-only">Crear cuenta</span>
              <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </div>
      </header>

      <ContenidoAnimado>{children}</ContenidoAnimado>

      {mostrarPie && <footer className="bg-brand-navy text-brand-white">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-12 sm:px-10 md:grid-cols-[1fr_auto_auto] md:gap-16 lg:px-12">
          <div>
            <EnlacePublicoActivo
              activeClassName="bg-brand-amber text-brand-navy"
              className="inline-flex rounded-md px-2 py-1 font-semibold transition hover:bg-brand-gray-50 hover:text-brand-navy"
              href="/"
            >
              Criterio Activo
            </EnlacePublicoActivo>
            <p className="mt-2 max-w-md text-sm leading-6 text-brand-white">
              Plataforma B2B para conectar empresas con profesionales sénior especializados.
            </p>
          </div>
          <nav
            aria-label="Comunidad"
            className="flex flex-col items-start gap-3 text-sm text-brand-white"
          >
            <span className="mb-1 text-xs font-semibold text-brand-white underline decoration-brand-amber underline-offset-4">La comunidad</span>
            {enlacesNavegacion.slice(0, 2).map((enlace) => (
              <EnlacePublicoActivo
                activeClassName="bg-brand-amber text-brand-navy"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
                href={enlace.href}
                key={enlace.href}
              >
                {enlace.etiqueta} <ArrowUpRight aria-hidden="true" className="inline" size={14} />
              </EnlacePublicoActivo>
            ))}
          </nav>
          <nav
            aria-label="Información de la plataforma"
            className="flex flex-col items-start gap-3 text-sm text-brand-white"
          >
            <span className="mb-1 text-xs font-semibold text-brand-white underline decoration-brand-amber underline-offset-4">La plataforma</span>
            {enlacesNavegacion.slice(2).map((enlace) => (
              <EnlacePublicoActivo
                activeClassName="bg-brand-amber text-brand-navy"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
                href={enlace.href}
                key={enlace.href}
              >
                {enlace.etiqueta}
              </EnlacePublicoActivo>
            ))}
          </nav>
        </div>
      </footer>}
    </div>
  );
}
