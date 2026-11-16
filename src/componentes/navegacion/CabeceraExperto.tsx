"use client";

import {
  BookOpen,
  BriefcaseBusiness,
  CalendarDays,
  LayoutDashboard,
  Settings,
  Star,
  UserRound,
} from "lucide-react";
import { NavegacionPanel } from "@/componentes/navegacion/NavegacionPanel";
import type { EnlacePanel } from "@/componentes/navegacion/NavegacionPanel";

const enlaces: EnlacePanel[] = [
  { href: "/expertos/dashboard", etiqueta: "Dashboard", icono: LayoutDashboard, exacto: true },
  { href: "/expertos/perfil", etiqueta: "Mi perfil", icono: UserRound },
  { href: "/expertos/servicios", etiqueta: "Servicios y agenda", icono: CalendarDays },
  { href: "/expertos/oportunidades", etiqueta: "Oportunidades", icono: BriefcaseBusiness },
  { href: "/expertos/cursos", etiqueta: "Mis cursos", icono: BookOpen },
  { href: "/expertos/valoraciones", etiqueta: "Valoraciones", icono: Star },
  { href: "/expertos/cuenta", etiqueta: "Mi cuenta", icono: Settings },
];

export function CabeceraExperto() {
  return (
    <NavegacionPanel
      ariaLabel="Navegación de experto"
      baseHref="/expertos/dashboard"
      descripcion="Tu espacio para gestionar tu perfil y oportunidades."
      enlaces={enlaces}
      nombreEspacio="Espacio profesional"
      tipoCuenta="experto"
      tituloMenu="Menú de experto"
    />
  );
}
