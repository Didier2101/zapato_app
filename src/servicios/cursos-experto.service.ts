import type { ZodType } from "zod";
import {
  esquemaCursoExperto,
  esquemaEvaluacionCurso,
  type CursoExperto,
  type EvaluacionCurso,
} from "@/funcionalidades/expertos/esquemas/cursos.schema";
import { ErrorApi } from "@/servicios/expertos.service";

const URL_API = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

type RespuestaError = {
  detail?: string;
};

async function solicitar<T>(
  ruta: string,
  esquema: ZodType<T>,
  opciones?: RequestInit,
): Promise<T> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}${ruta}`, {
      ...opciones,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...opciones?.headers,
      },
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }

  if (!respuesta.ok) {
    const error = (await respuesta.json().catch(() => null)) as
      | RespuestaError
      | null;
    throw new ErrorApi(
      error?.detail ?? "No se pudo completar la operación de cursos.",
      respuesta.status,
    );
  }

  const cuerpo: unknown = await respuesta.json();
  const resultado = esquema.safeParse(cuerpo);
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export function consultarCursosExperto(): Promise<CursoExperto[]> {
  return solicitar("/expertos/cursos", esquemaCursoExperto.array());
}

export function evaluarCursoExperto(
  cursoId: string,
  respuestas: number[],
): Promise<EvaluacionCurso> {
  return solicitar(`/expertos/cursos/${cursoId}/evaluar`, esquemaEvaluacionCurso, {
    method: "POST",
    body: JSON.stringify({ respuestas }),
  });
}
