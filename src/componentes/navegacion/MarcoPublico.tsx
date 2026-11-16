import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { CabeceraPublica } from "@/componentes/navegacion/CabeceraPublica";
import { ContenidoAnimado } from "@/componentes/navegacion/ContenidoAnimado";
import { EnlacePublicoActivo } from "@/componentes/navegacion/EnlacePublicoActivo";

type Props = {
  children: ReactNode;
  mostrarPie?: boolean;
};

const enlacesComunidad = [
  { href: "/para-empresas", etiqueta: "Empresas" },
  { href: "/para-expertos", etiqueta: "Expertos" },
];

const enlacesPlataforma = [
  { href: "/nosotros", etiqueta: "Quiénes somos" },
  { href: "/trabaja-con-nosotros", etiqueta: "Trabaja con nosotros" },
];

export function MarcoPublico({ children, mostrarPie = true }: Props) {
  return (
    <div className="min-h-screen bg-brand-white text-brand-navy">
      <CabeceraPublica />
      <ContenidoAnimado>{children}</ContenidoAnimado>

      {mostrarPie && (
        <footer className="bg-brand-navy text-brand-white">
          <div className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-12 sm:px-10 md:grid-cols-[1fr_auto_auto] md:gap-16 lg:px-12">
            <div>
              <EnlacePublicoActivo
                activeClassName="bg-brand-amber text-brand-navy"
                className="inline-flex rounded-md px-2 py-1 font-semibold transition hover:bg-brand-gray-50 hover:text-brand-navy"
                href="/"
              >
                Criterio Activo
              </EnlacePublicoActivo>
              <p className="mt-2 max-w-md text-sm leading-6 text-brand-white">
                Plataforma B2B para conectar empresas con profesionales sénior especializados.
              </p>
            </div>
            <nav aria-label="Comunidad" className="flex flex-col items-start gap-3 text-sm text-brand-white">
              <span className="mb-1 text-xs font-semibold text-brand-white underline decoration-brand-amber underline-offset-4">La comunidad</span>
              {enlacesComunidad.map(({ href, etiqueta }) => (
                <EnlacePublicoActivo
                  activeClassName="bg-brand-amber text-brand-navy"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
                  href={href}
                  key={href}
                >
                  {etiqueta} <ArrowUpRight aria-hidden="true" className="inline" size={14} />
                </EnlacePublicoActivo>
              ))}
            </nav>
            <nav aria-label="Información de la plataforma" className="flex flex-col items-start gap-3 text-sm text-brand-white">
              <span className="mb-1 text-xs font-semibold text-brand-white underline decoration-brand-amber underline-offset-4">La plataforma</span>
              {enlacesPlataforma.map(({ href, etiqueta }) => (
                <EnlacePublicoActivo
                  activeClassName="bg-brand-amber text-brand-navy"
                  className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber"
                  href={href}
                  key={href}
                >
                  {etiqueta}
                </EnlacePublicoActivo>
              ))}
            </nav>
          </div>
        </footer>
      )}
    </div>
  );
}
