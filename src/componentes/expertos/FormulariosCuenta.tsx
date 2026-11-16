"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { KeyRound, Mail, RefreshCw, Send } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { IndicadorCarga } from "@/componentes/navegacion/IndicadorCarga";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { useCriterioActivoSwal } from "@/componentes/notificaciones/CriterioActivoSwal";
import { cambiarContrasena, estadoDesactivacion, solicitarCorreo, solicitarDesactivacion } from "@/servicios/cuenta.service";
import { ErrorApi } from "@/servicios/expertos.service";
import { motivosDesactivacion } from "@/funcionalidades/expertos/esquemas/desactivacion.schema";
import {
  esquemaCambiarContrasena,
  esquemaCambioCorreo,
  esquemaSolicitudDesactivacion,
  type CambiarContrasenaFormulario,
  type CambioCorreoFormulario,
  type SolicitudDesactivacionFormulario,
} from "@/funcionalidades/expertos/esquemas/cuenta.schema";

const entrada = "min-h-12 w-full rounded-lg bg-brand-gray-50 px-3 text-brand-navy outline-none transition focus:ring-2 focus:ring-brand-amber";
const boton = "inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber disabled:opacity-60 sm:w-auto";

function mensaje(error: unknown): string {
  return error instanceof ErrorApi ? error.message : "No se pudo completar la operación.";
}

export function FormularioContrasena() {
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<CambiarContrasenaFormulario>({
      resolver: zodResolver(esquemaCambiarContrasena),
      defaultValues: { actual: "", nueva: "", confirmacion: "" },
    });
  async function enviar(datos: CambiarContrasenaFormulario) {
    try {
      await cambiarContrasena(datos.actual, datos.nueva, datos.confirmacion);
      toast.success("Contraseña actualizada. Inicia sesión de nuevo.");
      router.replace("/acceso");
      router.refresh();
    } catch (error: unknown) {
      toast.error(mensaje(error));
    }
  }
  return (
    <section className="rounded-2xl bg-brand-white p-4 sm:p-8">
      <h2 className="text-center text-xl font-semibold sm:text-left">Cambiar contraseña</h2>
      <p className="mt-2 text-center text-sm text-brand-navy sm:text-left">Al guardar se cerrarán todas tus sesiones y deberás ingresar nuevamente.</p>
      <form className="mx-auto mt-6 grid w-full max-w-xl gap-4 sm:mx-0" noValidate onSubmit={handleSubmit(enviar)}>
        <label className="grid gap-2 text-sm font-semibold">Contraseña actual<input className={entrada} type="password" autoComplete="current-password" aria-invalid={Boolean(errors.actual)} {...register("actual")} />{errors.actual && <span className="text-sm font-normal text-red-700" role="alert">{errors.actual.message}</span>}</label>
        <label className="grid gap-2 text-sm font-semibold">Nueva contraseña<input className={entrada} type="password" autoComplete="new-password" aria-invalid={Boolean(errors.nueva)} {...register("nueva", { deps: "confirmacion" })} />{errors.nueva && <span className="text-sm font-normal text-red-700" role="alert">{errors.nueva.message}</span>}</label>
        <label className="grid gap-2 text-sm font-semibold">Confirmar nueva contraseña<input className={entrada} type="password" autoComplete="new-password" aria-invalid={Boolean(errors.confirmacion)} {...register("confirmacion")} />{errors.confirmacion && <span className="text-sm font-normal text-red-700" role="alert">{errors.confirmacion.message}</span>}</label>
        <div className="flex justify-center sm:justify-start"><button className={boton} disabled={isSubmitting} type="submit" aria-label="Cambiar contraseña"><KeyRound size={18} aria-hidden="true" /><span>{isSubmitting ? "Guardando..." : "Cambiar contraseña"}</span></button></div>
      </form>
    </section>
  );
}

