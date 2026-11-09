import type { ReactNode } from "react";
import { NavegacionCuentaExperto } from "@/componentes/expertos/NavegacionCuentaExperto";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-700">Espacio profesional</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Mi cuenta</h1>
        <p className="mt-3 text-slate-600">Administra tu contraseña, correo y solicitudes de cuenta.</p>
      </header>
      <NavegacionCuentaExperto />
      {children}
    </div>
  );
}
