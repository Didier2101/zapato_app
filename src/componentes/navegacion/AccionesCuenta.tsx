"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { useCriterioActivoSwal } from "@/componentes/notificaciones/CriterioActivoSwal";
import type { UsuarioSesion } from "@/funcionalidades/autenticacion/esquemas/autenticacion.schema";
import {
  cerrarSesion,
  consultarSesion,
} from "@/servicios/autenticacion.service";
import { ErrorApi } from "@/servicios/expertos.service";

type EstadoSesion =
  | { tipo: "cargando" }
  | { tipo: "anonima" }
  | { tipo: "autenticada"; usuario: UsuarioSesion }
  | { tipo: "error" };

export function AccionesCuenta({ tipo = "empresa" }: { tipo?: "empresa" | "experto" }) {
  const esExperto = tipo === "experto";
  const router = useRouter();
  const confirmar = useCriterioActivoSwal();
  const salidaPendiente = useRef(false);
  const [sesion, setSesion] = useState<EstadoSesion>({ tipo: "cargando" });
  const [saliendo, setSaliendo] = useState(false);

  useEffect(() => {
    let vigente = true;
    consultarSesion()
      .then((usuario) => {
        if (vigente) setSesion({ tipo: "autenticada", usuario });
      })
      .catch((error: unknown) => {
        if (!vigente) return;
        if (error instanceof ErrorApi && error.estadoHttp === 401) {
          setSesion({ tipo: "anonima" });
          return;
        }
        setSesion({ tipo: "error" });
      });

    return () => {
      vigente = false;
    };
  }, []);

  async function salir() {
    if (salidaPendiente.current) return;
    salidaPendiente.current = true;
    setSaliendo(true);
    try {
      const aceptado = await confirmar({
        titulo: "¿Seguro que quieres cerrar sesión?",
        mensaje: "Tendrás que iniciar sesión de nuevo para acceder a tu cuenta.",
        confirmar: "Sí, salir",
        cancelar: "No",
      });
      if (!aceptado) return;
      await cerrarSesion();
      toast.success("Sesión cerrada");
      router.replace("/acceso");
      router.refresh();
    } catch {
      toast.error("No se pudo cerrar la sesión. Intenta de nuevo.");
    } finally {
      salidaPendiente.current = false;
      setSaliendo(false);
    }
  }

  if (sesion.tipo === "cargando") {
    return (
      <span
        aria-label="Verificando sesión"
        className={`inline-flex h-10 w-24 animate-pulse rounded-md ${esExperto ? "bg-brand-gray-50" : "bg-slate-200"}`}
      />
    );
  }

  if (sesion.tipo === "anonima") {
    return (
      <Link
        className={esExperto
          ? "rounded-lg bg-brand-navy px-4 py-2.5 font-semibold text-brand-white transition hover:bg-brand-amber hover:text-brand-navy"
          : "rounded-lg bg-blue-700 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-800"}
        href="/acceso"
      >
        Ingresar
      </Link>
    );
  }

  if (sesion.tipo === "error") {
    return (
      <span
        className={`max-w-48 text-xs ${esExperto ? "text-brand-navy" : "text-red-700"}`}
        role="status"
      >
        No se pudo verificar la sesión
      </span>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span
        className={`max-w-48 truncate text-sm font-semibold ${esExperto ? "text-brand-navy" : "text-slate-900"}`}
        title={sesion.usuario.correo}
      >
        {sesion.usuario.nombre_completo?.trim() || sesion.usuario.correo}
      </span>
      <button
        className={esExperto
          ? "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-transparent bg-brand-white px-4 text-sm font-semibold text-brand-navy transition hover:border-brand-amber hover:text-brand-amber disabled:cursor-wait disabled:opacity-60"
          : "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 disabled:cursor-wait disabled:opacity-60"}
        type="button"
        onClick={salir}
        disabled={saliendo}
      >
        <LogOut aria-hidden="true" size={18} />
        <span className="max-lg:sr-only">{saliendo ? "Saliendo..." : "Salir"}</span>
      </button>
    </div>
  );
}
