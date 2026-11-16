import { z } from "zod";
import { urlVideoYoutube } from "@/funcionalidades/cursos/youtube";

export const esquemaPreguntaCurso = z.object({
  pregunta: z.string().min(10, "La pregunta debe tener al menos 10 caracteres.").max(500, "La pregunta no puede superar 500 caracteres."),
  opciones: z.array(z.string().min(1, "Cada opción debe incluir texto.").max(500, "Cada opción no puede superar 500 caracteres.")).min(2, "Agrega al menos dos opciones.").max(5, "No puedes agregar más de cinco opciones."),
  respuesta_correcta: z.number().int().min(0).max(4),
});

export const esquemaLeccionCurso = z.object({
  titulo: z.string().min(2, "El título debe tener al menos 2 caracteres.").max(160, "El título no puede superar 160 caracteres."),
  contenido: z.string().min(10, "El contenido debe tener al menos 10 caracteres.").max(10000, "El contenido no puede superar 10000 caracteres."),
  video_url: z.string().max(500).nullable().optional().refine(
    (valor) => !valor || urlVideoYoutube(valor) !== null,
    "Ingresa un enlace válido de YouTube.",
  ),
});

export const esquemaCursoDatos = z.object({
  titulo: z.string().min(3, "El título debe tener al menos 3 caracteres.").max(160, "El título no puede superar 160 caracteres."),
  descripcion: z.string().min(10, "La descripción debe tener al menos 10 caracteres.").max(2000, "La descripción no puede superar 2000 caracteres."),
  lecciones: z.array(esquemaLeccionCurso).max(30, "No puedes agregar más de 30 lecciones."),
  preguntas: z.array(esquemaPreguntaCurso).max(50, "No puedes agregar más de 50 preguntas."),
});

export const esquemaPublicarCurso = esquemaCursoDatos.extend({
  lecciones: z.array(esquemaLeccionCurso).min(1, "Agrega al menos una lección."),
  preguntas: z.array(esquemaPreguntaCurso).min(3, "Agrega al menos tres preguntas."),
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
