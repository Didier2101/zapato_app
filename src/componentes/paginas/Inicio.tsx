import Link from "next/link";
import { TarjetaAnimada } from "@/componentes/navegacion/TarjetaAnimada";
import {
  ArrowUpRight, BadgeCheck, Building2, ClipboardList, FlaskConical,
  Handshake, LockKeyhole, SearchCheck, UserRound,
} from "lucide-react";
import {
  BotonPublico, contenedorPublico, etiquetaPublica, FranjaPublica,
  HeroPublico, tituloPublico,
} from "./ElementosPublicos";

const participantes = [
  {
    icono: Building2,
    etiqueta: "Para empresas",
    titulo: "Encuentra experiencia para resolver tu reto.",
    descripcion: "Describe la necesidad de tu empresa y compara especialistas sénior por experiencia, disponibilidad y afinidad técnica.",
    href: "/para-empresas",
    accion: "Publica una necesidad",
  },
  {
    icono: UserRound,
    etiqueta: "Para profesionales",
    titulo: "Pon tu experiencia en acción.",
    descripcion: "Presenta tu trayectoria y conecta con retos empresariales relacionados con tu especialidad.",
    href: "/para-expertos",
    accion: "Conoce la red de especialistas",
  },
];

const pasos = [
  { icono: ClipboardList, titulo: "La empresa describe su reto", descripcion: "Define el problema, la fecha, la duración y los requisitos indispensables." },
  { icono: SearchCheck, titulo: "La plataforma busca afinidad", descripcion: "Compara los requisitos con la experiencia, credenciales y disponibilidad de los expertos." },
  { icono: Handshake, titulo: "La empresa revisa sus opciones", descripcion: "Consulta hasta tres perfiles anónimos y registra interés en el especialista que elija." },
];

export function Inicio() {
  return (
    <main className="bg-brand-white text-brand-navy">
      <HeroPublico
        titulo={<>Resuelve el reto de tu empresa.<br /><span className="text-brand-amber">Con criterio y experiencia.</span></>}
        descripcion="Conecta tu organización con especialistas sénior verificados. Compara experiencia y afinidad técnica para tomar decisiones con mayor claridad."
        accion="Publicar una necesidad"
        hrefAccion="/para-empresas"
        secundaria="Soy especialista"
        hrefSecundario="/para-expertos"
      />
      <FranjaPublica items={[
        { texto: "Experiencia verificada", icono: <BadgeCheck size={17} /> },
        { texto: "Afinidad técnica", icono: <SearchCheck size={17} /> },
        { texto: "Identidad protegida", icono: <LockKeyhole size={17} /> },
      ]} />
      <section className={`${contenedorPublico} py-20 sm:py-24`} id="participantes">
        <p className={etiquetaPublica}>Una conexión con propósito</p>
        <h2 className={tituloPublico}>Dos perspectivas. Un objetivo en común.</h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-brand-navy">Una forma clara de encontrar experiencia especializada para los desafíos de tu operación.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {participantes.map(({ icono: Icono, ...item }) => (
            <TarjetaAnimada key={item.etiqueta}>
            <article className="flex h-full flex-col rounded-xl bg-brand-gray-50 p-6 text-brand-navy transition sm:p-8">
              <span className="grid h-12 w-12 place-items-center rounded-xl text-brand-amber"><Icono aria-hidden="true" size={23} /></span>
              <p className="mt-7 text-[11px] font-bold uppercase tracking-[0.12em] underline decoration-brand-amber underline-offset-4">{item.etiqueta}</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight">{item.titulo}</h3>
              <p className="mt-3 flex-1 text-sm leading-7">{item.descripcion}</p>
              <Link className="mt-6 inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold underline decoration-brand-amber underline-offset-4" href={item.href}>
                {item.accion} <ArrowUpRight aria-hidden="true" size={16} />
              </Link>
            </article>
            </TarjetaAnimada>
          ))}
        </div>
      </section>
      <section className="scroll-mt-24 bg-brand-white" id="como-funciona">
        <div className={`${contenedorPublico} py-20 sm:py-24`}>
          <p className={etiquetaPublica}>Claridad en cada paso</p>
          <h2 className={tituloPublico}>Del reto a una conexión informada.</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-brand-navy">La experiencia técnica y los requisitos de cada proyecto son el punto de partida.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {pasos.map(({ icono: Icono, ...paso }, indice) => (
              <article className="rounded-xl bg-brand-gray-50 p-6" key={paso.titulo}>
                <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl text-brand-amber"><Icono aria-hidden="true" size={21} /></span><span className="text-xs text-brand-navy">{String(indice + 1).padStart(2, "0")}</span></div>
                <h3 className="mt-7 text-lg font-semibold">{paso.titulo}</h3>
                <p className="mt-3 text-sm leading-6 text-brand-navy">{paso.descripcion}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className={contenedorPublico}>
        <div className="grid gap-8 py-20 sm:py-24 md:grid-cols-2 md:items-center">
          <div>
            <p className={etiquetaPublica}>Experiencia aplicada</p>
            <h2 className={tituloPublico}>La especialidad importa tanto como el contexto.</h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-brand-navy">Desde auditorías y mejora de procesos hasta asesoría en dirección y cumplimiento normativo, cada necesidad requiere conocimientos específicos.</p>
          </div>
          <div className="rounded-xl bg-brand-gray-50 p-6 sm:p-8">
            <FlaskConical aria-hidden="true" className="text-brand-amber" size={24} />
            <h3 className="mt-5 text-lg font-semibold">Información para decidir con criterio</h3>
            <p className="mt-3 text-sm leading-7 text-brand-navy">La empresa recibe perfiles técnicos anónimos con motivos de afinidad. Una recomendación orienta la revisión, pero no garantiza una contratación.</p>
          </div>
        </div>
      </section>
      <section className="bg-brand-white">
        <div className={`${contenedorPublico} flex flex-col justify-between gap-6 py-14 lg:flex-row lg:items-center`}>
          <div><p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-navy underline decoration-brand-amber underline-offset-4">Da el siguiente paso</p><h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em]">Tu próximo reto merece la experiencia adecuada.</h2><p className="mt-3 text-sm leading-6 text-brand-navy">Conecta con especialistas técnicos sénior para avanzar.</p></div>
          <div className="self-start"><BotonPublico href="/para-empresas">Explorar la plataforma</BotonPublico></div>
        </div>
      </section>
    </main>
  );
}
