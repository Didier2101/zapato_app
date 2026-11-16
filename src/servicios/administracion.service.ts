import { z, type ZodType } from "zod";
import {
  esquemaDecisionExperto,
  esquemaExpertoPendiente,
  esquemaFilaSeguimientoExperto,
  type DecisionExperto,
  type ExpertoPendiente,
  type FilaSeguimientoExperto,
} from "@/funcionalidades/admin/esquemas/revision-expertos.schema";
import {
  esquemaCredencialExperto,
  type CredencialExperto,
} from "@/funcionalidades/expertos/esquemas/perfil-experto.schema";
import {
  esquemaCursoAdmin,
  esquemaCursoDatos,
  type CursoAdmin,
  type CursoDatos,
} from "@/funcionalidades/admin/esquemas/cursos.schema";
import {
  esquemaCoincidenciaAdministracion,
  esquemaNecesidadAdministracion,
  type CoincidenciaAdministracion,
  type NecesidadAdministracion,
} from "@/funcionalidades/admin/esquemas/necesidades.schema";
import { ErrorApi } from "@/servicios/expertos.service";
import { esquemaConfiguracionComercial, type ConfiguracionComercial } from "@/funcionalidades/comercial/esquemas";
import {
  esquemaComentarioPendiente,
  esquemaDecisionComentario,
  esquemaDecisionDisputa,
  esquemaDisputaCompletadoPendiente,
  type ComentarioPendiente,
  type DisputaCompletadoPendiente,
} from "@/funcionalidades/valoraciones.schema";

const URL_API =
  process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";

export function urlDescargaCredencial(credencialId: string): string {
  return `${URL_API}/administracion/credenciales/${credencialId}/archivo`;
}

type RespuestaError = {
  detail?: string | { msg?: string }[];
};

async function solicitar<T>(
  ruta: string,
  esquema: ZodType<T>,
  opciones?: RequestInit,
): Promise<T> {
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
    const error = (await respuesta.json().catch(() => null)) as
      | RespuestaError
      | null;
    const detalle = Array.isArray(error?.detail)
      ? error.detail.map((item) => item.msg).filter(Boolean).join(" ")
      : error?.detail;
    throw new ErrorApi(
      typeof detalle === "string"
        ? detalle
        : "No se pudo completar la operación administrativa.",
      respuesta.status,
    );
  }

  const cuerpo: unknown = await respuesta.json();
  const resultado = esquema.safeParse(cuerpo);
  if (!resultado.success) {
    throw new ErrorApi("El servidor respondió con un formato inesperado.");
  }
  return resultado.data;
}

export function consultarConfiguracionComercial(): Promise<ConfiguracionComercial> {
  return solicitar("/administracion/configuracion-comercial", esquemaConfiguracionComercial);
}

export function guardarConfiguracionComercial(datos: ConfiguracionComercial): Promise<ConfiguracionComercial> {
  const validacion = esquemaConfiguracionComercial.safeParse(datos);
  if (!validacion.success) throw new ErrorApi(validacion.error.issues[0]?.message ?? "Revisa la configuración comercial.");
  return solicitar("/administracion/configuracion-comercial", esquemaConfiguracionComercial, {
    method: "PUT",
    body: JSON.stringify(validacion.data),
  });
}

export function listarExpertosPendientes(): Promise<ExpertoPendiente[]> {
  return solicitar(
    "/administracion/expertos/pendientes",
    esquemaExpertoPendiente.array(),
  );
}

export function listarSeguimientoExpertos(): Promise<FilaSeguimientoExperto[]> {
  return solicitar(
    "/administracion/expertos/seguimiento",
    esquemaFilaSeguimientoExperto.array(),
  );
}

export function consultarDetalleSeguimientoExperto(
  perfilId: string,
): Promise<ExpertoPendiente> {
  return solicitar(
    `/administracion/expertos/${perfilId}/seguimiento`,
    esquemaExpertoPendiente,
  );
}

export function listarCursosAdmin(): Promise<CursoAdmin[]> {
  return solicitar("/administracion/cursos", esquemaCursoAdmin.array());
}

