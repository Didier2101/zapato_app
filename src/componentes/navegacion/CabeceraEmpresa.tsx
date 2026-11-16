"use client";

import { Building2, ClipboardList, LayoutDashboard } from "lucide-react";
import { NavegacionPanel } from "@/componentes/navegacion/NavegacionPanel";
import type { EnlacePanel } from "@/componentes/navegacion/NavegacionPanel";

const enlaces: EnlacePanel[] = [
  { href: "/empresas", etiqueta: "Dashboard", icono: LayoutDashboard, exacto: true },
  { href: "/empresas/mi-empresa", etiqueta: "Mi empresa", icono: Building2 },
  { href: "/empresas/necesidades", etiqueta: "Mis necesidades", icono: ClipboardList },
];

export function CabeceraEmpresa() {
  return (
    <NavegacionPanel
      ariaLabel="Navegación de empresa"
      baseHref="/empresas"
      descripcion="Gestiona tu empresa y tus necesidades técnicas."
      enlaces={enlaces}
      nombreEspacio="Espacio empresarial"
      tipoCuenta="empresa"
      tituloMenu="Menú de empresa"
    />
  );
}
