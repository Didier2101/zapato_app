import { z } from "zod";
import { esquemaEstimacionEmpresa, esquemaEstimacionExperto } from "@/funcionalidades/comercial/esquemas";

export const esquemaNecesidadAdministracion = z.object({
  id: z.uuid(),
  empresa: z.string(),
  titulo: z.string(),
  descripcion: z.string(),
  requisitos_obligatorios: z.array(z.string()),
  certificaciones_requeridas: z.array(z.string()),
  experiencia_minima: z.number().int().nullable(),
  requiere_tarjeta_profesional: z.boolean(),
  presupuesto_minimo: z.union([z.number(), z.string()]).nullable(),
  presupuesto_maximo: z.union([z.number(), z.string()]).nullable(),
  estado: z.string(),
  modalidad: z.string(),
  ciudad: z.string().nullable(),
  fecha_inicio: z.iso.date().nullable(),
  tipo_duracion: z.string().nullable(),
  cantidad_duracion: z.number().int().nullable(),
  hora_inicio: z.string().nullable(),
  hora_fin: z.string().nullable(),
  creado_en: z.iso.datetime({ offset: true }),
  cantidad_coincidencias: z.number().int().min(0),
  sin_ver: z.boolean(),
});

export const esquemaCoincidenciaAdministracion = z.object({
  codigo_experto: z.uuid(),
  porcentaje: z.union([
    z.number(),
    z.string().regex(/^\d+(?:\.\d+)?$/).transform(Number),
  ]),
  estado: z.string(),
  justificacion: z.array(z.record(z.string(), z.string())),
  titulo_profesional: z.string().nullable(),
  resumen_tecnico: z.string().nullable(),
  sectores: z.array(z.string()),
  especialidades: z.array(z.string()),
  certificaciones: z.array(z.string()),
  anos_experiencia: z.number().int().nullable(),
  nivel_academico: z.string().nullable(),
  programa_academico: z.string().nullable(),
  valor_estimado: z.union([
    z.number(),
    z.string().regex(/^\d+(?:\.\d+)?$/).transform(Number),
  ]).nullable(),
  estimacion_empresa: esquemaEstimacionEmpresa.nullable(),
  estimacion_experto: esquemaEstimacionExperto.nullable(),
});

export type NecesidadAdministracion = z.infer<
  typeof esquemaNecesidadAdministracion
>;
export type CoincidenciaAdministracion = z.infer<
  typeof esquemaCoincidenciaAdministracion
>;
