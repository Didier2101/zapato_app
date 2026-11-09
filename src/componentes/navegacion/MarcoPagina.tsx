import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { AccionesCuenta } from "@/componentes/navegacion/AccionesCuenta";
import { ContenidoAnimado } from "@/componentes/navegacion/ContenidoAnimado";
import { BookOpen, BriefcaseBusiness, Building2, CalendarDays, ClipboardList, LayoutDashboard, Settings, UserRound } from "lucide-react";
import { AvisoPerfilIncompleto } from "@/componentes/expertos/AvisoPerfilIncompleto";
import { AvisoPerfilAprobado } from "@/componentes/expertos/AvisoPerfilAprobado";

type Props = {
  children: ReactNode;
  tipo?: "empresa" | "experto";
};

const enlacesPorRol = {
  empresa: [
    { href: "/empresas", etiqueta: "Dashboard", icono: LayoutDashboard },
    { href: "/empresas/mi-empresa", etiqueta: "Mi empresa", icono: Building2 },
    { href: "/empresas/necesidades", etiqueta: "Mis necesidades", icono: ClipboardList },
  ],
  experto: [
    { href: "/expertos/dashboard", etiqueta: "Dashboard", icono: LayoutDashboard },
    { href: "/expertos/perfil", etiqueta: "Mi perfil", icono: UserRound },
    { href: "/expertos/servicios", etiqueta: "Servicios y agenda", icono: CalendarDays },
    { href: "/expertos/oportunidades", etiqueta: "Oportunidades", icono: BriefcaseBusiness },
    { href: "/expertos/cursos", etiqueta: "Mis cursos", icono: BookOpen },
    { href: "/expertos/cuenta", etiqueta: "Mi cuenta", icono: Settings },
  ],
} as const;

export function MarcoPagina({ children, tipo = "experto" }: Props) {
  const inicio = tipo === "empresa" ? "/empresas" : "/expertos/dashboard";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link
            className="font-semibold tracking-tight text-slate-950 no-underline"
            href={inicio}
            aria-label={`Zapatero a tu zapato, inicio de ${tipo}`}
          >
            <Image
              src="/logo_zapatero.jpg"
              alt="Zapatero a tu zapato"
              width={1440}
              height={960}
              className="h-11 w-32 object-cover"
              priority
            />
          </Link>
          <nav className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium text-slate-500" aria-label={`Navegación de ${tipo}`}>
            {enlacesPorRol[tipo].map((enlace) => (
              <Link
                className="inline-flex items-center gap-1.5 transition hover:text-blue-700"
                href={enlace.href}
                key={enlace.href}
              >
                <enlace.icono aria-hidden="true" size={16} /> {enlace.etiqueta}
              </Link>
            ))}
            <AccionesCuenta />
          </nav>
        </div>
      </header>
      {tipo === "experto" && <><AvisoPerfilAprobado /><AvisoPerfilIncompleto /></>}
      <ContenidoAnimado>{children}</ContenidoAnimado>
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto w-full max-w-7xl px-5 py-6 text-sm text-slate-500 sm:px-8">
          Plataforma de conexión entre empresas y talento técnico especializado.
        </div>
      </footer>
    </div>
  );
}
