import { z } from "zod";

export const esquemaRegistroCuenta = z.strictObject({
  correo: z
    .string()
    .trim()
    .min(1, "Ingresa tu correo electrónico.")
    .max(254, "El correo no puede superar 254 caracteres.")
    .email("Ingresa un correo válido."),
  contrasena: z
    .string()
    .min(12, "La contraseña debe tener al menos 12 caracteres.")
    .max(128, "La contraseña no puede superar 128 caracteres.")
    .refine((valor) => valor.trim().length > 0, {
      message: "La contraseña no puede contener solo espacios.",
    }),
  acepta_tratamiento_datos: z.boolean().refine((valor) => valor, {
    message: "Debes aceptar el tratamiento de datos para continuar.",
  }),
});

export type RegistroCuenta = z.infer<typeof esquemaRegistroCuenta>;

export const esquemaFormularioRegistro = esquemaRegistroCuenta
  .extend({
    confirmar_contrasena: z.string().min(1, "Confirma tu contraseña."),
  })
  .refine(
    (datos) =>
      !datos.confirmar_contrasena ||
      datos.contrasena === datos.confirmar_contrasena,
    {
      path: ["confirmar_contrasena"],
      message: "Las contraseñas no coinciden.",
    },
  );

export type FormularioRegistro = z.infer<typeof esquemaFormularioRegistro>;
