import { z } from "zod";

export const esquemaDatosPerfilEmpresa = z.object({
  razon_social: z.string().trim().min(2, "La razón social debe tener al menos 2 caracteres.").max(200, "La razón social no puede superar 200 caracteres."),
  nit: z
    .string()
    .trim()
    .regex(/^\d{9}(-?\d)?$/, "Ingresa 9 dígitos y, si aplica, el dígito de verificación."),
  sector: z.string().trim().min(2, "Selecciona un sector válido.").max(120, "El sector no puede superar 120 caracteres."),
  ciudad: z.string().trim().min(2, "La ciudad debe tener al menos 2 caracteres.").max(120, "La ciudad no puede superar 120 caracteres."),
  direccion: z.string().trim().min(5, "La dirección debe tener al menos 5 caracteres.").max(300, "La dirección no puede superar 300 caracteres."),
  nombre_contacto: z.string().trim().min(2, "El nombre debe tener al menos 2 caracteres.").max(160, "El nombre no puede superar 160 caracteres."),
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
