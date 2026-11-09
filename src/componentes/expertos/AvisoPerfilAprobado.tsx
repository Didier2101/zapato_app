"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, X } from "lucide-react";
import { z } from "zod";
import { marcarAprobacionVista } from "@/servicios/notificaciones.service";
import { eventoPerfilActualizado } from "@/servicios/perfil-experto.service";
import { ErrorApi } from "@/servicios/expertos.service";

const esquemaEvento = z.object({ perfil_aprobado: z.uuid().nullable() });

export function AvisoPerfilAprobado() {
  const ruta = usePathname();
  const consultas = useQueryClient();
  const [aprobacion, setAprobacion] = useState<string | null>(null);
  const [errorConexion, setErrorConexion] = useState<string | null>(null);
  const [errorLectura, setErrorLectura] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (ruta === "/expertos/registro") return;
    const base = (process.env.NEXT_PUBLIC_API_URL ?? "/api/v1").replace(/\/$/, "");
    const eventos = new EventSource(`${base}/notificaciones/experto/eventos`, { withCredentials: true });

    eventos.onmessage = (evento) => {
      try {
        const resultado = esquemaEvento.safeParse(JSON.parse(evento.data));
        if (!resultado.success) throw new Error("Formato de notificaciones inválido.");
        setAprobacion(resultado.data.perfil_aprobado);
        setErrorConexion(null);
        if (resultado.data.perfil_aprobado) {
          window.dispatchEvent(new Event(eventoPerfilActualizado));
          void consultas.invalidateQueries({ queryKey: ["experto", "perfil-servicios"] });
        }
      } catch {
        eventos.close();
        setErrorConexion("Las notificaciones recibidas tienen un formato inválido. Recarga la página.");
      }
    };
    eventos.onerror = () => setErrorConexion("Conexión de notificaciones interrumpida. Intentando reconectar.");
    eventos.addEventListener("fallo", () => setErrorConexion("No se pudieron actualizar las notificaciones. Intentando reconectar."));
    eventos.addEventListener("sesion-expirada", () => {
      eventos.close();
      setErrorConexion("La sesión expiró. Inicia sesión nuevamente.");
    });
    return () => eventos.close();
  }, [consultas, ruta]);

  async function cerrarAviso() {
    if (!aprobacion) return;
    const eventoId = aprobacion;
    setGuardando(true);
    setErrorLectura(null);
    try {
      await marcarAprobacionVista(eventoId);
      setAprobacion((actual) => actual === eventoId ? null : actual);
    } catch (error: unknown) {
      setErrorLectura(error instanceof ErrorApi ? error.message : "No se pudo guardar la lectura de la notificación.");
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      {errorConexion && <p role="status" className="mx-auto mt-4 max-w-6xl rounded-xl bg-red-50 p-4 text-sm text-red-800">{errorConexion}</p>}
      {aprobacion && (
        <aside role="status" className="mx-auto mt-4 flex max-w-6xl items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
          <CheckCircle2 size={20} aria-hidden="true" className="shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Tu perfil fue aprobado por administración.</p>
            <p className="mt-1">Consulta tus cursos obligatorios y el estado de tu perfil para conocer los siguientes pasos.</p>
            <Link href="/expertos/cursos" className="mt-2 inline-block font-semibold underline">Ir a mis cursos</Link>
            {errorLectura && <p role="alert" className="mt-2 text-red-800">{errorLectura}</p>}
          </div>
          <button type="button" disabled={guardando} onClick={() => void cerrarAviso()} aria-label="Marcar notificación de aprobación como leída" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-semibold hover:bg-emerald-100 disabled:opacity-50">
            <X size={18} aria-hidden="true" /><span className="max-lg:sr-only">Entendido</span>
          </button>
        </aside>
      )}
    </>
  );
}
