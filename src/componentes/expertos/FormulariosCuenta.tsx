"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { KeyRound, Mail, RefreshCw, Send } from "lucide-react";
import { IndicadorCarga } from "@/componentes/navegacion/IndicadorCarga";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { useCriterioActivoSwal } from "@/componentes/notificaciones/CriterioActivoSwal";
import { cambiarContrasena, estadoDesactivacion, solicitarCorreo, solicitarDesactivacion } from "@/servicios/cuenta.service";
import { ErrorApi } from "@/servicios/expertos.service";
import { esquemaMotivoDesactivacion, motivosDesactivacion } from "@/funcionalidades/expertos/esquemas/desactivacion.schema";

const entrada = "min-h-11 w-full rounded-lg border border-slate-300 px-3 text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100";
const boton = "inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60";

function mensaje(error: unknown): string {
  return error instanceof ErrorApi ? error.message : "No se pudo completar la operación.";
}

export function FormularioContrasena() {
  const router = useRouter();
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmacion, setConfirmacion] = useState("");
  const [guardando, setGuardando] = useState(false);
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!nueva.trim() || nueva !== confirmacion) {
      toast.error("La nueva contraseña debe ser válida y coincidir con la confirmación.");
      return;
    }
    setGuardando(true);
    try {
      await cambiarContrasena(actual, nueva, confirmacion);
      toast.success("Contraseña actualizada. Inicia sesión de nuevo.");
      router.replace("/acceso");
      router.refresh();
    } catch (error: unknown) {
      toast.error(mensaje(error));
    } finally {
      setGuardando(false);
    }
  }
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <h2 className="text-xl font-semibold">Cambiar contraseña</h2>
      <p className="mt-2 text-sm text-slate-600">Al guardar se cerrarán todas tus sesiones y deberás ingresar nuevamente.</p>
      <form className="mt-6 grid max-w-xl gap-4" onSubmit={(evento) => void enviar(evento)}>
        <label className="grid gap-2 text-sm font-semibold">Contraseña actual<input className={entrada} type="password" autoComplete="current-password" required maxLength={128} value={actual} onChange={(e) => setActual(e.target.value)} /></label>
        <label className="grid gap-2 text-sm font-semibold">Nueva contraseña<input className={entrada} type="password" autoComplete="new-password" required minLength={12} maxLength={128} value={nueva} onChange={(e) => setNueva(e.target.value)} /></label>
        <label className="grid gap-2 text-sm font-semibold">Confirmar nueva contraseña<input className={entrada} type="password" autoComplete="new-password" required maxLength={128} value={confirmacion} onChange={(e) => setConfirmacion(e.target.value)} /></label>
        <div><button className={boton} disabled={guardando} type="submit" aria-label="Cambiar contraseña"><KeyRound size={18} aria-hidden="true" /><span className="max-lg:sr-only">{guardando ? "Guardando..." : "Cambiar contraseña"}</span></button></div>
      </form>
    </section>
  );
}

export function FormularioCorreo() {
  const [correo, setCorreo] = useState("");
  const [actual, setActual] = useState("");
  const [guardando, setGuardando] = useState(false);
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setGuardando(true);
    try {
      await solicitarCorreo(correo, actual);
      setActual("");
      toast.success("Revisa el nuevo correo y sigue el enlace de confirmación.");
    } catch (error: unknown) {
      toast.error(mensaje(error));
    } finally {
      setGuardando(false);
    }
  }
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <h2 className="text-xl font-semibold">Cambiar correo</h2>
      <p className="mt-2 text-sm text-slate-600">Enviaremos un enlace al nuevo correo. El actual seguirá activo hasta que lo confirmes; el enlace vence en una hora.</p>
      <form className="mt-6 grid max-w-xl gap-4" onSubmit={(evento) => void enviar(evento)}>
        <label className="grid gap-2 text-sm font-semibold">Nuevo correo<input className={entrada} type="email" autoComplete="email" required maxLength={254} value={correo} onChange={(e) => setCorreo(e.target.value)} /></label>
        <label className="grid gap-2 text-sm font-semibold">Contraseña actual<input className={entrada} type="password" autoComplete="current-password" required maxLength={128} value={actual} onChange={(e) => setActual(e.target.value)} /></label>
        <div><button className={boton} disabled={guardando} type="submit" aria-label="Enviar confirmación"><Mail size={18} aria-hidden="true" /><span className="max-lg:sr-only">{guardando ? "Enviando..." : "Enviar confirmación"}</span></button></div>
      </form>
    </section>
  );
}

