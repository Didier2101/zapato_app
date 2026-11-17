"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { z } from "zod";
import { marcarRespuestaEmpresaVista } from "@/servicios/notificaciones.service";
import { ErrorApi } from "@/servicios/expertos.service";

const esquemaEvento = z.object({
  respuestas_solicitud: z.array(
    z.object({
      evento_id: z.uuid(),
      necesidad_id: z.uuid(),
      titulo: z.string(),
      tipo_evento: z.string(),
      mensaje: z.string(),
    }),
  ),
});

type RespuestaSolicitud = z.infer<
  typeof esquemaEvento
>["respuestas_solicitud"][number];

export function AvisoSolicitudEmpresa() {
  const [avisos, setAvisos] = useState<RespuestaSolicitud[]>([]);
  const [errorConexion, setErrorConexion] = useState<string | null>(null);
  const [errorLectura, setErrorLectura] = useState<string | null>(null);
  const [guardando, setGuardando] = useState<string | null>(null);

  useEffect(() => {
    const base = (process.env.NEXT_PUBLIC_API_URL ?? "/api/v1").replace(/\/$/, "");
    const eventos = new EventSource(`${base}/notificaciones/empresa/eventos`, {
      withCredentials: true,
    });

    eventos.onmessage = (evento) => {
      try {
        const resultado = esquemaEvento.safeParse(JSON.parse(evento.data));
        if (!resultado.success) {
          throw new Error("Formato de notificaciones inválido.");
        }
        setAvisos(resultado.data.respuestas_solicitud);
        setErrorConexion(null);
      } catch {
        eventos.close();
        setErrorConexion(
          "Las notificaciones recibidas tienen un formato inválido. Recarga la página.",
        );
      }
    };
    eventos.onerror = () =>
      setErrorConexion(
        "Conexión de notificaciones interrumpida. Intentando reconectar.",
      );
    eventos.addEventListener("fallo", () =>
      setErrorConexion(
        "No se pudieron actualizar las notificaciones. Intentando reconectar.",
      ),
    );
    eventos.addEventListener("sesion-expirada", () => {
      eventos.close();
      setErrorConexion("La sesión expiró. Inicia sesión nuevamente.");
    });
    return () => eventos.close();
  }, []);

  async function cerrarAviso(eventoId: string) {
    setGuardando(eventoId);
    setErrorLectura(null);
    try {
      await marcarRespuestaEmpresaVista(eventoId);
      setAvisos((actuales) =>
        actuales.filter((aviso) => aviso.evento_id !== eventoId),
      );
    } catch (error: unknown) {
      setErrorLectura(
        error instanceof ErrorApi
          ? error.message
          : "No se pudo guardar la lectura de la notificación.",
      );
    } finally {
      setGuardando(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-8">
      {errorConexion && (
        <p
          className="mt-4 rounded-xl bg-brand-gray-50 p-4 text-sm text-brand-navy"
          role="status"
        >
          {errorConexion}
        </p>
      )}
      {avisos.map((aviso) => (
        <aside
          className="mt-4 flex items-start gap-3 rounded-xl border border-brand-amber/30 bg-brand-gray-50 p-4 text-sm text-brand-navy"
          key={aviso.evento_id}
          role="status"
        >
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{aviso.mensaje}</p>
            <p className="mt-1">{aviso.titulo}</p>
            <Link
              className="mt-2 inline-block font-semibold underline underline-offset-2"
              href={`/empresas/necesidades/${aviso.necesidad_id}`}
            >
              Ver necesidad
            </Link>
            {errorLectura && (
              <p className="mt-2 text-red-700" role="alert">
                {errorLectura}
              </p>
            )}
          </div>
          <button
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-semibold hover:bg-brand-white disabled:opacity-50"
            disabled={guardando === aviso.evento_id}
            onClick={() => void cerrarAviso(aviso.evento_id)}
            type="button"
            aria-label="Marcar notificación de solicitud como leída"
          >
            <X aria-hidden="true" size={18} />
            <span className="max-lg:sr-only">Entendido</span>
          </button>
        </aside>
      ))}
    </div>
  );
}
