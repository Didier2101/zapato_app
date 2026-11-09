import type { UsuarioSesion } from "@/funcionalidades/autenticacion/esquemas/autenticacion.schema";

export function inicioSegunSesion(usuario: UsuarioSesion): string {
  if (usuario.rol === "administrador") return "/admin";
  if (usuario.rol === "empresa") return `/empresas/${usuario.usuario_id}`;
  return `/expertos/${usuario.usuario_id}`;
}
