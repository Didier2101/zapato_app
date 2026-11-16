import Link from "next/link";
import { ArrowUpRight, Building2, Handshake, Home, LogIn, Menu, Users, UserRound } from "lucide-react";
import { EnlacePublicoActivo } from "@/componentes/navegacion/EnlacePublicoActivo";
import { LogoMarca } from "@/componentes/navegacion/LogoMarca";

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

export function CabeceraPublica() {
  return (
    <header className="sticky top-0 z-30 bg-brand-white">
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
                key={enlace.etiqueta}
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
  );
}
