import { z } from "zod";

export const esquemaInicioSesion = z.object({
  correo: z.string().trim().email("Ingresa un correo válido."),
  contrasena: z.string().min(1, "Ingresa tu contraseña.").max(128),
});

export const esquemaUsuarioSesion = z.object({
  usuario_id: z.uuid(),
  correo: z.string().email(),
  rol: z.enum(["experto", "empresa", "administrador"]),
  nombre_completo: z.string().nullable().optional(),
});

export type InicioSesionFormulario = z.infer<typeof esquemaInicioSesion>;
export type UsuarioSesion = z.infer<typeof esquemaUsuarioSesion>;
