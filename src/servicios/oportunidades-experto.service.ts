import {
  esquemaRecomendacionesExperto,
  type RecomendacionesExperto,
} from "@/funcionalidades/expertos/esquemas/oportunidades.schema";
import { ErrorApi } from "@/servicios/expertos.service";

const URL_API = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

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
