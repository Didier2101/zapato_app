import { Suspense } from "react";
import { RegistroPublico } from "@/componentes/autenticacion/RegistroPublico";
import { MarcoCuentaPublica } from "@/componentes/paginas/MarcoCuentaPublica";

type Props = {
  searchParams: Promise<{ rol?: string }>;
};

async function ContenidoRegistro({ searchParams }: Props) {
  const { rol } = await searchParams;
  return <RegistroPublico rolInicial={rol === "empresa" ? "empresa" : "experto"} />;
}

export default function Page({ searchParams }: Props) {
  return (
    <MarcoCuentaPublica
      titulo="Conectamos lo que necesitas con quien sabe hacerlo."
      descripcion="Cada gran solución comienza con una conexión. Crea tu cuenta y encuentra el espacio para compartir o descubrir experiencia especializada."
    >
      <Suspense
        fallback={
          <div
            aria-label="Cargando registro"
            className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-brand-white"
          />
        }
      >
        <ContenidoRegistro searchParams={searchParams} />
      </Suspense>
    </MarcoCuentaPublica>
  );
}
