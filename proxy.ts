import { NextResponse, type NextRequest } from "next/server";
import { esquemaUsuarioSesion } from "@/funcionalidades/autenticacion/esquemas/autenticacion.schema";
import { inicioSegunSesion } from "@/funcionalidades/autenticacion/rutas";

const nombreCookie = "zapatero_sesion";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const rutasAnteriores = {
  empresas: new Set(["necesidades", "coincidencias", "mi-empresa"]),
  expertos: new Set(["dashboard", "perfil", "oportunidades", "cursos", "cuenta", "servicios"]),
};

function redirigir(request: NextRequest, ruta: string) {
  const url = request.nextUrl.clone();
  url.pathname = ruta;
  url.search = "";
  const respuesta = NextResponse.redirect(url);
  respuesta.headers.set("Cache-Control", "private, no-store");
  return respuesta;
}

export async function proxy(request: NextRequest) {
  const segmentos = request.nextUrl.pathname.split("/").filter(Boolean);
  const area = segmentos[0];
  if (
    (area === "expertos" && (!segmentos[1] || segmentos[1] === "registro")) ||
    (area === "empresas" && segmentos[1] === "registro")
  ) {
    return NextResponse.next();
  }

  const cookie = request.cookies.get(nombreCookie)?.value;
  if (!cookie) return redirigir(request, "/acceso");

  const apiBase = (process.env.BACKEND_API_URL ?? "http://127.0.0.1:8001/api/v1").replace(/\/$/, "");
  let respuesta: Response;
  try {
    respuesta = await fetch(`${apiBase}/autenticacion/sesion`, {
      headers: { Cookie: `${nombreCookie}=${cookie}` },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
      redirect: "error",
    });
  } catch (error) {
    console.error("No se pudo verificar la sesión con el backend.", error);
    return new NextResponse("No se pudo verificar la sesión. Inténtalo de nuevo más tarde.", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  if (respuesta.status === 401) return redirigir(request, "/acceso");
  if (!respuesta.ok) {
    console.error("El backend no pudo verificar la sesión:", respuesta.status);
    return new NextResponse("No se pudo verificar la sesión. Inténtalo de nuevo más tarde.", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  let cuerpo: unknown;
  try {
    cuerpo = await respuesta.json();
  } catch {
    console.error("El backend devolvió una respuesta de sesión inválida.");
    return new NextResponse("No se pudo verificar la sesión.", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const sesion = esquemaUsuarioSesion.safeParse(cuerpo);
  if (!sesion.success) {
    console.error("El backend devolvió datos de sesión inválidos.");
    return new NextResponse("No se pudo verificar la sesión.", {
      status: 503,
      headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  const usuario = sesion.data;
  const rolEsperado = area === "admin" ? "administrador" : area === "empresas" ? "empresa" : "experto";
  if (usuario.rol !== rolEsperado) return redirigir(request, inicioSegunSesion(usuario));
  if (area === "admin") {
    const respuestaAdmin = NextResponse.next();
    respuestaAdmin.headers.set("Cache-Control", "private, no-store");
    return respuestaAdmin;
  }

  const primerSegmento = segmentos[1];
  if (primerSegmento && uuid.test(primerSegmento)) {
    if (primerSegmento.toLowerCase() !== usuario.usuario_id.toLowerCase()) {
      return new NextResponse("No tienes permiso para acceder a esta cuenta.", {
        status: 403,
        headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" },
      });
    }
    const destino = request.nextUrl.clone();
    destino.pathname = `/${area}${segmentos.length > 2 ? `/${segmentos.slice(2).join("/")}` : ""}`;
    if (area === "expertos" && segmentos.length === 2) destino.pathname = "/expertos/dashboard";
    const reescritura = NextResponse.rewrite(destino);
    reescritura.headers.set("Cache-Control", "private, no-store");
    return reescritura;
  }

  if (!primerSegmento || rutasAnteriores[area as "empresas" | "expertos"].has(primerSegmento)) {
    const destino = request.nextUrl.clone();
    destino.pathname = `/${area}/${usuario.usuario_id}${segmentos.length > 1 ? `/${segmentos.slice(1).join("/")}` : ""}`;
    const redireccion = NextResponse.redirect(destino);
    redireccion.headers.set("Cache-Control", "private, no-store");
    return redireccion;
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/empresas/:path*", "/expertos/:path*"],
};
