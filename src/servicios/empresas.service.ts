import { z } from "zod";
import {
  esquemaBorradorPerfilEmpresa,
  esquemaDatosPerfilEmpresa,
  esquemaPerfilEmpresa,
  type BorradorPerfilEmpresa,
  type DatosPerfilEmpresa,
  type PerfilEmpresa,
} from "@/funcionalidades/empresas/esquemas/perfil-empresa.schema";
import {
  esquemaRegistroCuenta,
  type RegistroCuenta,
} from "@/funcionalidades/autenticacion/esquemas/registro.schema";
import {
  esquemaCoincidenciaEmpresa,
  esquemaCrearNecesidadEmpresa,
  esquemaNecesidadEmpresa,
  esquemaSeleccionCoincidencia,
  type CoincidenciaEmpresa,
  type CrearNecesidadEmpresa,
  type NecesidadEmpresa,
} from "@/funcionalidades/empresas/esquemas/necesidad-empresa.schema";
import {
  esquemaUsuarioSesion,
  type UsuarioSesion,
} from "@/funcionalidades/autenticacion/esquemas/autenticacion.schema";
import {
  esquemaCrearValoracion,
  esquemaValoracionCreada,
  type CrearValoracion,
} from "@/funcionalidades/valoraciones.schema";
import { ErrorApi } from "@/servicios/expertos.service";

const URL_API = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

type ErrorRespuesta = {
  detail?: string | { msg?: string }[];
};

async function errorDeRespuesta(
  respuesta: Response,
  mensaje: string,
): Promise<ErrorApi> {
  const cuerpo = (await respuesta.json().catch(() => null)) as
    | ErrorRespuesta
    | null;
  const detalle = Array.isArray(cuerpo?.detail)
    ? cuerpo.detail.map((elemento) => elemento.msg).filter(Boolean).join(" ")
    : cuerpo?.detail;
  return new ErrorApi(
    typeof detalle === "string" ? detalle : mensaje,
    respuesta.status,
  );
}

