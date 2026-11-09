import { z } from "zod";
import { esquemaEstimacionExperto } from "@/funcionalidades/comercial/esquemas";

const esquemaOportunidad = z.object({
  necesidad_id: z.string().uuid(),
  titulo: z.string(),
  descripcion: z.string(),
  ciudad: z.string().nullable(),
  fecha_inicio: z.string().nullable(),
  tipo_duracion: z.string().nullable(),
  cantidad_duracion: z.number().nullable(),
  hora_inicio: z.string().nullable(),
  hora_fin: z.string().nullable(),
  requisitos_obligatorios: z.array(z.string()),
  certificaciones_requeridas: z.array(z.string()),
  experiencia_minima: z.number().nullable(),
  porcentaje: z.coerce.number().min(0).max(100),
  justificacion: z.array(
    z.object({
      tipo: z.string(),
      detalle: z.string(),
    }),
  ),
  seleccionada: z.boolean(),
  estimacion: esquemaEstimacionExperto.nullable(),
});

export const esquemaRecomendacionesExperto = z.object({
  habilitado: z.boolean(),
  mensaje: z.string(),
  oportunidades: z.array(esquemaOportunidad),
});

export type RecomendacionesExperto = z.infer<
  typeof esquemaRecomendacionesExperto
>;
export type OportunidadExperto = RecomendacionesExperto["oportunidades"][number];
