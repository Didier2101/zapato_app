import { z } from "zod";
import { esquemaEstimacionEmpresa } from "@/funcionalidades/comercial/esquemas";

export const esquemaCrearNecesidadEmpresa = z
  .object({
    titulo: z.string().trim().min(3).max(180),
    descripcion: z.string().trim().min(20).max(10000),
    requisitos_obligatorios: z.array(z.string().trim().min(1).max(300)).max(20),
    certificaciones_requeridas: z
      .array(z.string().trim().min(1).max(160))
      .max(20),
    experiencia_minima: z.number().int().min(0).max(70).optional(),
    requiere_tarjeta_profesional: z.boolean(),
    fecha_inicio: z.iso.date(),
    tipo_duracion: z.enum(["horas", "dias"]),
    cantidad_duracion: z.number().int().min(1).max(720),
    hora_inicio: z.string().regex(/^\d{2}:\d{2}$/),
    hora_fin: z.string().regex(/^\d{2}:\d{2}$/).optional(),
    presupuesto_minimo: z.number().min(0).max(9999999999.99).optional(),
    presupuesto_maximo: z.number().min(0).max(9999999999.99).optional(),
  })
  .superRefine((datos, contexto) => {
    if (
      datos.presupuesto_minimo !== undefined &&
      datos.presupuesto_maximo !== undefined &&
      datos.presupuesto_minimo > datos.presupuesto_maximo
    ) {
      contexto.addIssue({
        code: "custom",
        message: "El presupuesto mínimo no puede superar el máximo.",
        path: ["presupuesto_maximo"],
      });
    }
    if (datos.tipo_duracion === "horas" && datos.cantidad_duracion > 24) {
      contexto.addIssue({
        code: "custom",
        message: "La duración por horas no puede superar 24 horas.",
        path: ["cantidad_duracion"],
      });
    }
    if (
      datos.tipo_duracion === "dias" &&
      (!datos.hora_fin || datos.hora_inicio === datos.hora_fin)
    ) {
      contexto.addIssue({
        code: "custom",
        message: "Indica un horario de inicio y fin diferente para cada día.",
        path: ["hora_fin"],
      });
    }
    if (datos.tipo_duracion === "horas" && datos.hora_fin !== undefined) {
      contexto.addIssue({
        code: "custom",
        message: "Para una duración por horas, indica el inicio y la cantidad de horas.",
        path: ["hora_fin"],
      });
    }
  });

export const esquemaNecesidadEmpresa = z.object({
  id: z.uuid(),
  titulo: z.string(),
  estado: z.string(),
  modalidad: z.string(),
  ciudad: z.string().nullable(),
  fecha_inicio: z.iso.date().nullable(),
  tipo_duracion: z.string().nullable(),
  cantidad_duracion: z.number().int().nullable(),
  hora_inicio: z.string().nullable(),
  hora_fin: z.string().nullable(),
  descripcion: z.string().nullable(),
  requisitos_obligatorios: z.array(z.string()),
  certificaciones_requeridas: z.array(z.string()),
  experiencia_minima: z.number().int().nullable(),
  requiere_tarjeta_profesional: z.boolean(),
  presupuesto_minimo: z.union([z.number(), z.string()]).nullable(),
  presupuesto_maximo: z.union([z.number(), z.string()]).nullable(),
  creado_en: z.string(),
  cantidad_coincidencias: z.number().int().min(0),
});

export const esquemaCoincidenciaEmpresa = z.object({
  coincidencia_id: z.uuid(),
  porcentaje: z.union([
    z.number(),
    z.string().regex(/^\d+(?:\.\d+)?$/).transform(Number),
  ]),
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
  estimacion: esquemaEstimacionEmpresa.nullable(),
  seleccionada: z.boolean(),
});

export const esquemaSeleccionCoincidencia = z.object({
  coincidencia_id: z.uuid(),
  estado: z.string(),
});

export type CrearNecesidadEmpresa = z.infer<
  typeof esquemaCrearNecesidadEmpresa
>;
export type NecesidadEmpresa = z.infer<typeof esquemaNecesidadEmpresa>;
export type CoincidenciaEmpresa = z.infer<typeof esquemaCoincidenciaEmpresa>;
