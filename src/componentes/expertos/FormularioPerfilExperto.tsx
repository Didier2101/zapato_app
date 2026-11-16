"use client";

import { ArrowLeft, ArrowRight, Plus, Send, Upload, X } from "lucide-react";
import { useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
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
  "min-h-12 w-full rounded-lg bg-brand-gray-50 px-3 text-sm font-normal text-brand-navy outline-none transition focus:ring-2 focus:ring-brand-amber";
const etiqueta =
  "grid gap-2 text-sm font-semibold text-brand-navy";
const pasos = [
  { numero: 1, titulo: "Cuenta" },
  { numero: 2, titulo: "Datos personales" },
  { numero: 3, titulo: "Datos profesionales" },
  { numero: 4, titulo: "Datos educativos" },
  { numero: 5, titulo: "Documentos PDF" },
] as const;

const esquemaFormularioPerfil = z.object({
  nombres: z.string().trim().min(2, "Ingresa al menos 2 caracteres.").max(100),
  apellidos: z.string().trim().min(2, "Ingresa al menos 2 caracteres.").max(100),
  telefono: z.string().trim()
    .min(7, "El teléfono debe tener al menos 7 caracteres.")
    .max(20, "El teléfono no puede superar 20 caracteres.")
    .regex(/^[0-9+() -]+$/, "Usa solo números, espacios, paréntesis, + o guiones.")
    .refine((valor) => (valor.match(/[0-9]/g)?.length ?? 0) >= 7, "El teléfono debe incluir al menos 7 dígitos."),
  fecha_nacimiento: z.iso.date().refine((valor) => {
    const nacimiento = new Date(`${valor}T00:00:00`);
    const hoy = new Date();
    const aunNoCumpleAnos = hoy.getMonth() < nacimiento.getMonth() ||
      (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate());
    const edad = hoy.getFullYear() - nacimiento.getFullYear() - (aunNoCumpleAnos ? 1 : 0);
    return Number.isFinite(nacimiento.getTime()) && edad >= 18;
  }, "Debes tener al menos 18 años y usar una fecha válida."),
  tipo_documento: z.string().refine(
    (valor): valor is "CC" | "CE" | "PASAPORTE" | "PEP" | "PPT" =>
      ["CC", "CE", "PASAPORTE", "PEP", "PPT"].includes(valor),
    "Selecciona un tipo de documento.",
  ),
  numero_documento: z.string().trim()
    .min(4, "El documento debe tener al menos 4 caracteres.")
    .max(32, "El documento no puede superar 32 caracteres.")
    .regex(/^[A-Za-z0-9]+$/, "Usa solo letras y números."),
  titulo_profesional: z.string().trim().min(1, "Ingresa tu título profesional.").max(160),
  anos_experiencia: z.string().regex(/^\d+$/, "Ingresa los años de experiencia.")
    .transform(Number).pipe(z.number().int().min(0).max(70)),
  ciudad: z.string().trim().max(120).refine((valor) => !valor || valor.length >= 2, "Ingresa al menos 2 caracteres."),
  resumen_tecnico: z.string().trim().min(40, "El resumen debe tener al menos 40 caracteres.").max(4000),
  sectores: z.array(z.string().trim().min(1)).min(1, "Agrega al menos un sector.").max(12),
  especialidades: z.array(z.string().trim().min(1)).min(1, "Agrega al menos una especialidad.").max(20),
  certificaciones: z.array(z.string().trim().min(1)).max(20),
  requiere_tarjeta_profesional: z.boolean(),
  nivel_academico: z.string().trim().min(2, "Selecciona tu nivel académico.").max(80),
  institucion_educativa: z.string().trim().min(2, "Ingresa la institución educativa.").max(180),
  programa_academico: z.string().trim().min(2, "Ingresa el programa académico.").max(180),
  anio_graduacion: z.string().regex(/^\d{4}$/, "Ingresa el año de graduación.")
    .transform(Number).pipe(z.number().int().min(1950).max(new Date().getFullYear())),
});

type ValoresFormularioPerfil = z.input<typeof esquemaFormularioPerfil>;
type PerfilFormularioValidado = z.output<typeof esquemaFormularioPerfil>;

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

function limpiarEtiquetas(valores: string[]): string[] {
  const vistas = new Set<string>();
  return valores
    .map((valor) => valor.trim())
    .filter((valor) => {
      const clave = valor.toLocaleLowerCase();
      if (!valor || vistas.has(clave)) return false;
      vistas.add(clave);
      return true;
    });
}

function mensaje(error: unknown, alternativo: string): string {
  return error instanceof ErrorApi ? error.message : alternativo;
}

function EntradaEtiquetas({
  id,
  titulo,
  valores,
  onChange,
  maximo,
  placeholder,
  requerido = false,
  error,
}: {
  id: string;
  titulo: string;
  valores: string[];
  onChange: (valores: string[]) => void;
  maximo: number;
  placeholder: string;
  requerido?: boolean;
  error?: string;
}) {
  const [valor, setValor] = useState("");
  const [aviso, setAviso] = useState("");
  const disponible = valores.length < maximo;

  function agregar() {
    const nuevo = valor.trim();
    if (!nuevo || !disponible) return;
    if (nuevo.includes(",")) {
      setAviso("Agrega un elemento a la vez, sin separarlo con comas.");
      return;
    }
    if (valores.some((elemento) => elemento.toLocaleLowerCase() === nuevo.toLocaleLowerCase())) {
      setAviso("Este elemento ya está en la lista.");
      return;
    }
    onChange([...valores, nuevo]);
    setValor("");
    setAviso("");
  }

  function manejarTecla(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key === "Enter") {
      evento.preventDefault();
      agregar();
    }
  }

  return (
    <div className="grid gap-2 text-sm font-semibold text-brand-navy">
      <label htmlFor={id}>{titulo}</label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          className={`${entrada} min-w-0 flex-1`}
          disabled={!disponible}
          aria-required={requerido}
          aria-invalid={Boolean(error) || (requerido && valores.length === 0)}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(evento) => {
            setValor(evento.target.value);
            setAviso("");
          }}
          onKeyDown={manejarTecla}
          placeholder={disponible ? placeholder : `Máximo ${maximo} elementos`}
          value={valor}
        />
        <button
          aria-label={`Añadir elemento a ${titulo}`}
          className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-brand-amber bg-brand-navy text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!valor.trim() || !disponible}
          onClick={agregar}
          title="Añadir"
          type="button"
        >
          <Plus aria-hidden="true" size={17} />
        </button>
      </div>
      {valores.length > 0 && (
        <ul aria-label={`${titulo} agregados`} className="flex flex-wrap gap-2">
          {valores.map((elemento) => (
            <li
              className="inline-flex items-center gap-1 rounded-full bg-brand-gray-50 px-3 py-1.5 text-xs font-medium text-brand-navy"
              key={elemento}
            >
              {elemento}
              <button
                aria-label={`Quitar ${elemento}`}
                className="grid h-5 w-5 place-items-center rounded-full text-brand-navy transition hover:bg-brand-amber hover:text-brand-white focus-visible:outline-2 focus-visible:outline-brand-amber"
                onClick={() => onChange(valores.filter((actual) => actual !== elemento))}
                type="button"
              >
                <X aria-hidden="true" size={13} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs font-normal text-brand-navy">
        {aviso || `${valores.length} de ${maximo}. Escribe un elemento y pulsa Enter o Añadir.`}
      </p>
      {error && <p id={`${id}-error`} className="text-sm font-normal text-red-700" role="alert">{error}</p>}
    </div>
  );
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
    <div className="rounded-xl bg-brand-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-brand-navy ">
            {titulo}
          </h3>
          {documento && (
            <p className="mt-1 text-xs text-brand-navy ">
              PDF cargado · {documento.estado}
            </p>
          )}
        </div>
        {documento && (
          <a
            className="text-sm font-semibold text-brand-amber underline"
            href={urlDescargaDocumentoExperto(documento.id)}
          >
            Descargar
          </a>
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          accept=".pdf,application/pdf"
          className="max-w-full text-xs text-brand-navy file:mr-3 file:min-h-9 file:rounded-lg file:border-0 file:bg-brand-gray-50 file:px-3 file:font-semibold"
          onChange={(evento) => setArchivo(evento.target.files?.[0] ?? null)}
          type="file"
        />
        <button
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-3 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber disabled:opacity-60"
          disabled={cargando || !archivo}
          onClick={() => void subir()}
          type="button"
        >
          <Upload aria-hidden="true" size={17} /><span className="max-lg:sr-only">{cargando ? "Subiendo..." : documento ? "Reemplazar PDF" : "Subir PDF"}</span>
        </button>
      </div>
      <p className="mt-2 text-xs text-brand-navy">Solo PDF, máximo 10 MB.</p>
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
  const [guardando, setGuardando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const {
    control,
    register,
    getValues,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<ValoresFormularioPerfil, unknown, PerfilFormularioValidado>({
    resolver: zodResolver(esquemaFormularioPerfil),
    mode: "onChange",
    defaultValues: {
      nombres: perfil.nombres ?? "",
      apellidos: perfil.apellidos ?? "",
      telefono: perfil.telefono ?? "",
      tipo_documento: perfil.tipo_documento ?? "",
      numero_documento: perfil.numero_documento ?? "",
      fecha_nacimiento: perfil.fecha_nacimiento ?? "",
      titulo_profesional: perfil.titulo_profesional ?? "",
      ciudad: perfil.ciudad ?? "",
      resumen_tecnico: perfil.resumen_tecnico ?? "",
      sectores: limpiarEtiquetas(perfil.sectores),
      especialidades: limpiarEtiquetas(perfil.especialidades),
      certificaciones: limpiarEtiquetas(perfil.certificaciones),
      anos_experiencia: perfil.anos_experiencia?.toString() ?? "",
      requiere_tarjeta_profesional: perfil.requiere_tarjeta_profesional,
      nivel_academico: perfil.nivel_academico ?? "",
      institucion_educativa: perfil.institucion_educativa ?? "",
      programa_academico: perfil.programa_academico ?? "",
      anio_graduacion: perfil.anio_graduacion?.toString() ?? "",
    },
  });
  const sectores = useWatch({ control, name: "sectores", defaultValue: [] });
  const especialidades = useWatch({ control, name: "especialidades", defaultValue: [] });
  const certificaciones = useWatch({ control, name: "certificaciones", defaultValue: [] });
  const requiereTarjeta = useWatch({
    control,
    name: "requiere_tarjeta_profesional",
    defaultValue: false,
  });

  function datosPasoActual(valores: ValoresFormularioPerfil): DatosPerfilExperto {
    if (paso === 2) {
      return {
        nombres: valores.nombres.trim(),
        apellidos: valores.apellidos.trim(),
        telefono: valores.telefono.trim(),
        fecha_nacimiento: valores.fecha_nacimiento,
        ...(!perfil.numero_documento ? {
          tipo_documento: z.enum(["CC", "CE", "PASAPORTE", "PEP", "PPT"]).parse(valores.tipo_documento),
          numero_documento: valores.numero_documento.trim(),
        } : {}),
      };
    }
    if (paso === 3) {
      return {
        titulo_profesional: valores.titulo_profesional.trim(),
        ciudad: valores.ciudad.trim() || undefined,
        resumen_tecnico: valores.resumen_tecnico.trim(),
        sectores: valores.sectores,
        especialidades: valores.especialidades,
        certificaciones: valores.certificaciones,
        anos_experiencia: Number(valores.anos_experiencia),
        requiere_tarjeta_profesional: valores.requiere_tarjeta_profesional,
      };
    }
    return {
      nivel_academico: valores.nivel_academico.trim(),
      institucion_educativa: valores.institucion_educativa.trim(),
      programa_academico: valores.programa_academico.trim(),
      anio_graduacion: Number(valores.anio_graduacion),
    };
  }

  async function guardarYContinuar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const camposPaso: (keyof ValoresFormularioPerfil)[] = paso === 2
      ? [
          "nombres", "apellidos", "telefono", "fecha_nacimiento",
          ...(!perfil.numero_documento ? ["tipo_documento", "numero_documento"] as const : []),
        ]
      : paso === 3
        ? [
            "titulo_profesional", "anos_experiencia", "ciudad", "resumen_tecnico",
            "sectores", "especialidades", "certificaciones",
          ]
        : ["nivel_academico", "institucion_educativa", "programa_academico", "anio_graduacion"];
    if (!(await trigger(camposPaso))) {
      return;
    }
    setGuardando(true);
    try {
      const actualizado = await guardarDatosMiPerfil(datosPasoActual(getValues()));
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

  const certificacionesLista = certificaciones;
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
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-14">
      <p className="text-center text-xs font-bold uppercase tracking-[0.14em] text-brand-amber sm:text-left">
        Registro de experto · Paso {paso} de 5
      </p>
      <h1 className="mt-2 text-center text-3xl font-semibold tracking-[-0.04em] text-brand-navy sm:text-left sm:text-4xl">
        Completa tu perfil
      </h1>
      <p className="mx-auto mt-3 max-w-3xl text-center leading-7 text-brand-navy sm:mx-0 sm:text-left">
        Guarda cada fase para continuar después. Tu expediente se enviará al
        administrador solo cuando completes los datos y documentos obligatorios.
      </p>

      <ol
        aria-label="Fases del registro"
        className="mx-auto my-8 grid max-w-4xl gap-2 sm:mx-0 sm:grid-cols-5 sm:gap-3"
      >
        {pasos.map(({ numero, titulo: nombrePaso }) => {
          const completado = numero === 1 || numero < paso;
          const actual = numero === paso;
          return (
            <li
              aria-current={actual ? "step" : undefined}
              className={`flex items-center justify-center gap-2 rounded-lg border p-3 text-center text-sm sm:justify-start sm:text-left ${
                actual
                  ? "border-brand-amber bg-brand-navy font-bold text-brand-white"
                  : completado
                    ? "border-transparent bg-brand-gray-50 text-brand-navy"
                      : "border-transparent text-brand-navy"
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
          className="mx-auto grid w-full max-w-4xl gap-5 sm:mx-0"
          noValidate
          onSubmit={(evento) => void guardarYContinuar(evento)}
        >
          {paso === 2 && (
            <>
              <h2 className="text-center text-2xl font-semibold text-brand-navy sm:text-left">
                2. Datos personales
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={etiqueta}>
                  Nombres *
                  <input autoComplete="given-name" className={entrada} aria-invalid={Boolean(errors.nombres)} {...register("nombres")} />
                  {errors.nombres && <span className="font-normal text-red-700" role="alert">{errors.nombres.message}</span>}
                </label>
                <label className={etiqueta}>
                  Apellidos *
                  <input autoComplete="family-name" className={entrada} aria-invalid={Boolean(errors.apellidos)} {...register("apellidos")} />
                  {errors.apellidos && <span className="font-normal text-red-700" role="alert">{errors.apellidos.message}</span>}
                </label>
                <label className={etiqueta}>
                  Teléfono de contacto *
                  <input autoComplete="tel" className={entrada} type="tel" aria-invalid={Boolean(errors.telefono)} {...register("telefono")} />
                  <small className="font-normal text-brand-navy">Incluye al menos 7 dígitos. Tu teléfono no se comparte con empresas.</small>
                  {errors.telefono && <span className="font-normal text-red-700" role="alert">{errors.telefono.message}</span>}
                </label>
                <label className={etiqueta}>
                  Fecha de nacimiento *
                  <input className={entrada} type="date" aria-invalid={Boolean(errors.fecha_nacimiento)} {...register("fecha_nacimiento")} />
                  <small className="font-normal text-brand-navy">
                    Debes ser mayor de edad. Esta fecha no se comparte con empresas.
                  </small>
                  {errors.fecha_nacimiento && <span className="font-normal text-red-700" role="alert">{errors.fecha_nacimiento.message}</span>}
                </label>
                <label className={etiqueta}>
                  Tipo de documento *
                  <select className={entrada} disabled={Boolean(perfil.numero_documento)} aria-invalid={Boolean(errors.tipo_documento)} {...register("tipo_documento")}>
                    <option value="">Selecciona un tipo</option>
                    <option value="CC">Cédula de ciudadanía</option>
                    <option value="CE">Cédula de extranjería</option>
                    <option value="PASAPORTE">Pasaporte</option>
                    <option value="PEP">PEP</option>
                    <option value="PPT">PPT</option>
                  </select>
                  {errors.tipo_documento && <span className="font-normal text-red-700" role="alert">{errors.tipo_documento.message}</span>}
                </label>
                <label className={etiqueta}>
                  Número de documento *
                  <input className={entrada} readOnly={Boolean(perfil.numero_documento)} aria-invalid={Boolean(errors.numero_documento)} {...register("numero_documento")} />
                  <small className="font-normal text-brand-navy">Una vez guardado no podrás modificarlo. Para correcciones, contacta a administración.</small>
                  {errors.numero_documento && <span className="font-normal text-red-700" role="alert">{errors.numero_documento.message}</span>}
                </label>
              </div>
            </>
          )}

          {paso === 3 && (
            <>
              <h2 className="text-center text-2xl font-semibold text-brand-navy sm:text-left">
                3. Datos profesionales
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={etiqueta}>
                  Título profesional *
                  <input className={entrada} list="ingenierias-disponibles" aria-invalid={Boolean(errors.titulo_profesional)} {...register("titulo_profesional")} />
                  {errors.titulo_profesional && <span className="font-normal text-red-700" role="alert">{errors.titulo_profesional.message}</span>}
                  <datalist id="ingenierias-disponibles">
                    {ingenieriasDisponibles.map((ingenieria) => (
                      <option key={ingenieria} value={ingenieria} />
                    ))}
                  </datalist>
                </label>
                <label className={etiqueta}>
                  Años de experiencia *
                  <input className={entrada} max="70" min="0" type="number" aria-invalid={Boolean(errors.anos_experiencia)} {...register("anos_experiencia")} />
                  {errors.anos_experiencia && <span className="font-normal text-red-700" role="alert">{errors.anos_experiencia.message}</span>}
                </label>
                <label className={etiqueta}>
                  Ciudad de residencia
                  <input autoComplete="address-level2" className={entrada} maxLength={120} aria-invalid={Boolean(errors.ciudad)} {...register("ciudad")} />
                  <span className="font-normal text-brand-navy">
                    Se usa para filtrar necesidades presenciales y no se comparte como dato de contacto.
                  </span>
                  {errors.ciudad && <span className="font-normal text-red-700" role="alert">{errors.ciudad.message}</span>}
                </label>
                <EntradaEtiquetas
                  id="sectores-experto"
                  titulo="Sectores *"
                  valores={sectores}
                  onChange={(valores) => setValue("sectores", valores, { shouldValidate: true, shouldDirty: true })}
                  maximo={12}
                  placeholder="Ej. Alimentos"
                  requerido
                  error={errors.sectores?.message}
                />
                <EntradaEtiquetas
                  id="especialidades-experto"
                  titulo="Especialidades *"
                  valores={especialidades}
                  onChange={(valores) => setValue("especialidades", valores, { shouldValidate: true, shouldDirty: true })}
                  maximo={20}
                  placeholder="Ej. Gestión de calidad"
                  requerido
                  error={errors.especialidades?.message}
                />
                <EntradaEtiquetas
                  id="certificaciones-experto"
                  titulo="Certificaciones"
                  valores={certificaciones}
                  onChange={(valores) => setValue("certificaciones", valores, { shouldValidate: true, shouldDirty: true })}
                  maximo={20}
                  placeholder="Ej. ISO 9001"
                  error={errors.certificaciones?.message}
                />
              </div>
              <label className={etiqueta}>
                Resumen técnico * (mínimo 40 caracteres)
                <textarea className={`${entrada} min-h-32 py-3`} aria-invalid={Boolean(errors.resumen_tecnico)} {...register("resumen_tecnico")} />
                {errors.resumen_tecnico && <span className="font-normal text-red-700" role="alert">{errors.resumen_tecnico.message}</span>}
              </label>
              <label className="flex items-start gap-3 text-sm leading-6 text-brand-navy ">
                <input className="mt-1 h-4 w-4 accent-brand-amber" type="checkbox" {...register("requiere_tarjeta_profesional")} />
                Mi profesión requiere tarjeta o matrícula profesional vigente.
              </label>
            </>
          )}

          {paso === 4 && (
            <>
              <h2 className="text-center text-2xl font-semibold text-brand-navy sm:text-left">
                4. Datos educativos
              </h2>
              <p className="text-sm leading-6 text-brand-navy ">
                Registra tu formación titulada. En el siguiente paso adjuntarás el
                PDF de tu diploma o acta de grado.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className={etiqueta}>
                  Nivel académico *
                  <select className={entrada} aria-invalid={Boolean(errors.nivel_academico)} {...register("nivel_academico")}>
                    <option value="">Selecciona un nivel</option>
                    <option value="Técnico">Técnico</option>
                    <option value="Tecnólogo">Tecnólogo</option>
                    <option value="Profesional universitario">Profesional universitario</option>
                    <option value="Especialización">Especialización</option>
                    <option value="Maestría">Maestría</option>
                    <option value="Doctorado">Doctorado</option>
                  </select>
                  {errors.nivel_academico && <span className="font-normal text-red-700" role="alert">{errors.nivel_academico.message}</span>}
                </label>
                <label className={etiqueta}>
                  Programa o título obtenido *
                  <input className={entrada} aria-invalid={Boolean(errors.programa_academico)} {...register("programa_academico")} />
                  {errors.programa_academico && <span className="font-normal text-red-700" role="alert">{errors.programa_academico.message}</span>}
                </label>
                <label className={etiqueta}>
                  Institución educativa *
                  <input autoComplete="organization" className={entrada} aria-invalid={Boolean(errors.institucion_educativa)} {...register("institucion_educativa")} />
                  {errors.institucion_educativa && <span className="font-normal text-red-700" role="alert">{errors.institucion_educativa.message}</span>}
                </label>
                <label className={etiqueta}>
                  Año de graduación *
                  <input className={entrada} max={new Date().getFullYear()} min="1950" type="number" aria-invalid={Boolean(errors.anio_graduacion)} {...register("anio_graduacion")} />
                  {errors.anio_graduacion && <span className="font-normal text-red-700" role="alert">{errors.anio_graduacion.message}</span>}
                </label>
              </div>
            </>
          )}

          <div className="flex flex-col justify-center gap-3 border-t border-brand-amber pt-5 sm:flex-row sm:justify-between">
            {paso > 2 ? (
              <button
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-white px-5 font-semibold text-brand-navy transition hover:bg-brand-gray-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber sm:w-auto"
                onClick={() => setPaso((actual) => actual - 1)}
                type="button"
              >
                <ArrowLeft aria-hidden="true" size={18} /><span className="max-lg:sr-only">Anterior</span>
              </button>
            ) : (
              <span />
            )}
            <button
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber disabled:opacity-60 sm:w-auto"
              disabled={guardando}
              type="submit"
            >
              <span className="max-lg:sr-only">{guardando ? "Guardando..." : "Guardar y continuar"}</span><ArrowRight aria-hidden="true" size={18} />
            </button>
          </div>
        </form>
      )}

      {paso === 5 && (
        <section>
          <h2 className="text-2xl font-semibold text-brand-navy ">
            5. Documentos PDF
          </h2>
          <p className="mt-2 text-sm leading-6 text-brand-navy ">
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
          <div className="mt-6 flex flex-col items-stretch justify-center gap-3 border-t border-brand-amber pt-5 sm:flex-row sm:items-center sm:justify-between">
            <button
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-white px-5 font-semibold text-brand-navy transition hover:bg-brand-gray-50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber sm:w-auto"
              onClick={() => setPaso(4)}
              type="button"
            >
              <ArrowLeft aria-hidden="true" size={18} /><span className="max-lg:sr-only">Anterior</span>
            </button>
            <button
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              disabled={!documentosCompletos || !perfil.tiene_foto || enviando}
              onClick={() => void enviarRevision()}
              type="button"
            >
              <Send aria-hidden="true" size={18} /><span className="max-lg:sr-only">{enviando ? "Enviando..." : "Enviar expediente para aprobación"}</span>
            </button>
          </div>
          {(!documentosCompletos || !perfil.tiene_foto) && (
            <p className="mt-3 text-sm text-brand-amber ">
              Carga la foto y todos los documentos requeridos para habilitar el envío. El
              servidor volverá a validar el expediente.
            </p>
          )}
        </section>
      )}
    </main>
  );
}
