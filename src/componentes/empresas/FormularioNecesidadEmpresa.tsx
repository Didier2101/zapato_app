"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { EntradaDecimal } from "@/componentes/comercial/EntradaDecimal";
import { formatoEntradaInicial, leerNumeroColombiano } from "@/funcionalidades/comercial/formato-numero";
import {
  esquemaCrearNecesidadEmpresa,
  type CrearNecesidadEmpresa,
  type NecesidadEmpresa,
} from "@/funcionalidades/empresas/esquemas/necesidad-empresa.schema";
import {
  actualizarNecesidadEmpresa,
  publicarNecesidadEmpresa,
} from "@/servicios/empresas.service";
import { ErrorApi } from "@/servicios/expertos.service";

type ValoresFormulario = {
  titulo: string;
  descripcion: string;
  requisitos_obligatorios: string;
  certificaciones_requeridas: string;
  experiencia_minima: string;
  requiere_tarjeta_profesional: boolean;
  fecha_inicio: string;
  tipo_duracion: "horas" | "dias";
  cantidad_duracion: string;
  hora_inicio: string;
  hora_fin: string;
  presupuesto_minimo: string;
  presupuesto_maximo: string;
};

const claseEntrada =
  "min-h-12 w-full rounded-lg border border-slate-200 bg-white px-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

function valoresIniciales(necesidad?: NecesidadEmpresa): ValoresFormulario {
  return {
    titulo: necesidad?.titulo ?? "",
    descripcion: necesidad?.descripcion ?? "",
    requisitos_obligatorios:
      necesidad?.requisitos_obligatorios.join("\n") ?? "",
    certificaciones_requeridas:
      necesidad?.certificaciones_requeridas.join("\n") ?? "",
    experiencia_minima:
      necesidad?.experiencia_minima?.toString() ?? "",
    requiere_tarjeta_profesional:
      necesidad?.requiere_tarjeta_profesional ?? false,
    fecha_inicio: necesidad?.fecha_inicio ?? "",
    tipo_duracion: necesidad?.tipo_duracion === "dias" ? "dias" : "horas",
    cantidad_duracion: necesidad?.cantidad_duracion?.toString() ?? "1",
    hora_inicio: necesidad?.hora_inicio?.slice(0, 5) ?? "",
    hora_fin: necesidad?.hora_fin?.slice(0, 5) ?? "",
    presupuesto_minimo: formatoEntradaInicial(necesidad?.presupuesto_minimo),
    presupuesto_maximo: formatoEntradaInicial(necesidad?.presupuesto_maximo),
  };
}

function listaDesdeTexto(texto: string): string[] {
  return texto
    .split(/\r?\n/)
    .map((valor) => valor.trim())
    .filter(Boolean);
}

function numeroOpcional(valor: string): number | undefined {
  return valor.trim() ? Number(valor) : undefined;
}

function mensajeError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "No se pudo guardar la necesidad. Intenta de nuevo.";
}

