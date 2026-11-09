import {
  esquemaUsuarioSesion,
  type InicioSesionFormulario,
  type UsuarioSesion,
} from "@/funcionalidades/autenticacion/esquemas/autenticacion.schema";
import {
  esquemaRegistroCuenta,
  type RegistroCuenta,
} from "@/funcionalidades/autenticacion/esquemas/registro.schema";
import { ErrorApi } from "@/servicios/expertos.service";
import { z } from "zod";

const URL_API =
  process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

type DetalleError = {
  detail?: string;
};

async function solicitarSesion(
  ruta: string,
  opciones?: RequestInit,
): Promise<UsuarioSesion> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}${ruta}`, {
      ...opciones,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...opciones?.headers,
      },
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }

  if (!respuesta.ok) {
    const cuerpo = (await respuesta.json().catch(() => null)) as
      | DetalleError
      | null;
    throw new ErrorApi(
      cuerpo?.detail ?? "No se pudo validar la sesión.",
      respuesta.status,
    );
  }

  const cuerpo: unknown = await respuesta.json();
  const resultado = esquemaUsuarioSesion.safeParse(cuerpo);
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export function iniciarSesion(
  datos: InicioSesionFormulario,
): Promise<UsuarioSesion> {
  return solicitarSesion("/autenticacion/iniciar-sesion", {
    method: "POST",
    body: JSON.stringify(datos),
  });
}

export async function registrarCuentaExperto(
  datos: RegistroCuenta,
): Promise<string> {
  const validacion = esquemaRegistroCuenta.safeParse(datos);
  if (!validacion.success) {
    throw new ErrorApi("Revisa el correo, la contraseña y el consentimiento.");
  }
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/expertos/cuenta`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validacion.data),
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  const cuerpo: unknown = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    const detalle = z.object({ detail: z.string() }).safeParse(cuerpo);
    throw new ErrorApi(detalle.success ? detalle.data.detail : "No se pudo crear tu cuenta.", respuesta.status);
  }
  const resultado = z.object({ mensaje: z.string() }).safeParse(cuerpo);
  if (!resultado.success) throw new ErrorApi("El servidor respondió con un formato inesperado.");
  return resultado.data.mensaje;
}

export async function confirmarRegistro(token: string): Promise<void> {
  await enviarConfirmacion("/autenticacion/confirmar-registro", { token });
}

export async function reenviarConfirmacion(correo: string, contrasena: string): Promise<void> {
  await enviarConfirmacion("/autenticacion/reenviar-confirmacion", { correo, contrasena });
}

async function enviarConfirmacion(ruta: string, datos: object): Promise<void> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}${ruta}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    const cuerpo: unknown = await respuesta.json().catch(() => null);
    const detalle = z.object({ detail: z.string() }).safeParse(cuerpo);
    throw new ErrorApi(detalle.success ? detalle.data.detail : "No se pudo completar la operación.", respuesta.status);
  }
}

export function consultarSesionAdministrativa(): Promise<UsuarioSesion> {
  return solicitarSesion("/administracion/sesion");
}

export function consultarSesion(): Promise<UsuarioSesion> {
  return solicitarSesion("/autenticacion/sesion");
}

export async function cerrarSesion(): Promise<void> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/autenticacion/cerrar-sesion`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw new ErrorApi("No se pudo cerrar la sesión.", respuesta.status);
  }
}
