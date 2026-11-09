"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FormularioNecesidadEmpresa } from "@/componentes/empresas/FormularioNecesidadEmpresa";
import { consultarSesion } from "@/servicios/autenticacion.service";
import { consultarPerfilEmpresa } from "@/servicios/empresas.service";
import { ErrorApi } from "@/servicios/expertos.service";

export default function Page() {
  const router = useRouter();
  const [lista, setLista] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    async function validarAcceso() {
      try {
        const usuario = await consultarSesion();
        if (usuario.rol !== "empresa") {
          router.replace(
            usuario.rol === "administrador"
              ? "/admin"
              : usuario.rol === "experto"
                ? "/expertos/perfil"
                : "/",
          );
          return;
        }
        const perfil = await consultarPerfilEmpresa();
        if (!perfil.perfil_completo) {
          router.replace("/empresas/mi-empresa");
          return;
        }
        if (vigente) setLista(true);
      } catch (fallo: unknown) {
        if (!vigente) return;
        if (fallo instanceof ErrorApi && fallo.estadoHttp === 401) {
          router.replace("/acceso");
          return;
        }
        setError(
          fallo instanceof ErrorApi
            ? fallo.message
            : "No se pudo validar tu sesión.",
        );
      }
    }

    void validarAcceso();
    return () => {
      vigente = false;
    };
  }, [router]);

  if (error) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16">
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-800" role="alert">
          {error}
        </p>
      </main>
    );
  }
  if (!lista) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16 text-slate-600" aria-live="polite">
        Validando tu sesión...
      </main>
    );
  }
  return <FormularioNecesidadEmpresa />;
}