export async function registrarCuentaEmpresa(
  datos: RegistroCuenta,
): Promise<UsuarioSesion> {
  const validacion = esquemaRegistroCuenta.safeParse(datos);
  if (!validacion.success) {
    throw new ErrorApi("Revisa el correo, la contraseña y el consentimiento.");
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/empresas/cuenta`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validacion.data),
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(respuesta, "No se pudo crear la cuenta.");
  }

  const resultado = esquemaUsuarioSesion.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function consultarPerfilEmpresa(): Promise<PerfilEmpresa> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/empresas/mi-perfil`, {
      credentials: "include",
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(respuesta, "No se pudo consultar el perfil.");
  }

  const resultado = esquemaPerfilEmpresa.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function guardarPerfilEmpresa(
  datos: DatosPerfilEmpresa,
): Promise<PerfilEmpresa> {
  const validacion = esquemaDatosPerfilEmpresa.safeParse(datos);
  if (!validacion.success) {
    throw new ErrorApi("Revisa los datos obligatorios de tu empresa.");
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/empresas/mi-perfil`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validacion.data),
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(respuesta, "No se pudieron guardar los datos.");
  }

  const resultado = esquemaPerfilEmpresa.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function guardarBorradorPerfilEmpresa(
  datos: BorradorPerfilEmpresa,
): Promise<PerfilEmpresa> {
  const validacion = esquemaBorradorPerfilEmpresa.safeParse(datos);
  if (!validacion.success) {
    throw new ErrorApi("Revisa los datos del borrador de tu empresa.");
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/empresas/mi-perfil/borrador`, {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validacion.data),
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(respuesta, "No se pudo guardar el borrador.");
  }

  const resultado = esquemaPerfilEmpresa.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function consultarNecesidadesEmpresa(): Promise<
  NecesidadEmpresa[]
> {
  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/empresas/necesidades`, {
      credentials: "include",
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(
      respuesta,
      "No se pudieron consultar las necesidades.",
    );
  }

  const resultado = z.array(esquemaNecesidadEmpresa).safeParse(
    await respuesta.json(),
  );
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function consultarNecesidadEmpresa(
  necesidadId: string,
): Promise<NecesidadEmpresa> {
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/empresas/necesidades/${necesidadId}`,
      { credentials: "include" },
    );
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(respuesta, "No se pudo consultar la necesidad.");
  }
  const resultado = esquemaNecesidadEmpresa.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function publicarNecesidadEmpresa(
  datos: CrearNecesidadEmpresa,
): Promise<NecesidadEmpresa> {
  const validacion = esquemaCrearNecesidadEmpresa.safeParse(datos);
  if (!validacion.success) {
    throw new ErrorApi(
      validacion.error.issues[0]?.message ??
        "Revisa los datos de la necesidad.",
    );
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(`${URL_API}/empresas/necesidades`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(validacion.data),
    });
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(respuesta, "No se pudo publicar la necesidad.");
  }

  const resultado = esquemaNecesidadEmpresa.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function buscarExpertosNecesidadEmpresa(
  necesidadId: string,
): Promise<NecesidadEmpresa> {
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/empresas/necesidades/${necesidadId}/buscar-expertos`,
      { method: "POST", credentials: "include" },
    );
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(
      respuesta,
      "No se pudo buscar expertos para esta necesidad.",
    );
  }
  const resultado = esquemaNecesidadEmpresa.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function actualizarNecesidadEmpresa(
  necesidadId: string,
  datos: CrearNecesidadEmpresa,
): Promise<NecesidadEmpresa> {
  const validacion = esquemaCrearNecesidadEmpresa.safeParse(datos);
  if (!validacion.success) {
    throw new ErrorApi(
      validacion.error.issues[0]?.message ?? "Revisa los datos de la necesidad.",
    );
  }
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/empresas/necesidades/${necesidadId}`,
      {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validacion.data),
      },
    );
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(respuesta, "No se pudo actualizar la necesidad.");
  }
  const resultado = esquemaNecesidadEmpresa.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function cambiarEstadoNecesidadEmpresa(
  necesidadId: string,
  activa: boolean,
): Promise<NecesidadEmpresa> {
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/empresas/necesidades/${necesidadId}/estado`,
      {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activa }),
      },
    );
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(respuesta, "No se pudo cambiar el estado.");
  }
  const resultado = esquemaNecesidadEmpresa.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function cancelarSeleccionNecesidadEmpresa(
  necesidadId: string,
): Promise<NecesidadEmpresa> {
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/empresas/necesidades/${necesidadId}/seleccion/cancelar`,
      { method: "POST", credentials: "include" },
    );
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(
      respuesta,
      "No se pudo cancelar la selección.",
    );
  }
  const resultado = esquemaNecesidadEmpresa.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function consultarCoincidenciasEmpresa(
  necesidadId: string,
): Promise<CoincidenciaEmpresa[]> {
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/empresas/necesidades/${necesidadId}/coincidencias`,
      { credentials: "include" },
    );
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(
      respuesta,
      "No se pudieron consultar las opciones de especialistas.",
    );
  }

  const resultado = z.array(esquemaCoincidenciaEmpresa).safeParse(
    await respuesta.json(),
  );
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function seleccionarCoincidenciaEmpresa(
  necesidadId: string,
  coincidenciaId: string,
): Promise<{ coincidencia_id: string; estado: string }> {
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/empresas/necesidades/${necesidadId}/seleccion`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coincidencia_id: coincidenciaId }),
      },
    );
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(respuesta, "No se pudo seleccionar la opción.");
  }

  const resultado = esquemaSeleccionCoincidencia.safeParse(
    await respuesta.json(),
  );
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function completarTrabajoEmpresa(
  necesidadId: string,
): Promise<NecesidadEmpresa> {
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/empresas/necesidades/${necesidadId}/completar`,
      { method: "POST", credentials: "include" },
    );
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(
      respuesta,
      "No se pudo marcar el trabajo como completado.",
    );
  }
  const resultado = esquemaNecesidadEmpresa.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export async function calificarExpertoEmpresa(
  necesidadId: string,
  datos: CrearValoracion,
): Promise<{ id: string; comentario_estado: string; creado_en: string }> {
  const validacion = esquemaCrearValoracion.safeParse(datos);
  if (!validacion.success) {
    throw new ErrorApi(
      validacion.error.issues[0]?.message ?? "Revisa las estrellas de la calificación.",
    );
  }
  let respuesta: Response;
  try {
    respuesta = await fetch(
      `${URL_API}/empresas/necesidades/${necesidadId}/valoraciones`,
      {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validacion.data),
      },
    );
  } catch {
    throw new ErrorApi("No fue posible conectar con el servidor.");
  }
  if (!respuesta.ok) {
    throw await errorDeRespuesta(
      respuesta,
      "No se pudo enviar la calificación.",
    );
  }
  const resultado = esquemaValoracionCreada.safeParse(await respuesta.json());
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}
