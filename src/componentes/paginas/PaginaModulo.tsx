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
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-700">{etiqueta}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-tight tracking-[-0.045em] text-slate-950 sm:text-6xl">{titulo}</h1>
        <p className="mt-5 max-w-3xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">{descripcion}</p>
        <Link className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700" href={enlace}>
          <span className="max-lg:sr-only">{textoEnlace}</span> <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </div>
      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white" aria-label="Qué puedes hacer">
        {pasos.map((paso, indice) => (
          <article className="grid gap-3 border-b border-slate-100 px-6 py-5 last:border-0 sm:grid-cols-[4rem_1fr] sm:px-8" key={paso}>
            <p className="text-sm font-semibold text-blue-700">0{indice + 1}</p>
            <p className="max-w-3xl leading-7 text-slate-700">{paso}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
