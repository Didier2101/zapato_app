import { z } from "zod";

export const esquemaResenaPublica = z.object({
  comentario: z.string(),
  promedio: z.number(),
  volveria_a_contratar: z.boolean(),
  creado_en: z.string(),
});

export const esquemaResumenCalificaciones = z.object({
  promedio: z.number().nullable(),
  cantidad: z.number().int().min(0),
  calidad_trabajo: z.number().nullable(),
  cumplimiento: z.number().nullable(),
  comunicacion: z.number().nullable(),
  profesionalismo: z.number().nullable(),
  porcentaje_recontratacion: z.number().nullable(),
  resenas: z.array(esquemaResenaPublica),
});

export const esquemaCrearValoracion = z.object({
  coincidencia_id: z.uuid(),
  calidad_trabajo: z.number().int().min(1).max(5),
  cumplimiento: z.number().int().min(1).max(5),
  comunicacion: z.number().int().min(1).max(5),
  profesionalismo: z.number().int().min(1).max(5),
  volveria_a_contratar: z.boolean(),
  comentario: z.string().trim().max(1000).nullable().optional(),
});

export const esquemaValoracionCreada = z.object({
  id: z.uuid(),
  comentario_estado: z.string(),
  creado_en: z.string(),
});

export const esquemaTrabajoCompletadoExperto = z.object({
  coincidencia_id: z.uuid(),
  titulo: z.string(),
  completado_en: z.string(),
  calificar_desde: z.string(),
  estado_disputa: z.enum(["pendiente", "aceptada", "rechazada"]).nullable(),
  motivo_disputa: z.string().nullable(),
  puede_reportar: z.boolean(),
});

export const esquemaComentarioPendiente = z.object({
  id: z.uuid(),
  experto: z.string(),
  titulo_necesidad: z.string(),
  empresa: z.string(),
  promedio: z.number(),
  volveria_a_contratar: z.boolean(),
  comentario: z.string(),
  creado_en: z.string(),
});

export const esquemaDecisionComentario = z.object({
  id: z.uuid(),
  comentario_estado: z.string(),
});

export const esquemaDisputaCompletadoPendiente = z.object({
  coincidencia_id: z.uuid(),
  experto: z.string(),
  titulo_necesidad: z.string(),
  empresa: z.string(),
  motivo: z.string(),
  reportado_en: z.string(),
});

export const esquemaDecisionDisputa = z.object({
  coincidencia_id: z.uuid(),
  estado_disputa: z.enum(["aceptada", "rechazada"]),
});

export type ResenaPublica = z.infer<typeof esquemaResenaPublica>;
export type ResumenCalificaciones = z.infer<typeof esquemaResumenCalificaciones>;
export type CrearValoracion = z.infer<typeof esquemaCrearValoracion>;
export type TrabajoCompletadoExperto = z.infer<
  typeof esquemaTrabajoCompletadoExperto
>;
export type ComentarioPendiente = z.infer<typeof esquemaComentarioPendiente>;
export type DecisionComentario = z.infer<typeof esquemaDecisionComentario>;
export type DisputaCompletadoPendiente = z.infer<
  typeof esquemaDisputaCompletadoPendiente
>;