export function FormularioNecesidadEmpresa({
  necesidad,
  onGuardada,
}: {
  necesidad?: NecesidadEmpresa;
  onGuardada?: (necesidad: NecesidadEmpresa) => void;
}) {
  const router = useRouter();
  const [datos, setDatos] = useState(() => valoresIniciales(necesidad));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fechaActual] = useState(() => {
    const ahora = new Date();
    return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
  });
  const editando = necesidad !== undefined;
  const fechaMinima =
    editando && datos.fecha_inicio && datos.fecha_inicio < fechaActual
      ? datos.fecha_inicio
      : fechaActual;

  function cambiar<K extends keyof ValoresFormulario>(
    campo: K,
    valor: ValoresFormulario[K],
  ) {
    setDatos((actuales) => ({ ...actuales, [campo]: valor }));
  }

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setError(null);
    const entrada = {
      titulo: datos.titulo,
      descripcion: datos.descripcion,
      requisitos_obligatorios: listaDesdeTexto(
        datos.requisitos_obligatorios,
      ),
      certificaciones_requeridas: listaDesdeTexto(
        datos.certificaciones_requeridas,
      ),
      experiencia_minima: numeroOpcional(datos.experiencia_minima),
      requiere_tarjeta_profesional: datos.requiere_tarjeta_profesional,
      fecha_inicio: datos.fecha_inicio,
      tipo_duracion: datos.tipo_duracion,
      cantidad_duracion: Number(datos.cantidad_duracion),
      hora_inicio: datos.hora_inicio,
      ...(datos.tipo_duracion === "dias"
        ? { hora_fin: datos.hora_fin }
        : {}),
      presupuesto_minimo: datos.presupuesto_minimo ? leerNumeroColombiano(datos.presupuesto_minimo) : undefined,
      presupuesto_maximo: datos.presupuesto_maximo ? leerNumeroColombiano(datos.presupuesto_maximo) : undefined,
    };
    const validacion = esquemaCrearNecesidadEmpresa.safeParse(entrada);
    if (!validacion.success) {
      setError(
        validacion.error.issues[0]?.message ??
          "Revisa los datos ingresados.",
      );
      return;
    }

    setGuardando(true);
    try {
      const datosValidados: CrearNecesidadEmpresa = validacion.data;
      const guardada = editando
        ? await actualizarNecesidadEmpresa(necesidad.id, datosValidados)
        : await publicarNecesidadEmpresa(datosValidados);
      if (onGuardada) {
        onGuardada(guardada);
      } else {
        router.push(`/empresas/necesidades/${guardada.id}`);
      }
    } catch (fallo: unknown) {
      setError(mensajeError(fallo));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        className="text-sm font-semibold text-blue-700 underline underline-offset-2"
        href={
          necesidad
            ? `/empresas/necesidades/${necesidad.id}`
            : "/empresas/necesidades"
        }
      >
        {necesidad ? "Volver al detalle" : "Volver a mis necesidades"}
      </Link>
      <header className="mt-5">
        <p className="text-sm font-semibold text-blue-700">
          Gestión de necesidades
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em] text-slate-950">
          {editando ? "Editar necesidad" : "Publicar una necesidad"}
        </h1>
        <p className="mt-3 leading-7 text-slate-600">
          Define el problema técnico, cuándo necesitas el servicio y el horario
          esperado. La ciudad corresponde a la registrada en el perfil de tu
          empresa.
        </p>
      </header>

      {error && (
        <p
          className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          role="alert"
        >
          {error}
        </p>
      )}

      <form
        className="mt-8 grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
        onSubmit={(evento) => void guardar(evento)}
      >
        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Título *
          <input
            className={claseEntrada}
            maxLength={180}
            minLength={3}
            onChange={(evento) => cambiar("titulo", evento.target.value)}
            required
            value={datos.titulo}
          />
        </label>

        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Describe el problema y el resultado esperado *
          <textarea
            className={`${claseEntrada} min-h-32 py-3`}
            maxLength={10000}
            minLength={20}
            onChange={(evento) => cambiar("descripcion", evento.target.value)}
            required
            value={datos.descripcion}
          />
        </label>

        <div className="grid gap-5 rounded-xl border border-blue-100 bg-blue-50/50 p-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Fecha de inicio *
            <input
              className={claseEntrada}
              min={fechaMinima}
              onChange={(evento) => cambiar("fecha_inicio", evento.target.value)}
              required
              type="date"
              value={datos.fecha_inicio}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Duración *
            <select
              className={claseEntrada}
              onChange={(evento) => {
                const tipo = evento.target.value === "dias" ? "dias" : "horas";
                setDatos((actuales) => ({
                  ...actuales,
                  tipo_duracion: tipo,
                  cantidad_duracion: "1",
                  hora_fin: "",
                }));
              }}
              value={datos.tipo_duracion}
            >
              <option value="horas">Horas en una fecha</option>
              <option value="dias">Días consecutivos</option>
            </select>
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Cantidad de {datos.tipo_duracion === "horas" ? "horas" : "días"} *
            <input
              className={claseEntrada}
              max={datos.tipo_duracion === "horas" ? 24 : 90}
              min={1}
              onChange={(evento) =>
                cambiar("cantidad_duracion", evento.target.value)
              }
              required
              type="number"
              value={datos.cantidad_duracion}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Hora de inicio *
            <input
              className={claseEntrada}
              onChange={(evento) => cambiar("hora_inicio", evento.target.value)}
              required
              type="time"
              value={datos.hora_inicio}
            />
          </label>
          {datos.tipo_duracion === "dias" && (
            <label className="grid gap-2 text-sm font-semibold text-slate-700 sm:col-span-2">
              Hora de finalización diaria *
              <input
                className={claseEntrada}
                onChange={(evento) => cambiar("hora_fin", evento.target.value)}
                required
                type="time"
                value={datos.hora_fin}
              />
            </label>
          )}
          <p className="text-xs leading-5 text-slate-600 sm:col-span-2">
            Para varios días se validan todos los días solicitados. El horario
            puede ser nocturno; la disponibilidad del experto se valida por día,
            no por franja horaria personalizada.
          </p>
        </div>

        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Requisitos indispensables
          <textarea
            className={`${claseEntrada} min-h-24 py-3`}
            onChange={(evento) =>
              cambiar("requisitos_obligatorios", evento.target.value)
            }
            placeholder="Un requisito por línea"
            value={datos.requisitos_obligatorios}
          />
        </label>

        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Certificaciones requeridas
          <textarea
            className={`${claseEntrada} min-h-24 py-3`}
            onChange={(evento) =>
              cambiar("certificaciones_requeridas", evento.target.value)
            }
            placeholder="Una certificación por línea"
            value={datos.certificaciones_requeridas}
          />
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Experiencia mínima (años)
            <input
              className={claseEntrada}
              max={70}
              min={0}
              onChange={(evento) =>
                cambiar("experiencia_minima", evento.target.value)
              }
              type="number"
              value={datos.experiencia_minima}
            />
          </label>
          <label className="flex items-center gap-3 self-end pb-3 text-sm font-semibold text-slate-700">
            <input
              checked={datos.requiere_tarjeta_profesional}
              className="h-4 w-4 accent-blue-700"
              onChange={(evento) =>
                cambiar("requiere_tarjeta_profesional", evento.target.checked)
              }
              type="checkbox"
            />
            Exigir tarjeta profesional
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Presupuesto total mínimo (COP)
            <EntradaDecimal
              className={claseEntrada}
              onChange={(valor) => cambiar("presupuesto_minimo", valor)}
              value={datos.presupuesto_minimo}
            />
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Presupuesto total máximo (COP)
            <EntradaDecimal
              className={claseEntrada}
              onChange={(valor) => cambiar("presupuesto_maximo", valor)}
              value={datos.presupuesto_maximo}
            />
          </label>
        </div>
        <p className="text-xs text-slate-600">Usa puntos para los miles y coma para los decimales, por ejemplo 1.250.000,34.</p>
        <p className="text-xs text-slate-600">El presupuesto total incluye honorarios, cargo de plataforma e IVA estimado sobre el cargo. Se usa para filtrar candidatos.</p>

        <button
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
          disabled={guardando}
          type="submit"
        >
          <Save aria-hidden="true" size={18} /><span className="max-lg:sr-only">{guardando
            ? "Guardando..."
            : editando
              ? "Guardar cambios"
              : "Publicar necesidad"}</span>
        </button>
      </form>
    </div>
  );
}
