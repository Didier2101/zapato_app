import { Suspense } from "react";
import { DetalleNecesidadEmpresa } from "@/componentes/empresas/DetalleNecesidadEmpresa";

export default function Page({
  params,
}: PageProps<"/empresas/necesidades/[id]">) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl px-5 py-16 text-slate-600 sm:px-8" aria-live="polite">
          Cargando necesidad...
        </main>
      }
    >
      <DetalleNecesidadParams params={params} />
    </Suspense>
  );
}

async function DetalleNecesidadParams({
  params,
}: Pick<PageProps<"/empresas/necesidades/[id]">, "params">) {
  const { id } = await params;
  return <DetalleNecesidadEmpresa necesidadId={id} />;
}
