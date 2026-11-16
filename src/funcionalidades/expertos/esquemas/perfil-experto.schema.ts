import { z } from "zod";

export const esquemaCredencialExperto = z.object({
  id: z.uuid(),
  tipo: z.string(),
  nombre_documento: z.string().nullable(),
  estado: z.string(),
  institucion: z.string().nullable(),
  nivel_academico: z.string().nullable(),
  anio_graduacion: z.number().nullable(),
  emitida_el: z.iso.date().nullable(),
  vence_el: z.iso.date().nullable(),
  observacion_revision: z.string().nullable(),
});

export type CredencialExperto = z.infer<typeof esquemaCredencialExperto>;

export const esquemaPerfilExperto = z.object({
  perfil_id: z.uuid(),
  usuario_id: z.uuid(),
  correo: z.string().email(),
  nombres: z.string().nullable(),
  apellidos: z.string().nullable(),
  tipo_documento: z.string().nullable(),
  numero_documento: z.string().nullable(),
  telefono: z.string().nullable(),
  tiene_foto: z.boolean(),
  fecha_nacimiento: z.iso.date().nullable(),
  titulo_profesional: z.string().nullable(),
  ciudad: z.string().nullable(),
  resumen_tecnico: z.string().nullable(),
  sectores: z.array(z.string()),
  especialidades: z.array(z.string()),
  certificaciones: z.array(z.string()),
  anos_experiencia: z.number().nullable(),
  nivel_academico: z.string().nullable(),
  institucion_educativa: z.string().nullable(),
  programa_academico: z.string().nullable(),
  anio_graduacion: z.number().nullable(),
  tarifa_por_hora: z
    .union([z.number(), z.string().regex(/^\d+(?:\.\d+)?$/).transform(Number)])
    .nullable(),
  tarifa_por_dia: z
    .union([z.number(), z.string().regex(/^\d+(?:\.\d+)?$/).transform(Number)])
    .nullable(),
  dias_disponibles: z.array(z.number().int().min(0).max(6)),
  requiere_tarjeta_profesional: z.boolean(),
  estado_verificacion: z.enum(["borrador", "pendiente", "verificado", "rechazado"]),
  cuenta_activa: z.boolean(),
  documentos: z.array(esquemaCredencialExperto),
});

export type PerfilExperto = z.infer<typeof esquemaPerfilExperto>;

export const esquemaDatosPerfilExperto = z.object({
  tipo_documento: z.enum(["CC", "CE", "PASAPORTE", "PEP", "PPT"]).optional(),
  numero_documento: z.string().trim().min(4).max(32).regex(/^[A-Za-z0-9]+$/).optional(),
  telefono: z.string().trim().min(7).max(20).regex(/^[0-9+() -]+$/).refine(
    (valor) => (valor.match(/[0-9]/g)?.length ?? 0) >= 7,
    "El teléfono debe incluir al menos 7 dígitos.",
  ).optional(),
  nombres: z.string().trim().min(2).max(100).optional(),
  apellidos: z.string().trim().min(2).max(100).optional(),
  fecha_nacimiento: z.iso.date().optional(),
  titulo_profesional: z.string().trim().min(1).max(160).optional(),
  ciudad: z.string().trim().min(2).max(120).optional(),
  resumen_tecnico: z.string().trim().min(40).max(4000).optional(),
  sectores: z.array(z.string().trim().min(1)).max(12).optional(),
  especialidades: z.array(z.string().trim().min(1)).max(20).optional(),
  certificaciones: z.array(z.string().trim().min(1)).max(20).optional(),
  anos_experiencia: z.number().int().min(0).max(70).optional(),
  requiere_tarjeta_profesional: z.boolean().optional(),
  nivel_academico: z.string().trim().min(2).max(80).optional(),
  institucion_educativa: z.string().trim().min(2).max(180).optional(),
  programa_academico: z.string().trim().min(2).max(180).optional(),
  anio_graduacion: z.number().int().min(1950).max(2100).optional(),
});

export type DatosPerfilExperto = z.infer<typeof esquemaDatosPerfilExperto>;

export const esquemaDisponibilidadExperto = z
  .object({
    tarifa_por_hora: z.number().positive().max(9999999999.99).nullable(),
    tarifa_por_dia: z.number().positive().max(9999999999.99).nullable(),
    dias_disponibles: z.array(z.number().int().min(0).max(6)).max(7),
  })
  .refine(
    ({ dias_disponibles }) =>
      dias_disponibles.length === new Set(dias_disponibles).size,
    {
      path: ["dias_disponibles"],
      message: "No repitas días disponibles.",
    },
  )
  .refine(
    ({ dias_disponibles, tarifa_por_hora, tarifa_por_dia }) =>
      dias_disponibles.length === 0 ||
      tarifa_por_hora !== null ||
      tarifa_por_dia !== null,
    {
      path: ["tarifa_por_hora"],
      message: "Indica al menos una tarifa para los días disponibles.",
    },
  );

export type DisponibilidadExperto = z.infer<
  typeof esquemaDisponibilidadExperto
>;