export function FormularioCorreo() {
  const { register, handleSubmit, resetField, formState: { errors, isSubmitting } } =
    useForm<CambioCorreoFormulario>({
      resolver: zodResolver(esquemaCambioCorreo),
      defaultValues: { correo: "", actual: "" },
    });
  async function enviar(datos: CambioCorreoFormulario) {
    try {
      await solicitarCorreo(datos.correo, datos.actual);
      resetField("actual");
      toast.success("Revisa el nuevo correo y sigue el enlace de confirmación.");
    } catch (error: unknown) {
      toast.error(mensaje(error));
    }
  }
  return (
    <section className="rounded-2xl bg-brand-white p-4 sm:p-8">
      <h2 className="text-center text-xl font-semibold sm:text-left">Cambiar correo</h2>
      <p className="mt-2 text-center text-sm text-brand-navy sm:text-left">Enviaremos un enlace al nuevo correo. El actual seguirá activo hasta que lo confirmes; el enlace vence en una hora.</p>
      <form className="mx-auto mt-6 grid w-full max-w-xl gap-4 sm:mx-0" noValidate onSubmit={handleSubmit(enviar)}>
        <label className="grid gap-2 text-sm font-semibold">Nuevo correo<input className={entrada} type="email" autoComplete="email" aria-invalid={Boolean(errors.correo)} {...register("correo")} />{errors.correo && <span className="text-sm font-normal text-red-700" role="alert">{errors.correo.message}</span>}</label>
        <label className="grid gap-2 text-sm font-semibold">Contraseña actual<input className={entrada} type="password" autoComplete="current-password" aria-invalid={Boolean(errors.actual)} {...register("actual")} />{errors.actual && <span className="text-sm font-normal text-red-700" role="alert">{errors.actual.message}</span>}</label>
        <div className="flex justify-center sm:justify-start"><button className={boton} disabled={isSubmitting} type="submit" aria-label="Enviar confirmación"><Mail size={18} aria-hidden="true" /><span>{isSubmitting ? "Enviando..." : "Enviar confirmación"}</span></button></div>
      </form>
    </section>
  );
}

export function SolicitudDesactivacionExperto() {
  const confirmar = useCriterioActivoSwal();
  const consulta = useQuery({ queryKey: ["experto", "desactivacion"], queryFn: estadoDesactivacion });
  const { control, register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<SolicitudDesactivacionFormulario>({
      resolver: zodResolver(esquemaSolicitudDesactivacion),
      defaultValues: { detalle: "" },
    });
  const motivo = useWatch({ control, name: "motivo" });
  async function enviar(datos: SolicitudDesactivacionFormulario) {
    const aceptado = await confirmar({ titulo: "¿Solicitar la desactivación?", mensaje: "Administración revisará la solicitud. Si la aprueba, perderás el acceso y tus datos se conservarán.", confirmar: "Sí, solicitar", cancelar: "Cancelar" });
    if (!aceptado) return;
    try {
      await solicitarDesactivacion(datos.motivo, datos.motivo === "otro" ? datos.detalle : null);
      await consulta.refetch();
      toast.success("Tu solicitud fue enviada a administración.");
    } catch (error: unknown) {
      toast.error(mensaje(error));
    }
  }
  return (
    <section className="rounded-2xl bg-brand-white p-4 sm:p-8">
      <h2 className="text-center text-xl font-semibold sm:text-left">Solicitar desactivación de cuenta</h2>
      <p className="mt-2 text-center text-sm leading-6 text-brand-navy sm:text-left">Administración revisará tu solicitud. Si se aprueba, se desactivará tu acceso y se conservarán tus datos; no se borrarán de forma definitiva.</p>
      {consulta.isPending ? <IndicadorCarga variante="experto" mensaje="Consultando solicitud..." /> : consulta.isError ? (
        <div role="alert" className="mt-5 text-brand-navy"><p>{mensaje(consulta.error)}</p><button className="mt-3 inline-flex items-center gap-2 underline" aria-label="Reintentar consulta" type="button" onClick={() => void consulta.refetch()}><RefreshCw size={17} aria-hidden="true" /><span className="max-lg:sr-only">Reintentar</span></button></div>
      ) : consulta.data.estado === "pendiente" ? (
        <p role="status" className="mt-5 rounded-lg bg-brand-white p-4 text-brand-navy">Tu solicitud está pendiente de revisión.</p>
      ) : (
        <form className="mx-auto mt-5 grid w-full max-w-xl gap-4 sm:mx-0" noValidate onSubmit={handleSubmit(enviar)}>
          {consulta.data.estado === "rechazada" && <p className="mb-4 text-sm text-brand-navy">Tu solicitud anterior fue rechazada. Puedes enviar otra.</p>}
          <label className="grid gap-2 text-sm font-semibold">
            Motivo de la solicitud
            <select className={entrada} aria-invalid={Boolean(errors.motivo)} {...register("motivo")}>
              <option value="">Selecciona un motivo</option>
              {Object.entries(motivosDesactivacion).map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
            </select>
            {errors.motivo && <span className="text-sm font-normal text-red-700" role="alert">{errors.motivo.message}</span>}
          </label>
          {motivo === "otro" && (
            <label className="grid gap-2 text-sm font-semibold">
              Describe el motivo
              <textarea className={`${entrada} py-3`} aria-invalid={Boolean(errors.detalle)} rows={4} {...register("detalle")} />
              {errors.detalle && <span className="text-sm font-normal text-red-700" role="alert">{errors.detalle.message}</span>}
            </label>
          )}
          <div className="flex justify-center sm:justify-start"><button className={boton} disabled={isSubmitting} type="submit" aria-label="Solicitar desactivación"><Send size={18} aria-hidden="true" /><span>{isSubmitting ? "Enviando..." : "Enviar solicitud"}</span></button></div>
        </form>
      )}
    </section>
  );
}
