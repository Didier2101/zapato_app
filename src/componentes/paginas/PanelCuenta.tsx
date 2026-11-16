import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Building2,
  ClipboardList,
  CreditCard,
  FileText,
  Settings,
  Star,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { TarjetaAnimada } from "@/componentes/navegacion/TarjetaAnimada";

type Seccion = {
  titulo: string;
  descripcion: string;
  icono: LucideIcon;
  href?: string;
};

const secciones: Record<"empresa" | "experto", Seccion[]> = {
  empresa: [
    { titulo: "Mis necesidades", descripcion: "Publica y gestiona tus necesidades técnicas y sus candidatos.", icono: ClipboardList, href: "/empresas/necesidades" },
    { titulo: "Mi empresa", descripcion: "Completa o actualiza la información de tu empresa.", icono: Building2, href: "/empresas/mi-empresa" },
    { titulo: "Mi cuenta", descripcion: "Correo, contraseña y solicitud de eliminación.", icono: Settings },
    { titulo: "Mis pagos", descripcion: "Consulta tus pagos cuando esté disponible la gestión de cobros.", icono: CreditCard },
    { titulo: "Mis facturas", descripcion: "Consulta tus facturas cuando esté disponible la facturación.", icono: FileText },
  ],
  experto: [
    { titulo: "Mi perfil", descripcion: "Consulta tu información profesional y tus documentos.", icono: UserRound, href: "/expertos/perfil" },
    { titulo: "Servicios y agenda", descripcion: "Administra tus tarifas, disponibilidad e intereses recibidos.", icono: CalendarDays, href: "/expertos/servicios" },
    { titulo: "Oportunidades", descripcion: "Consulta las necesidades compatibles con tu experiencia.", icono: ClipboardList, href: "/expertos/oportunidades" },
    { titulo: "Mis capacitaciones", descripcion: "Revisa los cursos y tu avance de formación.", icono: BookOpen, href: "/expertos/cursos" },
    { titulo: "Valoraciones", descripcion: "Puntuaciones y comentarios de consultorías finalizadas.", icono: Star, href: "/expertos/valoraciones" },
    { titulo: "Mi cuenta", descripcion: "Correo, contraseña y solicitud de desactivación.", icono: Settings, href: "/expertos/cuenta" },
    { titulo: "Mis pagos", descripcion: "Consulta tus pagos cuando esté disponible la gestión de cobros.", icono: CreditCard },
    { titulo: "Mis facturas", descripcion: "Consulta tus facturas cuando esté disponible la facturación.", icono: FileText },
  ],
};

export function PanelCuenta({ tipo }: { tipo: "empresa" | "experto" }) {
  const esExperto = tipo === "experto";

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="max-w-3xl">
        <p className={`text-xs font-bold uppercase tracking-[0.14em] ${esExperto ? "text-brand-amber" : "text-blue-700"}`}>
          {tipo === "empresa" ? "Espacio empresarial" : "Espacio profesional"}
        </p>
        <h1 className={`mt-3 text-3xl font-semibold tracking-tight sm:text-4xl ${esExperto ? "text-brand-navy" : "text-slate-950"}`}>Tu panel de control</h1>
        <p className={`mt-3 leading-7 ${esExperto ? "text-brand-navy" : "text-slate-600"}`}>
          {tipo === "empresa" ? "Gestiona tu empresa y encuentra la experiencia que necesitas." : "Gestiona tu perfil, formación y oportunidades en un solo lugar."}
        </p>
      </header>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {secciones[tipo].map(({ titulo, descripcion, icono: Icono, href }) => {
          const contenido = (
            <>
              <div className="flex items-start justify-between gap-3">
                <span className={`grid h-12 w-12 place-items-center rounded-xl ${esExperto ? "bg-brand-gray-50 text-brand-amber" : "bg-blue-50 text-blue-700"}`}><Icono aria-hidden="true" size={22} /></span>
                {href ? <ArrowUpRight aria-hidden="true" className={esExperto ? "text-brand-amber" : "text-slate-400"} size={20} /> : <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${esExperto ? "bg-brand-gray-50 text-brand-navy" : "bg-slate-100 text-slate-600"}`}>Próximamente</span>}
              </div>
              <h2 className={`mt-5 text-lg font-semibold ${esExperto ? "text-brand-navy" : "text-slate-950"}`}>{titulo}</h2>
              <p className={`mt-2 text-sm leading-6 ${esExperto ? "text-brand-navy" : "text-slate-600"}`}>{descripcion}</p>
            </>
          );
          return href ? (
            <TarjetaAnimada key={titulo}>
              <Link href={href} className={esExperto
                ? "block h-full rounded-2xl border border-transparent bg-brand-white p-6 text-brand-navy transition hover:border-brand-amber hover:bg-brand-gray-50 hover:shadow-sm"
                : "block h-full rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-300 hover:shadow-sm"}>{contenido}</Link>
            </TarjetaAnimada>
          ) : (
            <section key={titulo} className={esExperto
              ? "rounded-2xl border border-transparent bg-brand-white p-6 text-brand-navy"
              : "rounded-2xl border border-slate-200 bg-white p-6"}>{contenido}</section>
          );
        })}
      </div>
    </main>
  );
}
