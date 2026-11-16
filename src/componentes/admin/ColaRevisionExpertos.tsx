"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, RefreshCw } from "lucide-react";
import type { FilaSeguimientoExperto } from "@/funcionalidades/admin/esquemas/revision-expertos.schema";
import { listarSeguimientoExpertos } from "@/servicios/administracion.service";
import { ErrorApi } from "@/servicios/expertos.service";

const estados: Record<FilaSeguimientoExperto["estado"], { etiqueta: string; estilo: string }> = {
  en_proceso: { etiqueta: "En proceso", estilo: "bg-brand-gray-50 text-brand-navy" },
  en_revision: { etiqueta: "En revisión", estilo: "bg-amber-50 text-amber-800" },
  admitido: { etiqueta: "Admitido", estilo: "bg-brand-gray-50 text-brand-navy" },
  en_cursos: { etiqueta: "En cursos", estilo: "bg-violet-50 text-violet-800" },
  activo: { etiqueta: "Activo", estilo: "bg-emerald-50 text-emerald-800" },
  requiere_correcciones: { etiqueta: "Requiere correcciones", estilo: "bg-red-50 text-red-800" },
};

function nombreParaFila(experto: FilaSeguimientoExperto): string {
  const nombre = [experto.nombres, experto.apellidos].filter(Boolean).join(" ");
  return nombre || experto.correo;
}

function mensajeError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "Ocurrió un error inesperado al cargar los expertos.";
}

export function ColaRevisionExpertos({ soloRevision = false }: { soloRevision?: boolean }) {
  const [expertos, setExpertos] = useState<FilaSeguimientoExperto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarExpertos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setExpertos(await listarSeguimientoExpertos());
    } catch (fallo) {
      setError(mensajeError(fallo));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    listarSeguimientoExpertos()
      .then((resultado) => {
        if (vigente) setExpertos(resultado);
      })
      .catch((fallo: unknown) => {
        if (vigente) setError(mensajeError(fallo));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  const visibles = soloRevision ? expertos.filter((experto) => experto.estado === "en_revision") : expertos;

  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-amber">
        Operaciones / Expertos
      </p>
      <h1 className="mt-3 text-3xl font-semibold leading-tight tracking-[-0.04em] text-slate-950 sm:text-4xl">
        {soloRevision ? "Revisión de expertos" : "Expertos"}
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
        Consulta en qué etapa está cada experto. Abre una fila para revisar sus
        datos, documentos y avance detallado.
      </p>

      <section className="mt-8 overflow-hidden rounded-2xl bg-brand-gray-50" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-7">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Lista de expertos</h2>
            {!cargando && !error && (
              <p className="mt-1 text-sm text-slate-500">
                {visibles.length} {visibles.length === 1 ? "registro" : "registros"}
              </p>
            )}
          </div>
          <button
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-white px-4 text-sm font-semibold text-brand-navy transition hover:bg-brand-gray-50 disabled:cursor-wait disabled:opacity-60"
            type="button"
            onClick={() => void cargarExpertos()}
            disabled={cargando}
          >
            <RefreshCw aria-hidden="true" size={17} />
            <span className="max-lg:sr-only">{cargando ? "Actualizando..." : "Actualizar"}</span>
          </button>
        </div>

        {cargando && (
          <p className="px-6 py-10 text-center text-slate-600" role="status">
            Cargando expertos...
          </p>
        )}
        {!cargando && error && (
          <div className="p-6 text-red-800" role="alert">
            <p>{error}</p>
            <button
              className="mt-3 inline-flex items-center gap-2 font-semibold underline"
              type="button"
              onClick={() => void cargarExpertos()}
            >
              <RefreshCw aria-hidden="true" size={17} /><span className="max-lg:sr-only">Intentar de nuevo</span>
            </button>
          </div>
        )}
        {!cargando && !error && visibles.length === 0 && (
          <p className="px-6 py-12 text-center text-slate-600">
            {soloRevision ? "No hay expertos pendientes de revisión." : "Aún no hay expertos registrados."}
          </p>
        )}
        {!cargando && !error && visibles.length > 0 && (
          <>
            <div className="hidden grid-cols-[minmax(220px,1.5fr)_minmax(180px,1fr)_minmax(150px,0.8fr)_52px] items-center gap-4 bg-brand-white px-6 py-3 text-xs font-bold uppercase tracking-wide text-slate-500 md:grid">
              <span>Experto</span>
              <span>Perfil</span>
              <span>Estado</span>
              <span className="sr-only">Detalle</span>
            </div>
            <ul className="divide-y divide-slate-200">
              {visibles.map((experto) => {
                const estado = estados[experto.estado];
                return (
                  <li key={experto.perfil_id}>
                    <Link
                      className="group grid min-h-[76px] grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 px-5 py-4 transition hover:bg-brand-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-amber md:grid-cols-[minmax(220px,1.5fr)_minmax(180px,1fr)_minmax(150px,0.8fr)_52px] md:gap-4 md:px-6"
                      href={`/admin/revisiones/${experto.perfil_id}`}
                      aria-label={`Ver detalle de ${nombreParaFila(experto)}, estado ${estado.etiqueta}`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-slate-950">
                          {nombreParaFila(experto)}
                        </span>
                        <span className="mt-1 block truncate text-sm text-slate-500 md:hidden">
                          {experto.titulo_profesional || experto.correo}
                        </span>
                      </span>
                      <span className="hidden min-w-0 truncate text-sm text-slate-600 md:block">
                        {experto.titulo_profesional || "Perfil por completar"}
                      </span>
                      <span className={`justify-self-start rounded-full px-3 py-1 text-xs font-semibold ${estado.estilo}`}>
                        {estado.etiqueta}
                      </span>
                      <span className="grid h-9 w-9 place-items-center rounded-full text-xl text-slate-400 transition group-hover:bg-brand-gray-50 group-hover:text-brand-amber" aria-hidden="true">
                        <ArrowRight size={18} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>
    </main>
  );
}
