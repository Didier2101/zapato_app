import {
  esquemaCredencialExperto,
  esquemaPerfilExperto,
  esquemaDatosPerfilExperto,
  esquemaDisponibilidadExperto,
  type DatosPerfilExperto,
  type DisponibilidadExperto,
  type PerfilExperto,
} from "@/funcionalidades/expertos/esquemas/perfil-experto.schema";
import { ErrorApi } from "@/servicios/expertos.service";
import { z } from "zod";
import {
  esquemaResumenCalificaciones,
  esquemaTrabajoCompletadoExperto,
  type ResumenCalificaciones,
  type TrabajoCompletadoExperto,
} from "@/funcionalidades/valoraciones.schema";

const URL_API =
  process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

export const eventoPerfilActualizado = "criterio-activo:perfil-actualizado";

export async function consultarRequisitosPerfil() {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/expertos/mi-perfil/requisitos`, { credentials: "include" });
  } catch {
    throw new ErrorApi("No fue posible consultar el estado de tu perfil.");
  }
  if (!respuesta.ok) throw await detalleError(respuesta, "No se pudo consultar el estado de tu perfil.");
  const resultado = z.object({
    estado: z.enum(["borrador", "rechazado", "pendiente", "verificado"]),
    faltantes: z.array(z.string()),
  }).safeParse(await respuesta.json());
  if (!resultado.success) throw new ErrorApi("El servidor respondió con un formato inesperado.");
  return resultado.data;
}

export function urlDescargaDocumentoExperto(documentoId: string): string {
  return `${URL_API}/expertos/mi-perfil/documentos/${documentoId}/archivo`;
}

export function urlFotoExperto(): string {
  return `${URL_API}/expertos/mi-perfil/foto`;
}

export async function subirFotoExperto(archivo: File): Promise<PerfilExperto> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(archivo.type) || archivo.size === 0 || archivo.size > 5 * 1024 * 1024) {
    throw new ErrorApi("Selecciona una imagen JPEG, PNG o WebP de máximo 5 MB.");
  }
  const formulario = new FormData();
  formulario.set("archivo", archivo);
  let respuesta: Response;
  try {
    respuesta = await fetch(urlFotoExperto(), {
      method: "POST",
      credentials: "include",
      body: formulario,
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) throw await detalleError(respuesta, "No se pudo subir la foto.");
  const resultado = esquemaPerfilExperto.safeParse(await respuesta.json());
  if (!resultado.success) throw new ErrorApi("El servidor respondió con un formato inesperado.");
  window.dispatchEvent(new Event(eventoPerfilActualizado));
  return resultado.data;
}

type RespuestaError = {
  detail?: string;
};

export async function consultarMiPerfilExperto(): Promise<PerfilExperto> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/expertos/mi-perfil`, {
      credentials: "include",
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }

  if (!respuesta.ok) {
    const error = (await respuesta.json().catch(() => null)) as
      | RespuestaError
      | null;
    throw new ErrorApi(
      error?.detail ?? "No se pudo cargar tu perfil.",
      respuesta.status,
    );
  }

  const cuerpo: unknown = await respuesta.json();
  const resultado = esquemaPerfilExperto.safeParse(cuerpo);
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

async function detalleError(respuesta: Response, mensaje: string): Promise<ErrorApi> {
  const cuerpo = (await respuesta.json().catch(() => null)) as
    | { detail?: string | { msg?: string }[] }
    | null;
  const detalle = Array.isArray(cuerpo?.detail)
    ? cuerpo.detail.map((item) => item.msg).filter(Boolean).join(" ")
    : cuerpo?.detail;
  return new ErrorApi(
    typeof detalle === "string" ? detalle : mensaje,
    respuesta.status,
  );
}

export async function guardarDatosMiPerfil(
  datos: DatosPerfilExperto,
): Promise<PerfilExperto> {
  const validacion = esquemaDatosPerfilExperto.safeParse(datos);
  if (!validacion.success) {
    throw new ErrorApi("Revisa los datos obligatorios del perfil.");
  }
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/expertos/mi-perfil/datos`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validacion.data),
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await detalleError(respuesta, "No se pudieron guardar los datos.");
  }
  const cuerpo: unknown = await respuesta.json();
  const resultado = esquemaPerfilExperto.safeParse(cuerpo);
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  window.dispatchEvent(new Event(eventoPerfilActualizado));
  return resultado.data;
}

export async function actualizarTelefonoExperto(
  telefono: string,
): Promise<PerfilExperto> {
  const validacion = z.string().trim().min(7).max(20).regex(/^[0-9+() -]+$/)
    .refine((valor) => (valor.match(/[0-9]/g)?.length ?? 0) >= 7)
    .safeParse(telefono);
  if (!validacion.success) {
    throw new ErrorApi("El teléfono debe incluir al menos 7 dígitos.");
  }
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/expertos/mi-perfil/contacto`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ telefono: validacion.data }),
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await detalleError(respuesta, "No se pudo actualizar el teléfono.");
  }
  const resultado = esquemaPerfilExperto.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  window.dispatchEvent(new Event(eventoPerfilActualizado));
  return resultado.data;
}

export type TipoActualizacionPerfil =
  | "certificacion_adicional"
  | "estudio_adicional";

export type DatosActualizacionPerfil = {
  nombre: string;
  institucion: string;
  archivo: File;
  nivelAcademico?: string;
  anioGraduacion?: number;
  emitidaEl?: string;
  venceEl?: string;
};

