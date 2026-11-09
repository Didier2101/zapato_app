import { ErrorApi } from "@/servicios/expertos.service";

const URL_API = (process.env.NEXT_PUBLIC_API_URL ?? "/api/v1").replace(/\/$/, "");

export async function marcarNecesidadVista(necesidadId: string): Promise<void> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/notificaciones/administracion/necesidades/${encodeURIComponent(necesidadId)}/lectura`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    throw new ErrorApi("No se pudo conectar para registrar la lectura de la necesidad.");
  }

  if (!respuesta.ok) {
    throw new ErrorApi("No se pudo registrar la lectura de la necesidad.", respuesta.status);
  }
}

export async function marcarAprobacionVista(eventoId: string): Promise<void> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/notificaciones/experto/aprobaciones/${encodeURIComponent(eventoId)}/lectura`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    throw new ErrorApi("No se pudo conectar para marcar la notificación como leída.");
  }
  if (!respuesta.ok) {
    throw new ErrorApi("No se pudo marcar la notificación como leída.", respuesta.status);
  }
}
