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
    <nav aria-label="Secciones de servicios y agenda" className="my-7 flex flex-wrap justify-center gap-2 border-b border-brand-amber pb-4 sm:justify-start">
      {enlaces.map(({ href, etiqueta, icono: Icono }) => (
        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition ${pathname === href ? "bg-brand-amber text-brand-white" : "text-brand-navy hover:bg-brand-gray-50 hover:text-brand-amber"}`}>
          <Icono aria-hidden="true" size={18} />{etiqueta}
        </Link>
      ))}
    </nav>
  );
}
