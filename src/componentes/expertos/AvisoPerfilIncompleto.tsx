"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, RefreshCw } from "lucide-react";
import { consultarRequisitosPerfil, eventoPerfilActualizado } from "@/servicios/perfil-experto.service";
import { ErrorApi } from "@/servicios/expertos.service";

export function AvisoPerfilIncompleto() {
  const ruta = usePathname();
  const consulta = useQuery({
    queryKey: ["experto", "requisitos", ruta],
    queryFn: consultarRequisitosPerfil,
    enabled: ruta !== "/expertos/registro",
    refetchOnWindowFocus: true,
  });
  const { refetch } = consulta;
  useEffect(() => {
    const actualizar = () => { void refetch(); };
    window.addEventListener(eventoPerfilActualizado, actualizar);
    return () => window.removeEventListener(eventoPerfilActualizado, actualizar);
  }, [refetch]);
  if (consulta.isError) {
    return <div role="alert" className="mx-auto mt-4 max-w-6xl rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      <p>{consulta.error instanceof ErrorApi ? consulta.error.message : "No se pudo consultar el estado de tu perfil."}</p>
      <button type="button" onClick={() => void consulta.refetch()} aria-label="Reintentar consultar perfil" className="mt-2 inline-flex items-center gap-2 font-semibold underline"><RefreshCw size={17} aria-hidden="true" /><span className="max-lg:sr-only">Reintentar</span></button>
    </div>;
  }
  if (!consulta.data || !["borrador", "rechazado"].includes(consulta.data.estado)) return null;
  return (
    <aside className="mx-auto mt-4 max-w-6xl rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950" role="status">
      <p className="flex items-center gap-2 font-semibold"><AlertCircle size={18} aria-hidden="true" />{consulta.data.faltantes.length ? "Debes completar tu perfil para enviarlo a revisión." : "Tu perfil está completo; envíalo a revisión."}</p>
      {consulta.data.faltantes.length > 0 && <p className="mt-2">Pendiente: {consulta.data.faltantes.join(", ")}.</p>}
      <Link href="/expertos/perfil" className="mt-2 inline-block font-semibold underline">Ir a mi perfil</Link>
    </aside>
  );
}