export function SolicitudDesactivacionExperto() {
  const confirmar = useCriterioActivoSwal();
  const [enviando, setEnviando] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [detalle, setDetalle] = useState("");
  const consulta = useQuery({ queryKey: ["experto", "desactivacion"], queryFn: estadoDesactivacion });
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const resultado = esquemaMotivoDesactivacion.safeParse(motivo);
    if (!resultado.success) {
      toast.error("Selecciona un motivo para tu solicitud.");
      return;
    }
    if (resultado.data === "otro" && !detalle.trim()) {
      toast.error("Describe el motivo de tu solicitud.");
      return;
    }
    const aceptado = await confirmar({ titulo: "¿Solicitar la desactivación?", mensaje: "Administración revisará la solicitud. Si la aprueba, perderás el acceso y tus datos se conservarán.", confirmar: "Sí, solicitar", cancelar: "Cancelar" });
    if (!aceptado) return;
    setEnviando(true);
    try {
      await solicitarDesactivacion(resultado.data, resultado.data === "otro" ? detalle.trim() : null);
      await consulta.refetch();
      toast.success("Tu solicitud fue enviada a administración.");
    } catch (error: unknown) {
      toast.error(mensaje(error));
    } finally {
      setEnviando(false);
    }
  }
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
      <h2 className="text-xl font-semibold">Solicitar desactivación de cuenta</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">Administración revisará tu solicitud. Si se aprueba, se desactivará tu acceso y se conservarán tus datos; no se borrarán de forma definitiva.</p>
      {consulta.isPending ? <IndicadorCarga mensaje="Consultando solicitud..." /> : consulta.isError ? (
        <div role="alert" className="mt-5 text-red-700"><p>{mensaje(consulta.error)}</p><button className="mt-3 inline-flex items-center gap-2 underline" aria-label="Reintentar consulta" type="button" onClick={() => void consulta.refetch()}><RefreshCw size={17} aria-hidden="true" /><span className="max-lg:sr-only">Reintentar</span></button></div>
      ) : consulta.data.estado === "pendiente" ? (
        <p role="status" className="mt-5 rounded-lg bg-amber-50 p-4 text-amber-900">Tu solicitud está pendiente de revisión.</p>
      ) : (
        <form className="mt-5 grid max-w-xl gap-4" onSubmit={(evento) => void enviar(evento)}>
          {consulta.data.estado === "rechazada" && <p className="mb-4 text-sm text-slate-600">Tu solicitud anterior fue rechazada. Puedes enviar otra.</p>}
          <label className="grid gap-2 text-sm font-semibold">
            Motivo de la solicitud
            <select className={entrada} required value={motivo} onChange={(evento) => setMotivo(evento.target.value)}>
              <option value="">Selecciona un motivo</option>
              {Object.entries(motivosDesactivacion).map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
            </select>
          </label>
          {motivo === "otro" && (
            <label className="grid gap-2 text-sm font-semibold">
              Describe el motivo
              <textarea className={`${entrada} py-3`} required maxLength={1000} rows={4} value={detalle} onChange={(evento) => setDetalle(evento.target.value)} />
            </label>
          )}
          <div><button className={boton} disabled={enviando} type="submit" aria-label="Solicitar desactivación"><Send size={18} aria-hidden="true" /><span className="max-lg:sr-only">{enviando ? "Enviando..." : "Enviar solicitud"}</span></button></div>
        </form>
      )}
    </section>
  );
}

