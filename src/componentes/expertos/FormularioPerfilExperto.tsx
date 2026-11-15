"use client";

import { ArrowLeft, ArrowRight, Send, Upload } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { ingenieriasDisponibles } from "@/funcionalidades/expertos/catalogos/ingenierias";
import type {
  DatosPerfilExperto,
  PerfilExperto,
} from "@/funcionalidades/expertos/esquemas/perfil-experto.schema";
import { z } from "zod";
import {
  consultarMiPerfilExperto,
  enviarPerfilExpertoARevision,
  guardarDatosMiPerfil,
  subirDocumentoExperto,
  urlDescargaDocumentoExperto,
} from "@/servicios/perfil-experto.service";
import { ErrorApi } from "@/servicios/expertos.service";
import { FotoPerfilExperto } from "@/componentes/expertos/FotoPerfilExperto";

const entrada =
  "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const etiqueta =
  "grid gap-2 text-sm font-semibold text-slate-700";
const pasos = [
  { numero: 1, titulo: "Cuenta" },
  { numero: 2, titulo: "Datos personales" },
  { numero: 3, titulo: "Datos profesionales" },
  { numero: 4, titulo: "Datos educativos" },
  { numero: 5, titulo: "Documentos PDF" },
] as const;

function dividirLista(valor: string): string[] {
  return [...new Set(valor.split(",").map((parte) => parte.trim()).filter(Boolean))];
}

function valoresLista(valores: string[]): string {
  return valores.join(", ");
}

function obtenerSiguientePaso(perfil: PerfilExperto): number {
  if (!perfil.nombres || !perfil.apellidos || !perfil.telefono || !perfil.fecha_nacimiento || !perfil.tipo_documento || !perfil.numero_documento) return 2;
  if (
    !perfil.titulo_profesional ||
    !perfil.resumen_tecnico ||
    !perfil.sectores.length ||
    !perfil.especialidades.length ||
    perfil.anos_experiencia === null
  ) {
    return 3;
  }
  if (
    !perfil.nivel_academico ||
    !perfil.institucion_educativa ||
    !perfil.programa_academico ||
    perfil.anio_graduacion === null
  ) {
    return 4;
  }
  return 5;
}

function mensaje(error: unknown, alternativo: string): string {
  return error instanceof ErrorApi ? error.message : alternativo;
}

