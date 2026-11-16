"use client";

import Link from "next/link";
import { UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { FormularioPerfilExperto } from "@/componentes/expertos/FormularioPerfilExperto";
import { FotoPerfilExperto } from "@/componentes/expertos/FotoPerfilExperto";
import type { PerfilExperto } from "@/funcionalidades/expertos/esquemas/perfil-experto.schema";
import {
  consultarMiPerfilExperto,
  urlDescargaDocumentoExperto,
} from "@/servicios/perfil-experto.service";
import { ErrorApi } from "@/servicios/expertos.service";

const estados = {
  pendiente: {
    titulo: "En revisión",
    detalle: "Estamos revisando la información de tu perfil.",
    estilo: "bg-brand-gray-50 text-brand-navy ring-brand-amber   ",
  },
  borrador: {
    titulo: "Perfil incompleto",
    detalle: "Completa tus datos y documentos para solicitar aprobación.",
    estilo: "bg-brand-gray-50 text-brand-navy ring-brand-amber",
  },
  verificado: {
    titulo: "Perfil aprobado",
    detalle: "Tu perfil técnico fue aprobado. Completa los cursos obligatorios para terminar la activación.",
    estilo: "bg-brand-gray-50 text-brand-navy ring-brand-amber   ",
  },
  rechazado: {
    titulo: "Requiere atención",
    detalle: "Tu perfil no fue aprobado. Contacta al equipo para conocer los pasos siguientes.",
    estilo: "bg-brand-gray-50 text-brand-navy ring-brand-amber   ",
  },
} as const;

function ListaDatos({
  titulo,
  elementos,
  vacio,
}: {
  titulo: string;
  elementos: string[];
  vacio: string;
}) {
  return (
    <section>
      <h3 className="text-sm font-bold text-brand-navy ">{titulo}</h3>
      {elementos.length ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {elementos.map((elemento) => (
            <li
              className="rounded-full bg-brand-gray-50 px-3 py-1.5 text-sm text-brand-navy  "
              key={elemento}
            >
              {elemento}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-brand-navy ">{vacio}</p>
      )}
    </section>
  );
}

export function PanelPerfilExperto() {
  const [perfil, setPerfil] = useState<PerfilExperto | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [estadoHttp, setEstadoHttp] = useState<number | undefined>();

  useEffect(() => {
    let vigente = true;
    consultarMiPerfilExperto()
      .then((resultado) => {
        if (vigente) setPerfil(resultado);
      })
      .catch((fallo: unknown) => {
        const mensaje =
          fallo instanceof ErrorApi
            ? fallo.message
            : "No se pudo cargar tu perfil.";
        if (vigente) {
          setError(mensaje);
          if (fallo instanceof ErrorApi) {
            setEstadoHttp(fallo.estadoHttp);
            if (fallo.estadoHttp === 401) {
              toast.error("Tu sesión expiró. Inicia sesión de nuevo.");
            }
          }
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, []);

  if (cargando) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16 text-brand-navy ">
        <p role="status">Cargando tu perfil...</p>
      </main>
    );
  }

  if (error || !perfil) {
    const accesoDenegado = estadoHttp === 403;
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <section className="rounded-xl bg-brand-gray-50 p-6 text-brand-navy">
          <h1 className="text-2xl font-semibold tracking-tight">
            {accesoDenegado
              ? "Esta sección es exclusiva para expertos"
              : "No pudimos mostrar tu perfil"}
          </h1>
          <p className="mt-2">{error ?? "No se encontró el perfil asociado a esta cuenta."}</p>
          <Link
            className="mt-5 inline-flex font-semibold underline"
            href={accesoDenegado ? "/" : estadoHttp === 404 ? "/expertos/registro" : "/acceso"}
          >
            {accesoDenegado
              ? "Volver al inicio"
              : estadoHttp === 404
                ? "Crear perfil de experto"
                : "Volver a iniciar sesión"}
          </Link>
        </section>
      </main>
    );
  }

  if (
    perfil.estado_verificacion === "borrador" ||
    perfil.estado_verificacion === "rechazado"
  ) {
    return (
      <FormularioPerfilExperto
        perfil={perfil}
        onActualizar={(actualizado) => setPerfil(actualizado)}
      />
    );
  }

  const estado = estados[perfil.estado_verificacion];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-14">
      <div className="mb-6"><FotoPerfilExperto perfil={perfil} onActualizar={setPerfil} /></div>
      <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:items-end sm:text-left">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-amber">
            Mi espacio profesional
          </p>
          <h1 className="mt-2 text-4xl font-semibold leading-tight tracking-[-0.04em] text-brand-navy  sm:text-5xl">
            {perfil.nombres
              ? `Hola, ${perfil.nombres}`
              : "Tu perfil de experto"}
          </h1>
          <p className="mt-3 text-brand-navy ">{perfil.correo}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 sm:justify-start">
          <Link aria-label="Ver mis datos" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-white px-4 text-sm font-semibold text-brand-navy transition hover:bg-brand-gray-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber" href="/expertos/perfil/datos">
            <UserRound aria-hidden="true" size={18} /><span className="max-lg:sr-only">Mis datos</span>
          </Link>
        </div>
      </div>

      <section
        className={`mt-8 rounded-xl p-5 ring-1 ${estado.estilo}`}
        aria-live="polite"
      >
        <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="font-semibold">{estado.titulo}</h2>
            <p className="mt-1 text-sm">{estado.detalle}</p>
          </div>
          {perfil.cuenta_activa && (
            <span className="rounded-full bg-brand-white px-3 py-1 text-xs font-bold ">
              Cuenta activa
            </span>
          )}
        </div>
      </section>

      {perfil.estado_verificacion === "verificado" && (
        <section className="mt-5 flex flex-col items-center justify-between gap-4 rounded-xl bg-brand-gray-50 p-5 text-center sm:flex-row sm:text-left">
          <div className="w-full">
            <h2 className="font-semibold text-brand-navy">Siguiente paso: cursos obligatorios</h2>
            <p className="mt-1 text-sm text-brand-navy">
              La formación debe completarse antes de habilitar tu perfil para empresas.
            </p>
          </div>
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
            href="/expertos/cursos"
          >
            Ir a mis cursos
          </Link>
        </section>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.4fr_0.8fr]">
        <section className="rounded-2xl bg-brand-gray-50 p-6 sm:p-8">
          <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-start sm:text-left">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-navy ">
                Presentación profesional
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-brand-navy ">
                {perfil.titulo_profesional ?? "Título pendiente"}
              </h2>
            </div>
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-brand-white text-lg font-semibold text-brand-navy  ">
              {perfil.titulo_profesional?.slice(0, 1).toUpperCase() ?? "E"}
            </span>
          </div>

          <p className="mt-5 whitespace-pre-wrap leading-7 text-brand-navy ">
            {perfil.resumen_tecnico ?? "Aún no has agregado una presentación profesional."}
          </p>

          <div className="mt-7 grid gap-6 border-t border-brand-amber pt-6  sm:grid-cols-2">
            <ListaDatos
              titulo="Sectores"
              elementos={perfil.sectores}
              vacio="Aún no agregas sectores."
            />
            <ListaDatos
              titulo="Especialidades"
              elementos={perfil.especialidades}
              vacio="Aún no agregas especialidades."
            />
            <ListaDatos
              titulo="Certificaciones declaradas"
              elementos={perfil.certificaciones}
              vacio="Aún no agregas certificaciones."
            />
            <section>
              <h3 className="text-sm font-bold text-brand-navy ">
                Experiencia
              </h3>
              <p className="mt-2 text-sm text-brand-navy ">
                {perfil.anos_experiencia === null
                  ? "Aún no indicada"
                  : `${perfil.anos_experiencia} años`}
              </p>
            </section>
            <section>
              <h3 className="text-sm font-bold text-brand-navy ">
                Formación académica
              </h3>
              <p className="mt-2 text-sm text-brand-navy ">
                {[
                  perfil.nivel_academico,
                  perfil.programa_academico,
                  perfil.institucion_educativa,
                  perfil.anio_graduacion,
                ]
                  .filter(Boolean)
                  .join(" · ") || "Aún no indicada"}
              </p>
              {perfil.documentos
                .filter(
                  (documento) =>
                    documento.tipo === "estudio_adicional" &&
                    documento.estado === "verificado",
                )
                .map((documento) => (
                  <p className="mt-2 text-sm text-brand-navy" key={documento.id}>
                    {[
                      documento.nivel_academico,
                      documento.nombre_documento,
                      documento.institucion,
                      documento.anio_graduacion,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                ))}
            </section>
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-2xl bg-brand-gray-50 p-6 ">
            <h2 className="text-xl font-semibold text-brand-navy ">
              Documentos de respaldo
            </h2>
            <ul className="mt-4 grid gap-3">
              {perfil.documentos.map((documento) => (
                <li
                  className="flex flex-wrap items-center justify-between gap-2 text-sm"
                  key={documento.id}
                >
                  <span className="text-brand-navy ">
                    {documento.nombre_documento ?? documento.tipo}
                  </span>
                  <a
                    className="font-semibold text-brand-amber underline"
                    href={urlDescargaDocumentoExperto(documento.id)}
                  >
                    Descargar PDF
                  </a>
                </li>
              ))}
              {perfil.documentos.length === 0 && (
                <li className="text-sm text-brand-navy">Sin documentos adjuntos.</li>
              )}
            </ul>
          </section>
          <section className="border-t border-brand-amber py-5 ">
            <h2 className="text-xl font-semibold text-brand-navy ">
              Privacidad de tus datos
            </h2>
            <p className="mt-3 text-sm leading-6 text-brand-navy ">
              Tu fecha de nacimiento no aparece en este perfil ni se comparte
              con las empresas. La información visible se limita a tu
              experiencia profesional.
            </p>
          </section>
        </aside>
      </div>

    </main>
  );
}
