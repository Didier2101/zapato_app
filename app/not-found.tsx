import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f7f9fb] px-6 py-12">
      <div className="w-full max-w-xl text-center">
        <Image
          alt="Zapatero a tu zapato"
          className="mx-auto h-auto w-40 mix-blend-multiply"
          height={960}
          src="/logo_zapatero.jpg"
          width={1440}
        />
        <div className="mx-auto mt-8 grid h-16 w-16 place-items-center rounded-2xl bg-blue-50 text-blue-700">
          <SearchX aria-hidden="true" size={30} />
        </div>
        <p className="mt-6 text-sm font-bold uppercase tracking-[0.14em] text-blue-700">Error 404</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
          No encontramos esta página
        </h1>
        <p className="mt-4 leading-7 text-slate-600">
          La dirección puede haber cambiado o la página ya no está disponible.
        </p>
        <Link className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 font-semibold text-white transition hover:bg-blue-700" href="/">
          <ArrowLeft aria-hidden="true" size={18} />
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}