export async function subirActualizacionPerfil(
  tipo: TipoActualizacionPerfil,
  datos: DatosActualizacionPerfil,
): Promise<void> {
  if (
    datos.archivo.type !== "application/pdf" ||
    !datos.archivo.name.toLowerCase().endsWith(".pdf") ||
    datos.archivo.size === 0 ||
    datos.archivo.size > 10 * 1024 * 1024
  ) {
    throw new ErrorApi("Selecciona un PDF de máximo 10 MB.");
  }
  const formulario = new FormData();
  formulario.set("tipo", tipo);
  formulario.set("archivo", datos.archivo);
  formulario.set("nombre_documento", datos.nombre.trim());
  formulario.set("institucion", datos.institucion.trim());
  if (datos.nivelAcademico) formulario.set("nivel_academico", datos.nivelAcademico.trim());
  if (datos.anioGraduacion !== undefined) formulario.set("anio_graduacion", String(datos.anioGraduacion));
  if (datos.emitidaEl) formulario.set("emitida_el", datos.emitidaEl);
  if (datos.venceEl) formulario.set("vence_el", datos.venceEl);

  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/expertos/mi-perfil/actualizaciones`, {
      method: "POST",
      credentials: "include",
      body: formulario,
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await detalleError(respuesta, "No se pudo enviar la actualización.");
  }
  const resultado = esquemaCredencialExperto.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  window.dispatchEvent(new Event(eventoPerfilActualizado));
}

export async function actualizarDisponibilidadExperto(
  disponibilidad: DisponibilidadExperto,
): Promise<PerfilExperto> {
  const validacion = esquemaDisponibilidadExperto.safeParse(disponibilidad);
  if (!validacion.success) {
    throw new ErrorApi("Revisa tus tarifas y días disponibles.");
  }
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/expertos/mi-perfil/disponibilidad`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validacion.data),
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await detalleError(respuesta, "No se pudo guardar tu disponibilidad.");
  }
  const cuerpo: unknown = await respuesta.json();
  const resultado = esquemaPerfilExperto.safeParse(cuerpo);
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function subirDocumentoExperto(
  tipo: string,
  archivo: File,
  nombreDocumento?: string,
): Promise<void> {
  if (
    archivo.type !== "application/pdf" ||
    !archivo.name.toLowerCase().endsWith(".pdf")
  ) {
    throw new ErrorApi("Solo se permiten archivos PDF.");
  }
  if (archivo.size > 10 * 1024 * 1024) {
    throw new ErrorApi("El PDF no puede superar 10 MB.");
  }
  const formulario = new FormData();
  formulario.set("tipo", tipo);
  formulario.set("archivo", archivo);
  if (nombreDocumento) formulario.set("nombre_documento", nombreDocumento);

  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/expertos/mi-perfil/documentos`, {
      method: "POST",
      credentials: "include",
      body: formulario,
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await detalleError(respuesta, "No se pudo subir el documento.");
  }
  window.dispatchEvent(new Event(eventoPerfilActualizado));
}

export async function enviarPerfilExpertoARevision(): Promise<PerfilExperto> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/expertos/mi-perfil/enviar-revision`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await detalleError(respuesta, "No se pudo enviar el perfil.");
  }
  const cuerpo: unknown = await respuesta.json();
  const resultado = esquemaPerfilExperto.safeParse(cuerpo);
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  window.dispatchEvent(new Event(eventoPerfilActualizado));
  return resultado.data;
}

export async function consultarMisValoraciones(): Promise<ResumenCalificaciones> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/expertos/mi-perfil/valoraciones`, {
      credentials: "include",
    });
  } catch {
    throw new ErrorApi("No fue posible consultar tus calificaciones.");
  }
  if (!respuesta.ok) {
    throw await detalleError(respuesta, "No se pudieron consultar tus calificaciones.");
  }
  const resultado = esquemaResumenCalificaciones.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function consultarTrabajosCompletadosExperto(): Promise<
  TrabajoCompletadoExperto[]
> {
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/expertos/mi-perfil/trabajos-completados`,
      { credentials: "include" },
    );
  } catch {
    throw new ErrorApi("No fue posible consultar tus trabajos completados.");
  }
  if (!respuesta.ok) {
    throw await detalleError(
      respuesta,
      "No se pudieron consultar tus trabajos completados.",
    );
  }
  const resultado = z.array(esquemaTrabajoCompletadoExperto).safeParse(
    await respuesta.json(),
  );
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function reportarTrabajoNoCompletado(
  coincidenciaId: string,
  motivo: string,
): Promise<TrabajoCompletadoExperto> {
  const validacion = z.string().trim().min(10).max(1000).safeParse(motivo);
  if (!validacion.success) {
    throw new ErrorApi("Describe el motivo con al menos 10 caracteres.");
  }
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/expertos/mi-perfil/trabajos-completados/${coincidenciaId}/disputar`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ motivo: validacion.data }),
      },
    );
  } catch {
    throw new ErrorApi("No fue posible enviar el reporte.");
  }
  if (!respuesta.ok) {
    throw await detalleError(respuesta, "No se pudo reportar el trabajo.");
  }
  const resultado = esquemaTrabajoCompletadoExperto.safeParse(
    await respuesta.json(),
  );
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}
