import { z } from "zod";
import { urlVideoYoutube } from "@/funcionalidades/cursos/youtube";

export const esquemaPreguntaCurso = z.object({
  pregunta: z.string().min(10).max(500),
  opciones: z.array(z.string().min(1).max(500)).min(2).max(5),
  respuesta_correcta: z.number().int().min(0).max(4),
});

export const esquemaLeccionCurso = z.object({
  titulo: z.string().min(2).max(160),
  contenido: z.string().min(10).max(10000),
  video_url: z.string().max(500).nullable().optional().refine(
    (valor) => !valor || urlVideoYoutube(valor) !== null,
    "Ingresa un enlace válido de YouTube.",
  ),
});

export const esquemaCursoDatos = z.object({
  titulo: z.string().min(3).max(160),
  descripcion: z.string().min(10).max(2000),
  lecciones: z.array(esquemaLeccionCurso).max(30),
  preguntas: z.array(esquemaPreguntaCurso).max(50),
});

export const esquemaCursoAdmin = esquemaCursoDatos.extend({
  id: z.uuid(),
  estado: z.enum(["borrador", "publicado"]),
  creado_en: z.iso.datetime({ offset: true }),
});

export const esquemaPreguntaCursoExperto = z.object({
  pregunta: z.string(),
  opciones: z.array(z.string()),
});

export const esquemaCursoExperto = z.object({
  id: z.uuid(),
  titulo: z.string(),
  descripcion: z.string(),
  lecciones: z.array(esquemaLeccionCurso),
  preguntas: z.array(esquemaPreguntaCursoExperto),
  intentos: z.number().int(),
  puntaje: z.number().int().nullable(),
  completado: z.boolean(),
  umbral_aprobacion: z.number().int(),
});

export const esquemaEvaluacionCurso = z.object({
  curso_id: z.uuid(),
  puntaje: z.number().int(),
  umbral_aprobacion: z.number().int(),
  aprobada: z.boolean(),
  intentos: z.number().int(),
  cursos_completados: z.number().int(),
  cursos_totales: z.number().int(),
});

export type CursoAdmin = z.infer<typeof esquemaCursoAdmin>;
export type CursoDatos = z.infer<typeof esquemaCursoDatos>;
export type CursoExperto = z.infer<typeof esquemaCursoExperto>;
export type EvaluacionCurso = z.infer<typeof esquemaEvaluacionCurso>;
