import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

export const contenedorPublico = "mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-12";
export const etiquetaPublica = "text-[11px] font-bold uppercase tracking-[0.12em] text-brand-navy underline decoration-brand-amber underline-offset-4";
export const tituloPublico = "mt-4 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl";

export function BotonPublico({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      className="inline-flex min-h-12 min-w-12 items-center justify-center gap-3 rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber max-lg:px-4"
      href={href}
    >
      <span>{children}</span>
      <ArrowRight aria-hidden="true" size={18} />
    </Link>
  );
}

export function HeroPublico({
  etiqueta,
  titulo,
  descripcion,
  accion,
  hrefAccion,
  secundaria,
  hrefSecundario,
}: {
  etiqueta?: string;
  titulo: ReactNode;
  descripcion: string;
  accion: string;
  hrefAccion: string;
  secundaria: string;
  hrefSecundario: string;
}) {
  return (
    <section className="bg-brand-white text-brand-navy">
      <div className={`${contenedorPublico} py-20 sm:py-28 lg:py-10`}>
        <div className="mx-auto max-w-4xl text-center">
          {etiqueta && (
            <p className="flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-[0.16em] text-brand-navy">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand-amber" />
              {etiqueta}
            </p>
          )}
          <h1 className="mt-7 text-[clamp(2.8rem,6vw,5.5rem)] font-bold leading-[1.02] tracking-[-0.05em]">
            {titulo}
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-7 sm:text-lg sm:leading-8">
            {descripcion}
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-5">
            <BotonPublico href={hrefAccion}>{accion}</BotonPublico>
            <Link className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-brand-navy underline decoration-brand-amber underline-offset-4" href={hrefSecundario}>
              {secundaria} <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FranjaPublica({ items }: { items: { texto: string; icono: ReactNode }[] }) {
  return (
    <section aria-label="Principios del servicio" className="bg-brand-white">
      <div className={`${contenedorPublico} grid grid-cols-1 gap-4 py-5 text-center text-sm font-medium text-brand-navy sm:grid-cols-3`}>
        {items.map((item) => (
          <p className="flex items-center justify-center gap-3" key={item.texto}>
            <span className="text-brand-amber" aria-hidden="true">{item.icono}</span>
            {item.texto}
          </p>
        ))}
      </div>
    </section>
  );
}
