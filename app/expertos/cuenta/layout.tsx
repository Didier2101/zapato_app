import type { ReactNode } from "react";
import { NavegacionCuentaExperto } from "@/componentes/expertos/NavegacionCuentaExperto";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-14">
      <header className="text-center sm:text-left">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-amber">Espacio profesional</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-brand-navy sm:text-4xl">Mi cuenta</h1>
        <p className="mt-3 text-brand-navy">Administra tu contraseña, correo y solicitudes de cuenta.</p>
      </header>
      <NavegacionCuentaExperto />
      {children}
    </div>
  );
}
