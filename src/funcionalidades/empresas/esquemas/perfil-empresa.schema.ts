import { z } from "zod";

export const esquemaDatosPerfilEmpresa = z.object({
  razon_social: z.string().trim().min(2).max(200),
  nit: z
    .string()
    .trim()
    .regex(/^\d{9}(-?\d)?$/, "Ingresa 9 dígitos y, si aplica, el dígito de verificación."),
  sector: z.string().trim().min(2).max(120),
  ciudad: z.string().trim().min(2).max(120),
  direccion: z.string().trim().min(5).max(300),
  nombre_contacto: z.string().trim().min(2).max(160),
  telefono_contacto: z
    .string()
    .trim()
    .regex(/^[0-9+() -]{7,20}$/, "Ingresa un teléfono válido.")
    .refine(
      (telefono) => (telefono.match(/\d/g)?.length ?? 0) >= 7,
      "El teléfono debe incluir al menos 7 dígitos.",
    ),
});

export const esquemaBorradorPerfilEmpresa = z.object({
  razon_social: z.string().trim().max(200).optional(),
  nit: z.string().trim().max(11).optional(),
  sector: z.string().trim().max(120).optional(),
  ciudad: z.string().trim().max(120).optional(),
  direccion: z.string().trim().max(300).optional(),
  nombre_contacto: z.string().trim().max(160).optional(),
  telefono_contacto: z.string().trim().max(20).optional(),
});

export const esquemaPerfilEmpresa = z.object({
  perfil_id: z.uuid().nullable(),
  perfil_completo: z.boolean(),
  razon_social: z.string().nullable(),
  nit: z.string().nullable(),
  sector: z.string().nullable(),
  ciudad: z.string().nullable(),
  direccion: z.string().nullable(),
  nombre_contacto: z.string().nullable(),
  telefono_contacto: z.string().nullable(),
});

export type DatosPerfilEmpresa = z.infer<typeof esquemaDatosPerfilEmpresa>;
export type BorradorPerfilEmpresa = z.infer<typeof esquemaBorradorPerfilEmpresa>;
export type PerfilEmpresa = z.infer<typeof esquemaPerfilEmpresa>;
