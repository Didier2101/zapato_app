"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, RefreshCw, X } from "lucide-react";
import { IndicadorCarga } from "@/componentes/navegacion/IndicadorCarga";
import { useCriterioActivoSwal } from "@/componentes/notificaciones/CriterioActivoSwal";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { decidirDesactivacion, listarSolicitudesDesactivacion } from "@/servicios/cuenta.service";
import { ErrorApi } from "@/servicios/expertos.service";
import { motivosDesactivacion } from "@/funcionalidades/expertos/esquemas/desactivacion.schema";

export function SolicitudesDesactivacion() {
  const confirmar = useCriterioActivoSwal();
  const [procesando, setProcesando] = useState<string | null>(null);
  const consulta = useQuery({ queryKey: ["admin", "solicitudes-desactivacion"], queryFn: listarSolicitudesDesactivacion });
  async function decidir(id: string, decision: "aprobar" | "rechazar") {
    const aceptado = await confirmar({
      titulo: decision === "aprobar" ? "¿Desactivar esta cuenta?" : "¿Rechazar esta solicitud?",
      mensaje: decision === "aprobar" ? "El experto perderá el acceso y dejará de aparecer como candidato. Sus datos se conservarán." : "El experto conservará el acceso a su cuenta.",
      confirmar: decision === "aprobar" ? "Desactivar" : "Rechazar",
      cancelar: "Cancelar",
    });
    if (!aceptado) return;
    setProcesando(id);
    try {
      await decidirDesactivacion(id, decision);
      toast.success(decision === "aprobar" ? "Cuenta desactivada." : "Solicitud rechazada.");
      await consulta.refetch();
    } catch (error: unknown) {
      toast.error(error instanceof ErrorApi ? error.message : "No se pudo revisar la solicitud.");
    } finally {
      setProcesando(null);
    }
  }
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
      <h1 className="text-3xl font-semibold">Solicitudes de desactivación</h1>
      <p className="mt-3 text-slate-600">Revisa las solicitudes. Aprobar desactiva la cuenta y conserva sus datos.</p>
      {consulta.isPending ? <IndicadorCarga mensaje="Cargando solicitudes..." /> : consulta.isError ? (
        <div role="alert" className="mt-6 rounded-xl bg-red-50 p-5 text-red-800">
          <p>{consulta.error instanceof ErrorApi ? consulta.error.message : "No se pudieron cargar las solicitudes."}</p>
          <button type="button" aria-label="Reintentar consulta" className="mt-3 inline-flex gap-2 font-semibold underline" onClick={() => void consulta.refetch()}><RefreshCw aria-hidden="true" size={17} /><span className="max-lg:sr-only">Reintentar</span></button>
        </div>
      ) : consulta.data.length === 0 ? (
        <p className="mt-6 rounded-xl border border-slate-200 bg-white p-5 text-slate-600">No hay solicitudes pendientes.</p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {consulta.data.map((solicitud) => (
            <li key={solicitud.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
              <div>
                <p className="font-semibold capitalize">{[solicitud.nombres, solicitud.apellidos].filter(Boolean).join(" ") || "Experto sin nombre"}</p>
                <p className="text-sm text-slate-600">{solicitud.correo}</p>
                <p className="mt-1 text-sm text-slate-500">Solicitada: {new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeStyle: "short" }).format(new Date(solicitud.creado_en))}</p>
                <p className="mt-3 text-sm text-slate-700"><span className="font-semibold">Motivo: </span>{solicitud.motivo ? motivosDesactivacion[solicitud.motivo] : "No especificado (solicitud anterior)"}</p>
                {solicitud.detalle_motivo && <p className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-600">{solicitud.detalle_motivo}</p>}
              </div>
              <div className="flex gap-2">
                <button type="button" disabled={procesando !== null} onClick={() => void decidir(solicitud.id, "rechazar")} aria-label={`Rechazar solicitud de ${solicitud.correo}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-4 font-semibold text-slate-700 disabled:opacity-60"><X aria-hidden="true" size={18} /><span className="max-lg:sr-only">Rechazar</span></button>
                <button type="button" disabled={procesando !== null} onClick={() => void decidir(solicitud.id, "aprobar")} aria-label={`Desactivar cuenta de ${solicitud.correo}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-red-700 px-4 font-semibold text-white disabled:opacity-60"><Check aria-hidden="true" size={18} /><span className="max-lg:sr-only">Desactivar</span></button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

