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
    <nav aria-label="Opciones de la cuenta" className="my-7 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
      {enlaces.map(({ href, titulo, icono: Icono }) => (
        <Link key={href} href={href} aria-current={ruta === href ? "page" : undefined} className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition ${ruta === href ? "bg-blue-700 text-white" : "text-slate-600 hover:bg-white hover:text-blue-700"}`}>
          <Icono aria-hidden="true" size={18} />
          {titulo}
        </Link>
      ))}
    </nav>
  );
}
