import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, LockKeyhole } from "lucide-react";
import type { ReactNode } from "react";

export const imagenesPublicas = {
  industria: "https://images.unsplash.com/photo-1652211955967-99c892925469",
  laboratorio: "https://images.unsplash.com/photo-1618053448492-2b629c2c912c",
  capacitacion: "/imagen_page.jpg",
} as const;

export const contenedorPublico = "mx-auto w-full max-w-[1280px] px-6 sm:px-10 lg:px-12";
export const etiquetaPublica = "text-[11px] font-bold uppercase tracking-[0.12em] text-blue-600";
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
      className="inline-flex min-h-12 min-w-12 items-center justify-center gap-3 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 max-lg:px-4"
      href={href}
    >
      <span className="max-lg:sr-only">{children}</span>
      <ArrowRight aria-hidden="true" size={18} />
    </Link>
  );
}

export function HeroPublico({
  imagen,
  etiqueta,
  titulo,
  descripcion,
  accion,
  hrefAccion,
  secundaria,
  hrefSecundario,
}: {
  imagen: string;
  etiqueta: string;
  titulo: ReactNode;
  descripcion: string;
  accion: string;
  hrefAccion: string;
  secundaria: string;
  hrefSecundario: string;
}) {
  return (
    <section className="relative isolate flex min-h-[580px] items-end overflow-hidden bg-slate-900 text-white sm:items-center">
      <Image
        alt=""
        className="-z-20 object-cover object-[60%_center] sm:object-center"
        fill
        priority
        sizes="100vw"
        src={imagen}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#101d2b]/95 via-[#101d2b]/75 to-[#101d2b]/25 sm:bg-gradient-to-r sm:from-[#101d2b]/95 sm:via-[#101d2b]/75 sm:to-[#101d2b]/10" />
      <div className={`${contenedorPublico} py-16 lg:py-20`}>
        <div className="max-w-[570px]">
          <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.12em]">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            {etiqueta}
          </p>
          <h1 className="mt-6 text-[clamp(2.8rem,5.3vw,4.5rem)] font-bold leading-[1.05] tracking-[-0.045em]">
            {titulo}
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-slate-100 sm:text-lg sm:leading-8">
            {descripcion}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <BotonPublico href={hrefAccion}>{accion}</BotonPublico>
            <Link className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-white transition hover:text-emerald-300" href={hrefSecundario}>
              {secundaria} <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
          <p className="mt-8 flex items-center gap-2 text-xs text-slate-200">
            <LockKeyhole aria-hidden="true" size={14} />
            Experiencia técnica primero, identidad reservada al inicio.
          </p>
        </div>
      </div>
    </section>
  );
}

export function FranjaPublica({ items }: { items: { texto: string; icono: ReactNode }[] }) {
  return (
    <section aria-label="Principios del servicio" className="border-b border-slate-200 bg-[#f7f9fb]">
      <div className={`${contenedorPublico} grid grid-cols-1 gap-4 py-5 text-center text-sm font-medium text-slate-600 sm:grid-cols-3`}>
        {items.map((item) => (
          <p className="flex items-center justify-center gap-3" key={item.texto}>
            <span className="text-blue-600" aria-hidden="true">{item.icono}</span>
            {item.texto}
          </p>
        ))}
      </div>
    </section>
  );
}
