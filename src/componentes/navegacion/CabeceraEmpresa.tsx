import Link from "next/link";
import { Building2, ClipboardList, LayoutDashboard } from "lucide-react";
import { AccionesCuenta } from "@/componentes/navegacion/AccionesCuenta";
import { EnlacePublicoActivo } from "@/componentes/navegacion/EnlacePublicoActivo";
import { LogoMarca } from "@/componentes/navegacion/LogoMarca";

const enlaces = [
  { href: "/empresas", etiqueta: "Dashboard", icono: LayoutDashboard },
  { href: "/empresas/mi-empresa", etiqueta: "Mi empresa", icono: Building2 },
  { href: "/empresas/necesidades", etiqueta: "Mis necesidades", icono: ClipboardList },
];

export function CabeceraEmpresa() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link
          className="font-semibold tracking-tight text-slate-950 no-underline"
          href="/empresas"
          aria-label="Criterio Activo, inicio de empresa"
        >
          <LogoMarca className="text-lg font-bold tracking-tight" />
        </Link>
        <nav className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-medium text-slate-500" aria-label="Navegación de empresa">
          {enlaces.map(({ href, etiqueta, icono: Icono }) => (
            <EnlacePublicoActivo
              className="inline-flex items-center gap-1.5 transition hover:text-brand-amber"
              href={href}
              key={href}
            >
              <Icono aria-hidden="true" size={16} /> {etiqueta}
            </EnlacePublicoActivo>
          ))}
          <AccionesCuenta tipo="empresa" />
        </nav>
      </div>
    </header>
  );
}
