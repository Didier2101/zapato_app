import type { ReactNode } from "react";
import { NavegacionServiciosExperto } from "@/componentes/expertos/NavegacionServiciosExperto";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-14">
      <p className="text-center text-xs font-bold uppercase tracking-[0.14em] text-brand-amber sm:text-left">Mi espacio profesional</p>
      <h1 className="mt-2 text-center text-3xl font-semibold tracking-tight text-brand-navy sm:text-left sm:text-4xl">Servicios y agenda</h1>
      <p className="mt-3 text-center text-brand-navy sm:text-left">Organiza tu disponibilidad y consulta los intereses que recibes.</p>
      <NavegacionServiciosExperto />
      {children}
    </main>
  );
}