export function listarNecesidadesAdmin(): Promise<NecesidadAdministracion[]> {
  return solicitar(
    "/administracion/necesidades",
    esquemaNecesidadAdministracion.array(),
  );
}

export function listarCoincidenciasNecesidadAdmin(
  necesidadId: string,
): Promise<CoincidenciaAdministracion[]> {
  return solicitar(
    `/administracion/necesidades/${necesidadId}/coincidencias`,
    esquemaCoincidenciaAdministracion.array(),
  );
}

export function guardarCursoAdmin(
  datos: CursoDatos,
  cursoId?: string,
): Promise<CursoAdmin> {
  const validacion = esquemaCursoDatos.safeParse(datos);
  if (!validacion.success) {
    throw new ErrorApi("Revisa el título, descripción y contenido del curso.");
  }
  return solicitar(
    cursoId ? `/administracion/cursos/${cursoId}` : "/administracion/cursos",
    esquemaCursoAdmin,
    {
      method: cursoId ? "PUT" : "POST",
      body: JSON.stringify(validacion.data),
    },
  );
}

export function publicarCursoAdmin(cursoId: string): Promise<CursoAdmin> {
  return solicitar(
    `/administracion/cursos/${cursoId}/publicar`,
    esquemaCursoAdmin,
    { method: "POST" },
  );
}

export function despublicarCursoAdmin(cursoId: string): Promise<CursoAdmin> {
  return solicitar(
    `/administracion/cursos/${cursoId}/despublicar`,
    esquemaCursoAdmin,
    { method: "POST" },
  );
}

export function aprobarExperto(perfilId: string): Promise<DecisionExperto> {
  return solicitar(
    `/administracion/expertos/${perfilId}/aprobar`,
    esquemaDecisionExperto,
    { method: "POST" },
  );
}

export function rechazarExperto(
  perfilId: string,
  motivo: string,
): Promise<DecisionExperto> {
  return solicitar(
    `/administracion/expertos/${perfilId}/rechazar`,
    esquemaDecisionExperto,
    { method: "POST", body: JSON.stringify({ motivo }) },
  );
}

export function aprobarActualizacionExperto(
  perfilId: string,
  credencialId: string,
): Promise<CredencialExperto> {
  return solicitar(
    `/administracion/expertos/${perfilId}/actualizaciones/${credencialId}/aprobar`,
    esquemaCredencialExperto,
    { method: "POST" },
  );
}

export function rechazarActualizacionExperto(
  perfilId: string,
  credencialId: string,
  motivo: string,
): Promise<CredencialExperto> {
  return solicitar(
    `/administracion/expertos/${perfilId}/actualizaciones/${credencialId}/rechazar`,
    esquemaCredencialExperto,
    { method: "POST", body: JSON.stringify({ motivo }) },
  );
}

export function listarComentariosValoracionesPendientes(): Promise<
  ComentarioPendiente[]
> {
  return solicitar(
    "/administracion/valoraciones/pendientes",
    z.array(esquemaComentarioPendiente),
  );
}

export function listarDisputasCompletadoPendientes(): Promise<
  DisputaCompletadoPendiente[]
> {
  return solicitar(
    "/administracion/valoraciones/disputas",
    z.array(esquemaDisputaCompletadoPendiente),
  );
}

export function decidirComentarioValoracion(
  valoracionId: string,
  aprobado: boolean,
) {
  return solicitar(
    `/administracion/valoraciones/${valoracionId}/comentario`,
    esquemaDecisionComentario,
    { method: "PATCH", body: JSON.stringify({ aprobado }) },
  );
}

export function decidirDisputaCompletado(
  coincidenciaId: string,
  trabajoCompletado: boolean,
) {
  return solicitar(
    `/administracion/valoraciones/disputas/${coincidenciaId}`,
    esquemaDecisionDisputa,
    {
      method: "PATCH",
      body: JSON.stringify({ trabajo_completado: trabajoCompletado }),
    },
  );
}
