"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KeyRound, Mail, Trash2 } from "lucide-react";

const enlaces = [
  { href: "/expertos/cuenta/contrasena", titulo: "Contraseña", icono: KeyRound },
  { href: "/expertos/cuenta/correo", titulo: "Correo", icono: Mail },
  { href: "/expertos/cuenta/eliminar-cuenta", titulo: "Solicitar desactivación", icono: Trash2 },
];

export function NavegacionCuentaExperto() {
  const pathname = usePathname();
  const ruta = pathname.replace(/^\/expertos\/[0-9a-f-]{36}(?=\/)/i, "/expertos");

  return (
    <nav aria-label="Opciones de la cuenta" className="my-7 grid gap-2 border-b border-brand-amber pb-4 sm:flex sm:flex-wrap">
      {enlaces.map(({ href, titulo, icono: Icono }) => (
        <Link key={href} href={href} aria-current={ruta === href ? "page" : undefined} className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg px-4 text-center text-sm font-semibold transition sm:w-auto ${ruta === href ? "bg-brand-amber text-brand-white" : "text-brand-navy hover:bg-brand-gray-50 hover:text-brand-amber"}`}>
          <Icono aria-hidden="true" size={18} />
          {titulo}
        </Link>
      ))}
    </nav>
  );
}
