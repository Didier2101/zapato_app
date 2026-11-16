"use client";

import { BookOpen, ClipboardList, LayoutDashboard, Settings, Star, UserRoundCheck, UserRoundX, UsersRound } from "lucide-react";
import type { ContadoresAdministracion } from "@/funcionalidades/notificaciones/useNotificacionesAdministracion";
import { NavegacionPanel } from "@/componentes/navegacion/NavegacionPanel";
import type { EnlacePanel } from "@/componentes/navegacion/NavegacionPanel";

type Props = {
  contadores: ContadoresAdministracion | null;
  error: string | null;
};

const enlaces: EnlacePanel[] = [
  { href: "/admin", etiqueta: "Resumen", icono: LayoutDashboard, exacto: true },
  { href: "/admin/necesidades", etiqueta: "Necesidades", icono: ClipboardList, contador: 0, etiquetaContador: "sin ver" },
  { href: "/admin/revisiones", etiqueta: "Revisión de expertos", icono: UserRoundCheck, contador: 0, etiquetaContador: "pendientes" },
  { href: "/admin/valoraciones", etiqueta: "Valoraciones", icono: Star },
  { href: "/admin/expertos", etiqueta: "Expertos", icono: UsersRound },
  { href: "/admin/solicitudes-desactivacion", etiqueta: "Solicitudes de cuenta", icono: UserRoundX, contador: 0, etiquetaContador: "pendientes" },
  { href: "/admin/cursos", etiqueta: "Cursos obligatorios", icono: BookOpen },
  { href: "/admin/configuracion-comercial", etiqueta: "Comisiones e IVA", icono: Settings },
];

export function CabeceraAdministracion({ contadores, error }: Props) {
  const enlacesConContadores = enlaces.map((enlace) => ({
    ...enlace,
    contador:
      enlace.href === "/admin/necesidades"
        ? contadores?.necesidades ?? 0
        : enlace.href === "/admin/revisiones"
          ? contadores?.revisiones ?? 0
          : enlace.href === "/admin/solicitudes-desactivacion"
            ? contadores?.solicitudes_cuenta ?? 0
            : undefined,
  }));

  return (
    <NavegacionPanel
      ariaLabel="Navegación de administración"
      baseHref="/admin"
      descripcion="Herramientas internas de administración."
      enlaces={enlacesConContadores}
      error={error}
      nombreEspacio="Espacio de trabajo"
      tipoCuenta="administracion"
      tituloMenu="Menú de administración"
    />
  );
}
