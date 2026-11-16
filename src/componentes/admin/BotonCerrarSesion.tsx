"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useCriterioActivoSwal } from "@/componentes/notificaciones/CriterioActivoSwal";
import { cerrarSesion } from "@/servicios/autenticacion.service";

export function BotonCerrarSesion({
  mostrarTextoSiempre = false,
}: {
  mostrarTextoSiempre?: boolean;
}) {
  const router = useRouter();
  const confirmar = useCriterioActivoSwal();
  const salidaPendiente = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);

  async function salir() {
    if (salidaPendiente.current) return;
    salidaPendiente.current = true;
    setCargando(true);
    try {
      const aceptado = await confirmar({
        titulo: "¿Seguro que quieres cerrar sesión?",
        mensaje: "Tendrás que iniciar sesión de nuevo para acceder a tu cuenta.",
        confirmar: "Sí, salir",
        cancelar: "No",
      });
      if (!aceptado) return;
      setError(null);
      await cerrarSesion();
      router.replace("/acceso");
      router.refresh();
    } catch {
      setError("No se pudo cerrar la sesión. Intenta de nuevo.");
    } finally {
      salidaPendiente.current = false;
      setCargando(false);
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-4 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy disabled:cursor-wait disabled:opacity-60"
        type="button"
        onClick={salir}
        disabled={cargando}
      >
        <LogOut aria-hidden="true" size={18} />
        <span className={mostrarTextoSiempre ? undefined : "max-lg:sr-only"}>
          {cargando ? "Saliendo..." : "Cerrar sesión"}
        </span>
      </button>
      {error && <span className="text-sm text-red-700" role="alert">{error}</span>}
    </span>
  );
}