function CargadorDocumento({
  tipo,
  titulo,
  nombreDocumento,
  documentos,
  onSubido,
}: {
  tipo: string;
  titulo: string;
  nombreDocumento?: string;
  documentos: PerfilExperto["documentos"];
  onSubido: () => Promise<void>;
}) {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [cargando, setCargando] = useState(false);
  const documento = documentos.find(
    (elemento) =>
      elemento.tipo === tipo &&
      (elemento.nombre_documento ?? "").trim().toLowerCase() ===
        (nombreDocumento ?? "").trim().toLowerCase(),
  );

  async function subir() {
    if (!archivo) {
      toast.error("Selecciona primero un PDF.");
      return;
    }
    setCargando(true);
    try {
      await subirDocumentoExperto(tipo, archivo, nombreDocumento);
      setArchivo(null);
      await onSubido();
      toast.success(`${titulo}: documento subido.`);
    } catch (error: unknown) {
      toast.error(mensaje(error, "No se pudo subir el documento."));
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="rounded-lg border border-slate-200 p-4 ">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-800 ">
            {titulo}
          </h3>
          {documento && (
            <p className="mt-1 text-xs text-emerald-800 ">
              PDF cargado · {documento.estado}
            </p>
          )}
        </div>
        {documento && (
          <a
            className="text-sm font-semibold text-blue-700 underline"
            href={urlDescargaDocumentoExperto(documento.id)}
          >
            Descargar
          </a>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          accept=".pdf,application/pdf"
          className="max-w-full text-xs text-slate-600 file:mr-3 file:min-h-9 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:font-semibold"
          onChange={(evento) => setArchivo(evento.target.files?.[0] ?? null)}
          type="file"
        />
        <button
          className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg bg-blue-700 px-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
          disabled={cargando || !archivo}
          onClick={() => void subir()}
          type="button"
        >
          <Upload aria-hidden="true" size={17} /><span className="max-lg:sr-only">{cargando ? "Subiendo..." : documento ? "Reemplazar PDF" : "Subir PDF"}</span>
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-500">Solo PDF, máximo 10 MB.</p>
    </div>
  );
}

export function FormularioPerfilExperto({
  perfil,
  onActualizar,
}: {
  perfil: PerfilExperto;
  onActualizar: (perfil: PerfilExperto) => void;
}) {
  const [paso, setPaso] = useState(() => obtenerSiguientePaso(perfil));
  const [nombres, setNombres] = useState(perfil.nombres ?? "");
  const [apellidos, setApellidos] = useState(perfil.apellidos ?? "");
  const [telefono, setTelefono] = useState(perfil.telefono ?? "");
  const [tipoDocumento, setTipoDocumento] = useState(perfil.tipo_documento ?? "");
  const [numeroDocumento, setNumeroDocumento] = useState(perfil.numero_documento ?? "");
  const [fechaNacimiento, setFechaNacimiento] = useState(
    perfil.fecha_nacimiento ?? "",
  );
  const [titulo, setTitulo] = useState(perfil.titulo_profesional ?? "");
  const [ciudad, setCiudad] = useState(perfil.ciudad ?? "");
  const [resumen, setResumen] = useState(perfil.resumen_tecnico ?? "");
  const [sectores, setSectores] = useState(valoresLista(perfil.sectores));
  const [especialidades, setEspecialidades] = useState(
    valoresLista(perfil.especialidades),
  );
  const [certificaciones, setCertificaciones] = useState(
    valoresLista(perfil.certificaciones),
  );
  const [anosExperiencia, setAnosExperiencia] = useState(
    perfil.anos_experiencia?.toString() ?? "",
  );
  const [requiereTarjeta, setRequiereTarjeta] = useState(
    perfil.requiere_tarjeta_profesional,
  );
  const [nivelAcademico, setNivelAcademico] = useState(
    perfil.nivel_academico ?? "",
  );
  const [institucion, setInstitucion] = useState(
    perfil.institucion_educativa ?? "",
  );
  const [programa, setPrograma] = useState(perfil.programa_academico ?? "");
  const [anioGraduacion, setAnioGraduacion] = useState(
    perfil.anio_graduacion?.toString() ?? "",
  );
  const [guardando, setGuardando] = useState(false);
  const [enviando, setEnviando] = useState(false);

  function datosPasoActual(): DatosPerfilExperto {
    if (paso === 2) {
      return {
        nombres: nombres.trim(),
        apellidos: apellidos.trim(),
        telefono: telefono.trim(),
        fecha_nacimiento: fechaNacimiento,
        ...(!perfil.numero_documento ? {
          tipo_documento: z.enum(["CC", "CE", "PASAPORTE", "PEP", "PPT"]).parse(tipoDocumento),
          numero_documento: numeroDocumento.trim(),
        } : {}),
      };
    }
    if (paso === 3) {
      return {
        titulo_profesional: titulo.trim(),
        ciudad: ciudad.trim() || undefined,
        resumen_tecnico: resumen.trim(),
        sectores: dividirLista(sectores),
        especialidades: dividirLista(especialidades),
        certificaciones: dividirLista(certificaciones),
        anos_experiencia: Number(anosExperiencia),
        requiere_tarjeta_profesional: requiereTarjeta,
      };
    }
    return {
      nivel_academico: nivelAcademico.trim(),
      institucion_educativa: institucion.trim(),
      programa_academico: programa.trim(),
      anio_graduacion: Number(anioGraduacion),
    };
  }

  async function guardarYContinuar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setGuardando(true);
    try {
      const actualizado = await guardarDatosMiPerfil(datosPasoActual());
      onActualizar(actualizado);
      setPaso((actual) => Math.min(actual + 1, 5));
      toast.success("Datos guardados.");
    } catch (error: unknown) {
      toast.error(mensaje(error, "Revisa los datos antes de continuar."));
    } finally {
      setGuardando(false);
    }
  }

  async function enviarRevision() {
    setEnviando(true);
    try {
      const enviado = await enviarPerfilExpertoARevision();
      onActualizar(enviado);
      toast.success("Expediente completo. Enviado a revisión administrativa.");
    } catch (error: unknown) {
      toast.error(mensaje(error, "No se pudo enviar el perfil a revisión."));
    } finally {
      setEnviando(false);
    }
  }

  async function refrescarPerfil() {
    onActualizar(await consultarMiPerfilExperto());
  }

  const certificacionesLista = dividirLista(certificaciones);
  const documentosRequeridos = [
    { tipo: "identificacion", nombre: "" },
    { tipo: "titulo", nombre: "" },
    ...certificacionesLista.map((nombre) => ({ tipo: "certificacion", nombre })),
    ...(requiereTarjeta
      ? [{ tipo: "tarjeta_profesional", nombre: "" }]
      : []),
  ];
  const documentosCompletos = documentosRequeridos.every(({ tipo, nombre }) =>
    perfil.documentos.some(
      (documento) =>
        documento.tipo === tipo &&
        (documento.nombre_documento ?? "").trim().toLowerCase() ===
          nombre.trim().toLowerCase(),
    ),
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-700">
        Registro de experto · Paso {paso} de 5
      </p>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em] text-slate-950">
        Completa tu perfil
      </h1>
      <p className="mt-3 max-w-3xl leading-7 text-slate-600">
        Guarda cada fase para continuar después. Tu expediente se enviará al
        administrador solo cuando completes los datos y documentos obligatorios.
      </p>

      <ol
        aria-label="Fases del registro"
        className="my-8 grid gap-3 sm:grid-cols-5"
      >
        {pasos.map(({ numero, titulo: nombrePaso }) => {
          const completado = numero === 1 || numero < paso;
          const actual = numero === paso;
          return (
            <li
              aria-current={actual ? "step" : undefined}
              className={`flex items-center gap-2 rounded-lg border p-3 text-sm ${
                actual
                  ? "border-blue-700 bg-blue-700 font-bold text-white"
                  : completado
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : "border-slate-200 text-slate-500"
              }`}
              key={numero}
            >
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-current text-xs">
                {completado && !actual ? "✓" : numero}
              </span>
              {nombrePaso}
            </li>
          );
        })}
      </ol>

      {paso >= 2 && paso <= 4 && (
        <form
          className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          onSubmit={(evento) => void guardarYContinuar(evento)}
        >
          {paso === 2 && (
            <>
              <h2 className="text-2xl font-semibold text-slate-950 ">
                2. Datos personales
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={etiqueta}>
                  Nombres *
                  <input autoComplete="given-name" className={entrada} onChange={(e) => setNombres(e.target.value)} required value={nombres} />
                </label>
                <label className={etiqueta}>
                  Apellidos *
                  <input autoComplete="family-name" className={entrada} onChange={(e) => setApellidos(e.target.value)} required value={apellidos} />
                </label>
                <label className={etiqueta}>
                  Teléfono de contacto *
                  <input autoComplete="tel" className={entrada} type="tel" minLength={7} maxLength={20} pattern="(?=(?:[^0-9]*[0-9]){7})[0-9+\(\) \-]+" title="Ingresa al menos 7 dígitos; puedes usar +, paréntesis, espacios y guiones." onChange={(e) => setTelefono(e.target.value)} required value={telefono} />
                  <small className="font-normal text-slate-500">Incluye al menos 7 dígitos. Tu teléfono no se comparte con empresas.</small>
                </label>
                <label className={etiqueta}>
                  Fecha de nacimiento *
                  <input className={entrada} onChange={(e) => setFechaNacimiento(e.target.value)} required type="date" value={fechaNacimiento} />
                  <small className="font-normal text-slate-500">
                    Debes ser mayor de edad. Esta fecha no se comparte con empresas.
                  </small>
                </label>
                <label className={etiqueta}>
                  Tipo de documento *
                  <select className={entrada} disabled={Boolean(perfil.numero_documento)} onChange={(e) => setTipoDocumento(e.target.value)} required value={tipoDocumento}>
                    <option value="">Selecciona un tipo</option>
                    <option value="CC">Cédula de ciudadanía</option>
                    <option value="CE">Cédula de extranjería</option>
                    <option value="PASAPORTE">Pasaporte</option>
                    <option value="PEP">PEP</option>
                    <option value="PPT">PPT</option>
                  </select>
                </label>
                <label className={etiqueta}>
                  Número de documento *
                  <input className={entrada} maxLength={32} minLength={4} pattern="[A-Za-z0-9]+" readOnly={Boolean(perfil.numero_documento)} onChange={(e) => setNumeroDocumento(e.target.value)} required value={numeroDocumento} />
                  <small className="font-normal text-slate-500">Una vez guardado no podrás modificarlo. Para correcciones, contacta a administración.</small>
                </label>
              </div>
            </>
          )}

          {paso === 3 && (
            <>
              <h2 className="text-2xl font-semibold text-slate-950 ">
                3. Datos profesionales
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={etiqueta}>
                  Título profesional *
                  <input className={entrada} list="ingenierias-disponibles" onChange={(e) => setTitulo(e.target.value)} required value={titulo} />
                  <datalist id="ingenierias-disponibles">
                    {ingenieriasDisponibles.map((ingenieria) => (
                      <option key={ingenieria} value={ingenieria} />
                    ))}
                  </datalist>
                </label>
                <label className={etiqueta}>
                  Años de experiencia *
                  <input className={entrada} max="70" min="0" onChange={(e) => setAnosExperiencia(e.target.value)} required type="number" value={anosExperiencia} />
                </label>
                <label className={etiqueta}>
                  Ciudad de residencia
                  <input autoComplete="address-level2" className={entrada} maxLength={120} onChange={(e) => setCiudad(e.target.value)} value={ciudad} />
                  <span className="font-normal text-slate-500">
                    Se usa para filtrar necesidades presenciales y no se comparte como dato de contacto.
                  </span>
                </label>
                <label className={etiqueta}>
                  Sectores (separados por coma) *
                  <input className={entrada} onChange={(e) => setSectores(e.target.value)} required value={sectores} />
                </label>
                <label className={etiqueta}>
                  Especialidades (separadas por coma) *
                  <input className={entrada} onChange={(e) => setEspecialidades(e.target.value)} required value={especialidades} />
                </label>
                <label className={etiqueta}>
                  Certificaciones (separadas por coma)
                  <input className={entrada} onChange={(e) => setCertificaciones(e.target.value)} value={certificaciones} />
                </label>
              </div>
              <label className={etiqueta}>
                Resumen técnico * (mínimo 40 caracteres)
                <textarea className={`${entrada} min-h-32 py-3`} minLength={40} onChange={(e) => setResumen(e.target.value)} required value={resumen} />
              </label>
              <label className="flex items-start gap-3 text-sm leading-6 text-slate-700 ">
                <input checked={requiereTarjeta} className="mt-1 h-4 w-4 accent-blue-700" onChange={(e) => setRequiereTarjeta(e.target.checked)} type="checkbox" />
                Mi profesión requiere tarjeta o matrícula profesional vigente.
              </label>
            </>
          )}

          {paso === 4 && (
            <>
              <h2 className="text-2xl font-semibold text-slate-950 ">
                4. Datos educativos
              </h2>
              <p className="text-sm leading-6 text-slate-600 ">
                Registra tu formación titulada. En el siguiente paso adjuntarás el
                PDF de tu diploma o acta de grado.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={etiqueta}>
                  Nivel académico *
                  <select className={entrada} onChange={(e) => setNivelAcademico(e.target.value)} required value={nivelAcademico}>
                    <option value="">Selecciona un nivel</option>
                    <option value="Técnico">Técnico</option>
                    <option value="Tecnólogo">Tecnólogo</option>
                    <option value="Profesional universitario">Profesional universitario</option>
                    <option value="Especialización">Especialización</option>
                    <option value="Maestría">Maestría</option>
                    <option value="Doctorado">Doctorado</option>
                  </select>
                </label>
                <label className={etiqueta}>
                  Programa o título obtenido *
                  <input className={entrada} onChange={(e) => setPrograma(e.target.value)} required value={programa} />
                </label>
                <label className={etiqueta}>
                  Institución educativa *
                  <input autoComplete="organization" className={entrada} onChange={(e) => setInstitucion(e.target.value)} required value={institucion} />
                </label>
                <label className={etiqueta}>
                  Año de graduación *
                  <input className={entrada} max={new Date().getFullYear()} min="1950" onChange={(e) => setAnioGraduacion(e.target.value)} required type="number" value={anioGraduacion} />
                </label>
              </div>
            </>
          )}

          <div className="flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-5 ">
            {paso > 2 ? (
              <button
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 font-semibold text-slate-700 transition hover:bg-slate-50"
                onClick={() => setPaso((actual) => actual - 1)}
                type="button"
              >
                <ArrowLeft aria-hidden="true" size={18} /><span className="max-lg:sr-only">Anterior</span>
              </button>
            ) : (
              <span />
            )}
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-60"
              disabled={guardando}
              type="submit"
            >
              <span className="max-lg:sr-only">{guardando ? "Guardando..." : "Guardar y continuar"}</span><ArrowRight aria-hidden="true" size={18} />
            </button>
          </div>
        </form>
      )}

      {paso === 5 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-2xl font-semibold text-slate-950 ">
            5. Documentos PDF
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 ">
            Adjunta los documentos obligatorios. Solo se permiten archivos PDF
            de máximo 10 MB; se guardan en privado y no son visibles para empresas.
          </p>
          <div className="mt-5 grid gap-4">
            <FotoPerfilExperto perfil={perfil} onActualizar={onActualizar} />
            <CargadorDocumento
              tipo="identificacion"
              titulo="Documento de identidad (cédula o pasaporte) *"
              documentos={perfil.documentos}
              onSubido={refrescarPerfil}
            />
            <CargadorDocumento
              tipo="titulo"
              titulo={`Diploma o acta de grado · ${perfil.programa_academico ?? "formación"} *`}
              documentos={perfil.documentos}
              onSubido={refrescarPerfil}
            />
            {certificacionesLista.map((certificacion) => (
              <CargadorDocumento
                key={certificacion}
                tipo="certificacion"
                titulo={`Soporte de certificación: ${certificacion} *`}
                nombreDocumento={certificacion}
                documentos={perfil.documentos}
                onSubido={refrescarPerfil}
              />
            ))}
            {requiereTarjeta && (
              <CargadorDocumento
                tipo="tarjeta_profesional"
                titulo="Tarjeta o matrícula profesional vigente *"
                documentos={perfil.documentos}
                onSubido={refrescarPerfil}
              />
            )}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 ">
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 font-semibold text-slate-700 transition hover:bg-slate-50"
              onClick={() => setPaso(4)}
              type="button"
            >
              <ArrowLeft aria-hidden="true" size={18} /><span className="max-lg:sr-only">Anterior</span>
            </button>
            <button
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!documentosCompletos || !perfil.tiene_foto || enviando}
              onClick={() => void enviarRevision()}
              type="button"
            >
              <Send aria-hidden="true" size={18} /><span className="max-lg:sr-only">{enviando ? "Enviando..." : "Enviar expediente para aprobación"}</span>
            </button>
          </div>
          {(!documentosCompletos || !perfil.tiene_foto) && (
            <p className="mt-3 text-sm text-amber-800 ">
              Carga la foto y todos los documentos requeridos para habilitar el envío. El
              servidor volverá a validar el expediente.
            </p>
          )}
        </section>
      )}
    </main>
  );
}

