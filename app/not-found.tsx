import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { LogoMarca } from "@/componentes/navegacion/LogoMarca";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-brand-white px-6 py-12 text-brand-navy">
      <div className="w-full max-w-xl text-center">
        <LogoMarca className="mx-auto text-4xl font-bold tracking-tight sm:text-5xl" />
        <div className="mx-auto mt-8 grid h-16 w-16 place-items-center rounded-2xl border border-brand-amber text-brand-amber">
          <SearchX aria-hidden="true" size={30} />
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-brand-navy">Error 404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-brand-navy sm:text-4xl">
          No encontramos esta página
        </h1>
        <p className="mt-4 leading-7 text-brand-navy">
          La dirección puede haber cambiado o la página ya no está disponible.
        </p>
        <Link className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 font-semibold text-brand-white transition hover:bg-brand-amber hover:text-brand-navy" href="/">
          <ArrowLeft aria-hidden="true" size={18} />
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
