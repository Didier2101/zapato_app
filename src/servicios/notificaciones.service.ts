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

export async function marcarSolicitudExpertoVista(
  eventoId: string,
): Promise<void> {
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/notificaciones/experto/solicitudes/${encodeURIComponent(eventoId)}/lectura`,
      { method: "POST", credentials: "include" },
    );
  } catch {
    throw new ErrorApi("No se pudo conectar para marcar la solicitud como leída.");
  }
  if (!respuesta.ok) {
    throw new ErrorApi("No se pudo marcar la solicitud como leída.", respuesta.status);
  }
}

export async function marcarRespuestaEmpresaVista(
  eventoId: string,
): Promise<void> {
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/notificaciones/empresa/respuestas-solicitud/${encodeURIComponent(eventoId)}/lectura`,
      { method: "POST", credentials: "include" },
    );
  } catch {
    throw new ErrorApi("No se pudo conectar para marcar el aviso como leído.");
  }
  if (!respuesta.ok) {
    throw new ErrorApi("No se pudo marcar el aviso como leído.", respuesta.status);
  }
}
