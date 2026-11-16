"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Eye } from "lucide-react";
import { IndicadorCarga } from "@/componentes/navegacion/IndicadorCarga";
import { consultarSesion } from "@/servicios/autenticacion.service";
import {
  consultarNecesidadesEmpresa,
  consultarPerfilEmpresa,
} from "@/servicios/empresas.service";
import { ErrorApi } from "@/servicios/expertos.service";

function mostrarError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "No se pudieron cargar tus necesidades.";
}

function mostrarFecha(fecha: string): string {
  return new Intl.DateTimeFormat("es-CO", { dateStyle: "long" }).format(
    new Date(`${fecha}T00:00:00`),
  );
}

export function ListaNecesidadesEmpresa() {
  const router = useRouter();
  const consulta = useQuery({
    queryKey: ["empresa", "necesidades"],
    queryFn: async () => {
      const usuario = await consultarSesion();
      if (usuario.rol !== "empresa") {
        return {
          redireccion:
            usuario.rol === "administrador"
              ? "/admin"
              : usuario.rol === "experto"
                ? "/expertos/perfil"
                : "/",
        };
      }
      const perfil = await consultarPerfilEmpresa();
      if (!perfil.perfil_completo) return { redireccion: "/empresas/mi-empresa" };
      return { necesidades: await consultarNecesidadesEmpresa() };
    },
  });
  const redireccion = consulta.data?.redireccion ??
    (consulta.error instanceof ErrorApi && consulta.error.estadoHttp === 401 ? "/acceso" : null);

  useEffect(() => {
    if (redireccion) router.replace(redireccion);
  }, [redireccion, router]);

  if (consulta.isPending || redireccion) {
    return <IndicadorCarga mensaje="Cargando tus necesidades..." />;
  }
  const necesidades = consulta.data?.necesidades ?? [];
  const error = consulta.isError ? mostrarError(consulta.error) : null;

  const activas = necesidades.filter(
    (necesidad) => necesidad.estado === "publicada",
  );
  const desactivadas = necesidades.filter(
    (necesidad) => necesidad.estado !== "publicada",
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        className="text-sm font-semibold text-brand-amber underline underline-offset-2"
        href="/empresas"
      >
        Volver al espacio empresarial
      </Link>
      <header className="mt-5 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-sm font-semibold text-brand-amber">
            Gestión de demanda
          </p>
          <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em] text-slate-950">
            Mis necesidades
          </h1>
          <p className="mt-3 max-w-2xl leading-7 text-slate-600">
            Consulta los detalles y administra la publicación de cada
            necesidad.
          </p>
        </div>
        <Link
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy"
          href="/empresas/necesidades/nueva"
        >
          Crear necesidad
        </Link>
      </header>

      {error && (
        <p
          className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          role="alert"
        >
          {error}
        </p>
      )}

      {!error && (necesidades.length === 0 ? (
        <section className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-brand-gray-50 p-8 text-center">
          <h2 className="text-xl font-semibold text-slate-950">
            Aún no has publicado necesidades
          </h2>
          <p className="mx-auto mt-2 max-w-xl leading-6 text-slate-600">
            Crea tu primera necesidad para definir la fecha, horario y
            especialista que requiere tu empresa.
          </p>
          <Link
            className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy"
            href="/empresas/necesidades/nueva"
          >
            Publicar primera necesidad
          </Link>
        </section>
      ) : (
        <div className="mt-8 grid gap-8">
          {[
            { titulo: "Publicadas", elementos: activas },
            { titulo: "Desactivadas", elementos: desactivadas },
          ].map(({ titulo, elementos }) => (
            <section key={titulo}>
              <h2 className="text-xl font-semibold text-slate-950">
                {titulo}{" "}
                <span className="font-normal text-slate-500">
                  ({elementos.length})
                </span>
              </h2>
              {elementos.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  No tienes necesidades {titulo.toLowerCase()}.
                </p>
              ) : (
                <ul className="mt-4 grid gap-4 md:grid-cols-2">
                  {elementos.map((necesidad) => (
                    <li key={necesidad.id}>
                      <article className="flex h-full flex-col rounded-2xl bg-brand-gray-50 p-5">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-semibold text-slate-950">
                            {necesidad.titulo}
                          </h3>
                          <span
                            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              necesidad.estado === "publicada"
                                ? "bg-emerald-50 text-emerald-800"
                                : "bg-brand-gray-50 text-brand-navy"
                            }`}
                          >
                            {necesidad.estado === "publicada"
                              ? "Publicada"
                              : "Desactivada"}
                          </span>
                        </div>
                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">
                          {necesidad.descripcion}
                        </p>
                        <p className="mt-3 text-sm text-slate-600">
                          {necesidad.fecha_inicio
                            ? `${mostrarFecha(necesidad.fecha_inicio)} · ${
                                necesidad.tipo_duracion === "dias"
                                  ? `${necesidad.cantidad_duracion} día(s)`
                                  : `${necesidad.cantidad_duracion} hora(s)`
                              }`
                            : "Fecha pendiente"}
                        </p>
                        <Link
                          className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-lg border border-brand-amber bg-brand-navy px-4 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy"
                          href={`/empresas/necesidades/${necesidad.id}`}
                        >
                          <Eye aria-hidden="true" size={16} />
                          Ver
                          <ArrowRight aria-hidden="true" size={14} />
                        </Link>
                      </article>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      ))}
    </main>
  );
}
