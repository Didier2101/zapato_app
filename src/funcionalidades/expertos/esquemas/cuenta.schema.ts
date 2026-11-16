import { z } from "zod";
import { esquemaMotivoDesactivacion } from "@/funcionalidades/expertos/esquemas/desactivacion.schema";

export const esquemaCambiarContrasena = z
  .object({
    actual: z.string().min(1, "Ingresa tu contraseña actual.").max(128),
    nueva: z
      .string()
      .min(12, "La nueva contraseña debe tener al menos 12 caracteres.")
      .max(128)
      .refine((valor) => valor.trim().length > 0, "La contraseña no puede contener solo espacios."),
    confirmacion: z.string().min(1, "Confirma tu nueva contraseña."),
  })
  .refine((datos) => datos.nueva === datos.confirmacion, {
    path: ["confirmacion"],
    message: "Las contraseñas no coinciden.",
  });

export const esquemaCambioCorreo = z.object({
  correo: z
    .string()
    .trim()
    .min(1, "Ingresa el nuevo correo.")
    .max(254, "El correo no puede superar 254 caracteres.")
    .email("Ingresa un correo válido."),
  actual: z.string().min(1, "Ingresa tu contraseña actual.").max(128),
});

export const esquemaSolicitudDesactivacion = z
  .object({
    motivo: esquemaMotivoDesactivacion,
    detalle: z.string().trim().max(1000, "El detalle no puede superar 1000 caracteres."),
  })
  .superRefine(({ motivo, detalle }, contexto) => {
    if (motivo === "otro" && !detalle) {
      contexto.addIssue({
        code: "custom",
        message: "Describe el motivo de tu solicitud.",
        path: ["detalle"],
      });
    }
  });

export type CambiarContrasenaFormulario = z.infer<typeof esquemaCambiarContrasena>;
export type CambioCorreoFormulario = z.infer<typeof esquemaCambioCorreo>;
export type SolicitudDesactivacionFormulario = z.infer<
  typeof esquemaSolicitudDesactivacion
>;
