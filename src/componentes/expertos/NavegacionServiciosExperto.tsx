"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CircleDollarSign } from "lucide-react";

const enlaces = [
  { href: "/expertos/servicios", etiqueta: "Servicios y disponibilidad", icono: CircleDollarSign },
  { href: "/expertos/servicios/agenda", etiqueta: "Agenda", icono: CalendarDays },
];

export function NavegacionServiciosExperto() {
  const pathname = usePathname().replace(/^\/expertos\/[0-9a-f-]{36}(?=\/)/i, "/expertos");
  return (
    <nav aria-label="Secciones de servicios y agenda" className="my-7 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
      {enlaces.map(({ href, etiqueta, icono: Icono }) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition ${pathname === href ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-white hover:text-blue-700"}`}>
          <Icono aria-hidden="true" size={18} />{etiqueta}
        </Link>
      ))}
    </nav>
  );
}
