"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { consultarSesionAdministrativa } from "@/servicios/autenticacion.service";
import { ErrorApi } from "@/servicios/expertos.service";

type Props = {
  children: ReactNode;
};

export function ProteccionAdministrativa({ children }: Props) {
  const router = useRouter();
  const [autorizado, setAutorizado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    consultarSesionAdministrativa()
      .then(() => {
        if (vigente) setAutorizado(true);
      })
      .catch((fallo: unknown) => {
        if (!vigente) return;
        if (fallo instanceof ErrorApi && (fallo.estadoHttp === 401 || fallo.estadoHttp === 403)) {
          router.replace("/acceso");
          return;
        }
        setError(fallo instanceof ErrorApi ? fallo.message : "No se pudo verificar el acceso administrativo.");
      });

    return () => {
      vigente = false;
    };
  }, [router]);

  if (error) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16">
        <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800" role="alert">{error}</p>
      </main>
    );
  }

  if (!autorizado) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16 text-slate-600" aria-live="polite">
        Validando acceso administrativo...
      </main>
    );
  }

  return children;
}
