"use client";

import Link from "next/link";
import { Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { FormularioPerfilExperto } from "@/componentes/expertos/FormularioPerfilExperto";
import type { PerfilExperto } from "@/funcionalidades/expertos/esquemas/perfil-experto.schema";
import { consultarMiPerfilExperto, urlDescargaDocumentoExperto, urlFotoExperto } from "@/servicios/perfil-experto.service";
import { ErrorApi } from "@/servicios/expertos.service";

export function PerfilConfiguracion({ editar = false }: { editar?: boolean }) {
  const [perfil, setPerfil] = useState<PerfilExperto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [errorFoto, setErrorFoto] = useState(false);

  useEffect(() => {
    let vigente = true;
    consultarMiPerfilExperto()
      .then((resultado) => { if (vigente) setPerfil(resultado); })
      .catch((fallo: unknown) => { if (vigente) setError(fallo instanceof ErrorApi ? fallo.message : "No se pudo cargar tu perfil."); });
    return () => { vigente = false; };
  }, []);

  if (error) return <p role="alert" className="rounded-xl bg-brand-gray-50 p-5 text-brand-navy">{error}</p>;
  if (!perfil) return <p role="status" className="text-brand-navy">Cargando tu perfil...</p>;

  if (editar) {
    if (perfil.estado_verificacion === "borrador" || perfil.estado_verificacion === "rechazado") {
      return <FormularioPerfilExperto perfil={perfil} onActualizar={setPerfil} />;
    }
    return (
      <section className="rounded-2xl bg-brand-gray-50 p-6 text-brand-navy">
        <h2 className="text-xl font-semibold">Edición del perfil</h2>
        <p className="mt-3 leading-7">
          {perfil.estado_verificacion === "pendiente"
            ? "Tu expediente está en revisión y no se puede modificar por ahora."
            : "La edición de perfiles aprobados con revisión de cambios aún no está disponible. Tu perfil aprobado permanece sin cambios."}
        </p>
      </section>
    );
  }

  const campos = [
    { etiqueta: "Nombres", valor: perfil.nombres },
    { etiqueta: "Apellidos", valor: perfil.apellidos },
    { etiqueta: "Correo", valor: perfil.correo },
    { etiqueta: "Teléfono", valor: perfil.telefono },
    { etiqueta: "Documento de identidad", valor: [perfil.tipo_documento, perfil.numero_documento].filter(Boolean).join(" · ") },
    { etiqueta: "Fecha de nacimiento", valor: perfil.fecha_nacimiento },
    { etiqueta: "Ciudad", valor: perfil.ciudad },
    { etiqueta: "Título profesional", valor: perfil.titulo_profesional },
    { etiqueta: "Experiencia", valor: perfil.anos_experiencia === null ? null : `${perfil.anos_experiencia} años` },
    { etiqueta: "Sectores", valor: perfil.sectores.join(", ") },
    { etiqueta: "Especialidades", valor: perfil.especialidades.join(", ") },
    { etiqueta: "Certificaciones declaradas", valor: perfil.certificaciones.join(", ") },
    { etiqueta: "Formación", valor: [perfil.nivel_academico, perfil.programa_academico, perfil.institucion_educativa, perfil.anio_graduacion].filter(Boolean).join(" · ") },
  ];

  return (
    <div className="grid gap-5">
      <section className="rounded-2xl bg-brand-gray-50 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {perfil.tiene_foto && !errorFoto && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={urlFotoExperto()} alt="Tu foto de perfil" onError={() => setErrorFoto(true)} className="h-24 w-24 rounded-full object-cover" />
            )}
            <div>
              <h2 className="text-xl font-semibold text-brand-navy">Mis datos</h2>
              <p className="mt-1 text-sm text-brand-navy">Información privada de tu perfil.</p>
              {errorFoto && <p role="alert" className="mt-1 text-sm text-brand-navy">No se pudo cargar tu foto.</p>}
            </div>
          </div>
          <Link href="/expertos/perfil/editar" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-4 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber" aria-label="Editar perfil">
            <Pencil aria-hidden="true" size={18} /><span className="max-lg:sr-only">Editar perfil</span>
          </Link>
        </div>
        <dl className="mt-6 grid gap-5 sm:grid-cols-2">
          {campos.map(({ etiqueta, valor }) => (
            <div key={etiqueta}>
              <dt className="text-xs font-semibold text-brand-navy">{etiqueta}</dt>
              <dd className="mt-1 break-words text-sm text-brand-navy">{valor || "Sin indicar"}</dd>
            </div>
          ))}
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold text-brand-navy">Presentación profesional</dt>
            <dd className="mt-1 whitespace-pre-wrap text-sm leading-6 text-brand-navy">{perfil.resumen_tecnico || "Sin indicar"}</dd>
          </div>
        </dl>
      </section>
      <section className="rounded-2xl bg-brand-gray-50 p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-brand-navy">Documentos</h2>
        <ul className="mt-4 grid gap-3">
          {perfil.documentos.map((documento) => (
            <li key={documento.id} className="flex flex-wrap justify-between gap-3 text-sm">
              <span className="capitalize text-brand-navy">{documento.nombre_documento || documento.tipo} · {documento.estado}</span>
              <a className="font-semibold text-brand-amber underline" href={urlDescargaDocumentoExperto(documento.id)}>Descargar PDF</a>
            </li>
          ))}
          {!perfil.documentos.length && <li className="text-sm text-brand-navy">No hay documentos cargados.</li>}
        </ul>
      </section>
    </div>
  );
}
