import Image from "next/image";
import type { ReactNode } from "react";
import { LockKeyhole } from "lucide-react";

export function MarcoCuentaPublica({
  children,
  titulo,
  descripcion,
}: {
  children: ReactNode;
  titulo: string;
  descripcion: string;
}) {
  return (
    <main className="min-h-[calc(100dvh-5rem)] bg-[#f7f9fb]">
      <div className="mx-auto grid min-h-[calc(100dvh-5rem)] max-w-[1440px] lg:grid-cols-2">
        <aside className="relative flex items-start overflow-hidden px-6 py-7 sm:px-10 lg:px-16 lg:pt-12 lg:pb-8">
          <div aria-hidden="true" className="absolute -right-28 -top-32 h-72 w-72 rounded-full border border-blue-100" />
          <div className="relative mx-auto w-full max-w-lg">
            <Image
              alt="Zapatero a tu zapato"
              className="h-auto w-40 rounded-lg mix-blend-multiply sm:w-52"
              height={960}
              priority
              sizes="208px"
              src="/logo_zapatero.jpg"
              width={1440}
            />
            <h2 className="mt-4 max-w-lg text-2xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-3xl lg:mt-8 lg:text-4xl">{titulo}</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-slate-600 lg:mt-5 lg:leading-7">{descripcion}</p>
            <p className="mt-5 flex items-center gap-2 text-xs text-slate-500 lg:mt-8">
              <LockKeyhole aria-hidden="true" size={14} /> Un espacio para conexiones con confianza.
            </p>
          </div>
        </aside>
        <div className="flex min-w-0 items-center justify-center px-6 py-8 sm:px-10 lg:px-16 lg:py-8">
          {children}
        </div>
      </div>
    </main>
  );
}
