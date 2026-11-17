import { z } from "zod";
import {
  esquemaRecomendacionesExperto,
  type RecomendacionesExperto,
} from "@/funcionalidades/expertos/esquemas/oportunidades.schema";
import { ErrorApi } from "@/servicios/expertos.service";

const URL_API = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
const esquemaRespuestaSolicitud = z.object({
  coincidencia_id: z.string().uuid(),
  estado: z.string(),
});

type RespuestaError = {
  detail?: string;
};

export async function consultarOportunidadesExperto(): Promise<RecomendacionesExperto> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/expertos/oportunidades`, {
      credentials: "include",
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }

  if (!respuesta.ok) {
    const error = (await respuesta.json().catch(() => null)) as
      | RespuestaError
      | null;
    throw new ErrorApi(
      error?.detail ?? "No se pudieron consultar tus oportunidades.",
      respuesta.status,
    );
  }

  const cuerpo: unknown = await respuesta.json();
  const resultado = esquemaRecomendacionesExperto.safeParse(cuerpo);
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function responderSolicitudExperto(
  coincidenciaId: string,
  respuesta: "aceptar" | "rechazar",
): Promise<void> {
  let resultado: Response;
  try {
    resultado = await fetch(
      `${URL_API}/expertos/oportunidades/${encodeURIComponent(coincidenciaId)}/${respuesta}`,
      { method: "POST", credentials: "include" },
    );
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!resultado.ok) {
    const error = (await resultado.json().catch(() => null)) as
      | RespuestaError
      | null;
    throw new ErrorApi(
      error?.detail ?? "No se pudo responder la solicitud.",
      resultado.status,
    );
  }
  if (!esquemaRespuestaSolicitud.safeParse(await resultado.json()).success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
}
