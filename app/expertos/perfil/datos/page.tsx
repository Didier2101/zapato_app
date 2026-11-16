import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PerfilConfiguracion } from "@/componentes/expertos/PerfilConfiguracion";

export default function Page() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-14">
      <div className="mb-4 text-center sm:text-left">
        <Link
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold text-brand-navy transition hover:bg-brand-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber"
          href="/expertos/perfil"
        >
          <ArrowLeft aria-hidden="true" size={18} />
          Volver a mi perfil
        </Link>
      </div>
      <h1 className="mb-6 text-center text-3xl font-semibold tracking-tight text-brand-navy sm:text-left">Mi perfil</h1>
      <PerfilConfiguracion />
    </main>
  );
}
