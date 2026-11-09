import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowUpRight, Building2, Handshake, Home, LogIn, Menu, Users, UserRound } from "lucide-react";
import { ContenidoAnimado } from "@/componentes/navegacion/ContenidoAnimado";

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
    <div className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex min-h-20 w-full max-w-[1280px] items-center justify-between gap-3 px-6 py-3 sm:px-10 lg:px-12">
          <Link className="flex shrink-0 items-center" href="/" aria-label="Zapatero a tu zapato, inicio">
            <Image
              src="/logo_zapatero.jpg"
              alt="Zapatero a tu zapato"
              width={1440}
              height={960}
              className="h-10 w-28 object-cover"
              priority
            />
          </Link>

          <nav
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex"
            aria-label="Navegación principal"
          >
            {enlacesHeader.map((enlace) => (
              <Link
                className="inline-flex items-center gap-1.5 whitespace-nowrap transition hover:text-blue-600"
                href={enlace.href}
                key={enlace.etiqueta}
              >
                <enlace.icono aria-hidden="true" size={16} /> {enlace.etiqueta}
              </Link>
            ))}
          </nav>

          <details className="group relative ml-auto lg:hidden">
            <summary className="grid h-10 w-10 cursor-pointer list-none place-items-center rounded-lg border border-slate-200 text-slate-700 marker:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700">
              <span className="sr-only">Abrir menú de navegación</span>
              <Menu aria-hidden="true" size={20} />
            </summary>
            <nav
              aria-label="Navegación principal"
              className="absolute right-0 top-12 z-40 grid w-64 gap-1 rounded-xl border border-slate-200 bg-white p-2 text-sm font-medium text-slate-700 shadow-xl"
            >
              {enlacesHeader.map((enlace) => (
                <Link
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 transition hover:bg-blue-50 hover:text-blue-700"
                  href={enlace.href}
                  key={enlace.href}
                >
                  <enlace.icono aria-hidden="true" size={16} /> {enlace.etiqueta}
                </Link>
              ))}
              <Link
                className="flex items-center gap-2 rounded-lg border-t border-slate-100 px-3 py-2.5 transition hover:bg-blue-50 hover:text-blue-700"
                href="/acceso"
              >
                <LogIn aria-hidden="true" size={16} /> Ingresar
              </Link>
            </nav>
          </details>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <Link
              className="hidden text-sm font-semibold text-slate-600 transition hover:text-blue-600 lg:inline"
              href="/acceso"
            >
              Ingresar
            </Link>
            <Link
              className="inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:border-blue-200 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:text-sm"
              href="/registro"
            >
              <span className="max-lg:sr-only">Crear cuenta</span>
              <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </div>
      </header>

      <ContenidoAnimado>{children}</ContenidoAnimado>

      {mostrarPie && <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid w-full max-w-[1280px] gap-8 px-6 py-12 sm:px-10 md:grid-cols-[1fr_auto_auto] md:gap-16 lg:px-12">
          <div>
            <Link className="font-semibold text-slate-800" href="/">
              Zapatero a tu zapato
            </Link>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
              Conectamos lo que necesitas con quien sabe hacerlo.
            </p>
          </div>
          <nav
            aria-label="Comunidad"
            className="flex flex-col items-start gap-3 text-sm text-slate-600"
          >
            <span className="mb-1 text-xs font-semibold text-slate-900">La comunidad</span>
            {enlacesNavegacion.slice(0, 2).map((enlace) => (
              <Link
                className="transition hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
                href={enlace.href}
                key={enlace.href}
              >
                {enlace.etiqueta} <ArrowUpRight aria-hidden="true" className="inline" size={14} />
              </Link>
            ))}
          </nav>
          <nav
            aria-label="Información de la plataforma"
            className="flex flex-col items-start gap-3 text-sm text-slate-600"
          >
            <span className="mb-1 text-xs font-semibold text-slate-900">La plataforma</span>
            {enlacesNavegacion.slice(2).map((enlace) => (
              <Link
                className="transition hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
                href={enlace.href}
                key={enlace.href}
              >
                {enlace.etiqueta}
              </Link>
            ))}
          </nav>
        </div>
      </footer>}
    </div>
  );
}
