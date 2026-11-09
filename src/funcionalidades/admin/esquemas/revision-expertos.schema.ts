import { z } from "zod";

const esquemaPasoProgreso = z.object({
  clave: z.string(),
  titulo: z.string(),
  estado: z.enum([
    "completado",
    "pendiente",
    "pendiente_envio",
    "en_revision",
    "rechazado",
    "bloqueado",
    "en_curso",
  ]),
  detalle: z.string().nullable().optional(),
});

const esquemaCursoSeguimiento = z.object({
  curso_id: z.uuid(),
  titulo: z.string(),
  estado: z.enum(["bloqueado", "pendiente", "en_curso", "completado"]),
  intentos: z.number().int().min(0),
  puntaje: z.number().int().nullable(),
  completado_en: z.iso.datetime({ offset: true }).nullable(),
});

export const esquemaFilaSeguimientoExperto = z.object({
  perfil_id: z.uuid(),
  correo: z.string().email(),
  nombres: z.string().nullable(),
  apellidos: z.string().nullable(),
  titulo_profesional: z.string().nullable(),
  creado_en: z.iso.datetime({ offset: true }),
  estado: z.enum([
    "en_proceso",
    "en_revision",
    "admitido",
    "en_cursos",
    "activo",
    "requiere_correcciones",
  ]),
});

export const esquemaExpertoPendiente = z.object({
  perfil_id: z.uuid(),
  usuario_id: z.uuid(),
  correo: z.string().email(),
  nombres: z.string().nullable(),
  apellidos: z.string().nullable(),
  tipo_documento: z.string().nullable(),
  numero_documento: z.string().nullable(),
  telefono: z.string().nullable(),
  tiene_foto: z.boolean(),
  titulo_profesional: z.string().nullable(),
  resumen_tecnico: z.string().nullable(),
  sectores: z.array(z.string()),
  especialidades: z.array(z.string()),
  certificaciones: z.array(z.string()),
  anos_experiencia: z.number().nullable(),
  nivel_academico: z.string().nullable(),
  institucion_educativa: z.string().nullable(),
  programa_academico: z.string().nullable(),
  anio_graduacion: z.number().nullable(),
  estado_verificacion: z.string(),
  creado_en: z.iso.datetime({ offset: true }),
  progreso: z.object({
    porcentaje: z.number().int().min(0).max(100),
    pasos: z.array(esquemaPasoProgreso),
  }),
  cursos: z.array(esquemaCursoSeguimiento),
  documentos: z.array(
    z.object({
      id: z.uuid(),
      tipo: z.string(),
      nombre_documento: z.string().nullable(),
      estado: z.string(),
    }),
  ),
});

export const esquemaDecisionExperto = z.object({
  perfil_id: z.uuid(),
  estado_verificacion: z.enum(["verificado", "rechazado"]),
  cuenta_activa: z.boolean(),
});

export type ExpertoPendiente = z.infer<typeof esquemaExpertoPendiente>;
export type FilaSeguimientoExperto = z.infer<typeof esquemaFilaSeguimientoExperto>;
export type DecisionExperto = z.infer<typeof esquemaDecisionExperto>;
