"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import type { PerfilExperto } from "@/funcionalidades/expertos/esquemas/perfil-experto.schema";
import {
  actualizarTelefonoExperto,
  consultarMiPerfilExperto,
  subirActualizacionPerfil,
  type TipoActualizacionPerfil,
} from "@/servicios/perfil-experto.service";
import { ErrorApi } from "@/servicios/expertos.service";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";

const entrada =
  "min-h-12 w-full rounded-lg bg-brand-gray-50 px-3 text-sm font-normal text-brand-navy outline-none transition focus:ring-2 focus:ring-brand-amber";
const etiqueta = "grid gap-2 text-sm font-semibold text-brand-navy";

function mensaje(error: unknown, predeterminado: string): string {
  return error instanceof ErrorApi ? error.message : predeterminado;
}

export function FormularioActualizacionesPerfil({
  perfil,
  onActualizar,
}: {
  perfil: PerfilExperto;
  onActualizar: (perfil: PerfilExperto) => void;
}) {
  const [telefono, setTelefono] = useState(perfil.telefono ?? "");
  const [guardandoTelefono, setGuardandoTelefono] = useState(false);
  const [tipo, setTipo] = useState<TipoActualizacionPerfil>("certificacion_adicional");
  const [nombre, setNombre] = useState("");
  const [institucion, setInstitucion] = useState("");
  const [nivelAcademico, setNivelAcademico] = useState("");
  const [anioGraduacion, setAnioGraduacion] = useState("");
  const [emitidaEl, setEmitidaEl] = useState("");
  const [venceEl, setVenceEl] = useState("");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [archivoVersion, setArchivoVersion] = useState(0);
  const [enviando, setEnviando] = useState(false);

  async function guardarTelefono(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setGuardandoTelefono(true);
    try {
      const actualizado = await actualizarTelefonoExperto(telefono);
      onActualizar(actualizado);
      toast.success("Teléfono actualizado.");
    } catch (error: unknown) {
      toast.error(mensaje(error, "No se pudo actualizar el teléfono."));
    } finally {
      setGuardandoTelefono(false);
    }
  }

  async function enviarActualizacion(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!archivo) {
      toast.error("Selecciona el documento PDF que respalda este dato.");
      return;
    }
    if (tipo === "certificacion_adicional" && emitidaEl && venceEl && venceEl < emitidaEl) {
      toast.error("La fecha de vencimiento no puede ser anterior a la fecha de emisión.");
      return;
    }

    setEnviando(true);
    try {
      await subirActualizacionPerfil(tipo, {
        nombre,
        institucion,
        archivo,
        ...(tipo === "estudio_adicional"
          ? {
              nivelAcademico,
              anioGraduacion: Number(anioGraduacion),
            }
          : {
              emitidaEl: emitidaEl || undefined,
              venceEl: venceEl || undefined,
            }),
      });
      onActualizar(await consultarMiPerfilExperto());
      setNombre("");
      setInstitucion("");
      setNivelAcademico("");
      setAnioGraduacion("");
      setEmitidaEl("");
      setVenceEl("");
      setArchivo(null);
      setArchivoVersion((version) => version + 1);
      toast.success("Enviado. Tu perfil aprobado sigue activo mientras revisamos este dato.");
    } catch (error: unknown) {
      toast.error(mensaje(error, "No se pudo enviar la actualización."));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="grid gap-5">
      <section className="rounded-2xl bg-brand-white p-4 sm:p-8">
        <h2 className="text-xl font-semibold text-brand-navy">Datos de contacto</h2>
        <p className="mt-2 text-sm leading-6 text-brand-navy">
          Estos datos se actualizan de inmediato y no cambian la aprobación de tu perfil.
        </p>
        <form className="mt-5 grid gap-4 sm:max-w-xl" onSubmit={(evento) => void guardarTelefono(evento)}>
          <label className={etiqueta}>
            Teléfono
            <input
              autoComplete="tel"
              className={entrada}
              maxLength={20}
              minLength={7}
              onChange={(evento) => setTelefono(evento.target.value)}
              pattern="[0-9+() -]+"
              required
              type="tel"
              value={telefono}
            />
            <span className="font-normal">Incluye al menos 7 dígitos.</span>
          </label>
          <button
            className="min-h-11 w-full rounded-lg bg-brand-navy px-4 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy disabled:cursor-not-allowed disabled:opacity-50 sm:w-fit"
            disabled={guardandoTelefono || telefono.trim() === (perfil.telefono ?? "")}
            type="submit"
          >
            {guardandoTelefono ? "Guardando..." : "Guardar teléfono"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl bg-brand-white p-4 sm:p-8">
        <h2 className="text-xl font-semibold text-brand-navy">Agregar estudios o certificaciones</h2>
        <p className="mt-2 text-sm leading-6 text-brand-navy">
          Agrega cada logro por separado y adjunta su soporte en PDF. Tu información aprobada no se reemplaza; el nuevo dato se publica cuando administración lo apruebe.
        </p>
        <form className="mt-5 grid gap-5 sm:grid-cols-2" onSubmit={(evento) => void enviarActualizacion(evento)}>
          <label className={etiqueta}>
            Tipo de información
            <select
              className={entrada}
              onChange={(evento) => {
                const tipoSeleccionado = evento.target.value;
                if (
                  tipoSeleccionado === "certificacion_adicional" ||
                  tipoSeleccionado === "estudio_adicional"
                ) {
                  setTipo(tipoSeleccionado);
                }
                setNombre("");
                setInstitucion("");
                setNivelAcademico("");
                setAnioGraduacion("");
                setEmitidaEl("");
                setVenceEl("");
                setArchivo(null);
                setArchivoVersion((version) => version + 1);
              }}
              value={tipo}
            >
              <option value="certificacion_adicional">Certificación</option>
              <option value="estudio_adicional">Estudio o formación</option>
            </select>
          </label>
          <label className={etiqueta}>
            {tipo === "certificacion_adicional" ? "Nombre de la certificación" : "Programa o estudio"}
            <input
              className={entrada}
              maxLength={160}
              onChange={(evento) => setNombre(evento.target.value)}
              required
              value={nombre}
            />
          </label>
          <label className={etiqueta}>
            {tipo === "certificacion_adicional" ? "Entidad que la expide" : "Institución educativa"}
            <input
              className={entrada}
              maxLength={180}
              onChange={(evento) => setInstitucion(evento.target.value)}
              required
              value={institucion}
            />
          </label>
          {tipo === "estudio_adicional" ? (
            <>
              <label className={etiqueta}>
                Nivel académico
                <input
                  className={entrada}
                  maxLength={80}
                  onChange={(evento) => setNivelAcademico(evento.target.value)}
                  required
                  value={nivelAcademico}
                />
              </label>
              <label className={etiqueta}>
                Año de graduación
                <input
                  className={entrada}
                  max={new Date().getFullYear() + 5}
                  min={1950}
                  onChange={(evento) => setAnioGraduacion(evento.target.value)}
                  required
                  type="number"
                  value={anioGraduacion}
                />
              </label>
            </>
          ) : (
            <>
              <label className={etiqueta}>
                Fecha de emisión (opcional)
                <input className={entrada} onChange={(evento) => setEmitidaEl(evento.target.value)} type="date" value={emitidaEl} />
              </label>
              <label className={etiqueta}>
                Fecha de vencimiento (opcional)
                <input className={entrada} onChange={(evento) => setVenceEl(evento.target.value)} type="date" value={venceEl} />
              </label>
            </>
          )}
          <label className={`${etiqueta} sm:col-span-2`}>
            Soporte PDF (máximo 10 MB)
            <input
              accept="application/pdf,.pdf"
              className="min-h-12 w-full rounded-lg bg-brand-gray-50 text-sm text-brand-navy file:mr-3 file:min-h-12 file:border-0 file:bg-brand-navy file:px-4 file:font-semibold file:text-brand-white"
              key={archivoVersion}
              onChange={(evento) => setArchivo(evento.target.files?.[0] ?? null)}
              required
              type="file"
            />
          </label>
          <button
            className="min-h-11 w-full rounded-lg bg-brand-amber px-4 text-sm font-semibold text-brand-navy transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 sm:w-fit"
            disabled={enviando || !archivo}
            type="submit"
          >
            {enviando ? "Enviando..." : "Enviar para revisión"}
          </button>
        </form>
      </section>
    </div>
  );
}
