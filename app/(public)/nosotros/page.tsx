import Link from "next/link";
import { ArrowUpRight, BadgeCheck, Handshake, LockKeyhole, SearchCheck, Target, UsersRound } from "lucide-react";
import {
  BotonPublico, contenedorPublico, etiquetaPublica, FranjaPublica,
  HeroPublico, imagenesPublicas, tituloPublico,
} from "@/componentes/paginas/ElementosPublicos";

const principios = [
  { icono: Target, titulo: "Entender el reto", descripcion: "Una necesidad clara permite identificar qué experiencia y requisitos son realmente importantes." },
  { icono: BadgeCheck, titulo: "Valorar la experiencia", descripcion: "Las especialidades, la trayectoria y las credenciales aportan contexto a cada perfil técnico." },
  { icono: LockKeyhole, titulo: "Cuidar la confianza", descripcion: "La identidad y los datos de contacto se protegen durante la comparación inicial." },
];

export default function Page() {
  return (
    <main className="bg-white text-[#172332]">
      <HeroPublico
        imagen={imagenesPublicas.industria}
        etiqueta="Conoce nuestra plataforma"
        titulo={<>El conocimiento conecta.<br />La industria avanza.</>}
        descripcion="Acercamos a las empresas que necesitan soluciones y a los especialistas que aportan su experiencia para construirlas."
        accion="Conoce nuestra misión"
        hrefAccion="#mision"
        secundaria="Cómo funciona"
        hrefSecundario="/#como-funciona"
      />
      <FranjaPublica items={[
        { texto: "Necesidades reales", icono: <Target size={17} /> },
        { texto: "Conocimiento aplicado", icono: <SearchCheck size={17} /> },
        { texto: "Conexiones con confianza", icono: <Handshake size={17} /> },
      ]} />
      <section className={`${contenedorPublico} grid scroll-mt-24 gap-10 py-20 sm:py-24 lg:grid-cols-2 lg:gap-20`} id="mision">
        <div><p className={etiquetaPublica}>Nuestra misión</p><h2 className={tituloPublico}>Conectar necesidades reales con conocimiento especializado.</h2></div>
        <div className="space-y-5 text-sm leading-7 text-slate-500 sm:text-base">
          <p>Facilitar el encuentro entre empresas que necesitan resolver retos técnicos y especialistas con la experiencia para abordarlos, mediante una plataforma que considera los requisitos de cada necesidad y valora el conocimiento demostrado.</p>
          <p>Buscamos reducir la búsqueda a ciegas, proteger la privacidad al inicio del proceso y ofrecer información clara para que cada parte pueda tomar decisiones con confianza.</p>
        </div>
      </section>
      <section className="border-t border-slate-100 bg-[#f7f9fb]">
        <div className={`${contenedorPublico} grid gap-10 py-20 sm:py-24 lg:grid-cols-2 lg:gap-20`}>
          <div>
            <p className={etiquetaPublica}>Nuestra visión</p>
            <h2 className={tituloPublico}>Ser el puente de confianza entre talento e industria.</h2>
          </div>
          <div className="space-y-5 text-sm leading-7 text-slate-500 sm:text-base">
            <p>Ser una plataforma de referencia en Colombia para conectar conocimiento técnico especializado con los desafíos de las organizaciones, contribuyendo a que encontrar al especialista adecuado sea un proceso más ágil, transparente y confiable.</p>
            <p>Imaginamos una comunidad donde la experiencia tenga visibilidad por su valor y las empresas puedan avanzar con el acompañamiento que sus retos necesitan.</p>
          </div>
        </div>
      </section>
      <section className="bg-[#f7f9fb]">
        <div className={`${contenedorPublico} py-20 sm:py-24`}>
          <p className={etiquetaPublica}>Lo que nos guía</p><h2 className={tituloPublico}>Menos fricción. Más confianza.</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">Tres principios para crear conexiones útiles para ambas partes.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {principios.map(({ icono: Icono, ...item }, indice) => (
              <article className="rounded-xl border border-slate-200 bg-white p-6" key={item.titulo}>
                <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600"><Icono aria-hidden="true" size={22} /></span><span className="text-xs text-slate-400">{String(indice + 1).padStart(2, "0")}</span></div>
                <h3 className="mt-7 text-lg font-semibold">{item.titulo}</h3><p className="mt-3 text-sm leading-6 text-slate-500">{item.descripcion}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className={`${contenedorPublico} grid gap-4 py-20 sm:py-24 md:grid-cols-2`}>
        {[
          { titulo: "Para las organizaciones", descripcion: "Define un reto y conoce opciones técnicas compatibles con tus requisitos.", href: "/para-empresas", accion: "Conocer para empresas" },
          { titulo: "Para especialistas", descripcion: "Construye un perfil que muestre tu trayectoria y disponibilidad.", href: "/para-expertos", accion: "Conocer para expertos" },
        ].map((item) => (
          <article className="rounded-xl border border-slate-200 p-6 sm:p-8" key={item.titulo}>
            <UsersRound aria-hidden="true" className="text-blue-600" size={24} /><h2 className="mt-6 text-xl font-semibold">{item.titulo}</h2><p className="mt-3 text-sm leading-7 text-slate-500">{item.descripcion}</p>
            <Link className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800" href={item.href}>{item.accion}<ArrowUpRight aria-hidden="true" size={16} /></Link>
          </article>
        ))}
      </section>
      <section className="bg-[#eaf7f1]"><div className={`${contenedorPublico} flex flex-col justify-between gap-6 py-14 lg:flex-row lg:items-center`}><div><p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700">Una comunidad con propósito</p><h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em]">Conectemos conocimiento e industria.</h2><p className="mt-3 text-sm leading-6 text-slate-600">Descubre cómo puedes participar en la plataforma.</p></div><div className="self-start"><BotonPublico href="/trabaja-con-nosotros">Trabaja con nosotros</BotonPublico></div></div></section>
    </main>
  );
}
