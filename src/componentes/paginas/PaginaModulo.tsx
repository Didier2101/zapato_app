import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Props = {
  etiqueta: string;
  titulo: string;
  descripcion: string;
  pasos: string[];
  enlace: string;
  textoEnlace: string;
};

export function PaginaModulo({
  etiqueta,
  titulo,
  descripcion,
  pasos,
  enlace,
  textoEnlace,
}: Props) {
  return (
    <main className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="rounded-2xl border border-brand-navy bg-brand-white p-6 sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-navy underline decoration-brand-amber underline-offset-4">{etiqueta}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight tracking-[-0.045em] text-brand-navy sm:text-6xl">{titulo}</h1>
        <p className="mt-5 max-w-3xl text-base leading-7 text-brand-navy sm:text-lg sm:leading-8">{descripcion}</p>
        <Link className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white" href={enlace}>
          <span className="max-lg:sr-only">{textoEnlace}</span> <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </div>
      <section className="mt-6 overflow-hidden rounded-2xl border border-brand-navy bg-brand-white" aria-label="Qué puedes hacer">
        {pasos.map((paso, indice) => (
          <article className="grid gap-3 border-b border-brand-navy px-6 py-5 last:border-0 sm:grid-cols-[4rem_1fr] sm:px-8" key={paso}>
            <p className="text-sm font-semibold text-brand-navy">0{indice + 1}</p>
            <p className="max-w-3xl leading-7 text-brand-navy">{paso}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
