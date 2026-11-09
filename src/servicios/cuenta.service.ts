import { z } from "zod";
import { ErrorApi } from "@/servicios/expertos.service";
import { esquemaMotivoDesactivacion, type MotivoDesactivacion } from "@/funcionalidades/expertos/esquemas/desactivacion.schema";

const base = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
const estadoSchema = z.object({ estado: z.enum(["pendiente", "aprobada", "rechazada"]).nullable() });
const solicitudesSchema = z.array(z.object({
  id: z.string().uuid(),
  usuario_id: z.string().uuid(),
  correo: z.string(),
  nombres: z.string().nullable(),
  apellidos: z.string().nullable(),
  creado_en: z.string(),
  motivo: esquemaMotivoDesactivacion.nullable(),
  detalle_motivo: z.string().nullable(),
}));

async function solicitar(ruta: string, datos?: object): Promise<Response> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${base}${ruta}`, {
      method: datos === undefined ? "GET" : "POST",
      credentials: "include",
      headers: datos === undefined ? undefined : { "Content-Type": "application/json" },
      body: datos === undefined ? undefined : JSON.stringify(datos),
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    const error: unknown = await respuesta.json().catch(() => null);
    const detalle = z.object({ detail: z.string() }).safeParse(error);
    throw new ErrorApi(detalle.success ? detalle.data.detail : "No se pudo completar la operación.", respuesta.status);
  }
  return respuesta;
}

export async function cambiarContrasena(contrasena_actual: string, contrasena_nueva: string, confirmar_contrasena: string) {
  await solicitar("/cuenta/contrasena", { contrasena_actual, contrasena_nueva, confirmar_contrasena });
}
export async function solicitarCorreo(correo: string, contrasena_actual: string) {
  await solicitar("/cuenta/correo", { correo, contrasena_actual });
}
export async function confirmarCorreo(token: string) {
  await solicitar("/cuenta/correo/confirmar", { token });
}
export async function estadoDesactivacion() {
  const respuesta = await solicitar("/cuenta/desactivacion");
  const resultado = estadoSchema.safeParse(await respuesta.json());
  if (!resultado.success) throw new ErrorApi("El servidor respondió con un formato inesperado.");
  return resultado.data;
}
export async function solicitarDesactivacion(motivo: MotivoDesactivacion, detalle_motivo: string | null) {
  await solicitar("/cuenta/desactivacion", { motivo, detalle_motivo });
}
export async function listarSolicitudesDesactivacion() {
  const respuesta = await solicitar("/administracion/solicitudes-desactivacion");
  const resultado = solicitudesSchema.safeParse(await respuesta.json());
  if (!resultado.success) throw new ErrorApi("El servidor respondió con un formato inesperado.");
  return resultado.data;
}
export async function decidirDesactivacion(id: string, decision: "aprobar" | "rechazar") {
  await solicitar(`/administracion/solicitudes-desactivacion/${encodeURIComponent(id)}`, { decision });
}
