"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { RefreshCw } from "lucide-react";
import { ConfiguracionDisponibilidadExperto } from "@/componentes/expertos/ConfiguracionDisponibilidadExperto";
import { IndicadorCarga } from "@/componentes/navegacion/IndicadorCarga";
import { consultarMiPerfilExperto } from "@/servicios/perfil-experto.service";
import { ErrorApi } from "@/servicios/expertos.service";

export function PanelServiciosExperto() {
  const cliente = useQueryClient();
  const consulta = useQuery({ queryKey: ["experto", "perfil-servicios"], queryFn: consultarMiPerfilExperto });
  if (consulta.isPending) return <IndicadorCarga variante="experto" mensaje="Cargando tus servicios..." />;
  if (consulta.isError) {
    const estado = consulta.error instanceof ErrorApi ? consulta.error.estadoHttp : undefined;
    return (
      <section role="alert" className="rounded-xl bg-brand-gray-50 p-5 text-brand-navy">
        <p>{consulta.error instanceof ErrorApi ? consulta.error.message : "No se pudieron cargar tus servicios."}</p>
        {estado === 401 || estado === 404 ? (
          <Link className="mt-4 inline-block font-semibold underline" href={estado === 401 ? "/acceso" : "/expertos/registro"}>
            {estado === 401 ? "Iniciar sesión" : "Crear perfil de experto"}
          </Link>
        ) : (
          <button type="button" onClick={() => void consulta.refetch()} className="mt-4 inline-flex min-h-10 items-center gap-2 font-semibold underline">
            <RefreshCw aria-hidden="true" size={17} /><span className="max-lg:sr-only">Intentar de nuevo</span>
          </button>
        )}
      </section>
    );
  }
  return <ConfiguracionDisponibilidadExperto perfil={consulta.data} onActualizar={(perfil) => {
    cliente.setQueryData(["experto", "perfil-servicios"], perfil);
    cliente.removeQueries({ queryKey: ["experto", "agenda"] });
    cliente.removeQueries({ queryKey: ["experto", "oportunidades"] });
  }} />;
}
