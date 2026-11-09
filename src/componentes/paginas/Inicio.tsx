import Link from "next/link";
import { TarjetaAnimada } from "@/componentes/navegacion/TarjetaAnimada";
import {
  ArrowUpRight, BadgeCheck, Building2, ClipboardList, FlaskConical,
  Handshake, LockKeyhole, SearchCheck, UserRound,
} from "lucide-react";
import {
  BotonPublico, contenedorPublico, etiquetaPublica, FranjaPublica,
  HeroPublico, imagenesPublicas, tituloPublico,
} from "./ElementosPublicos";

const participantes = [
  {
    icono: Building2,
    etiqueta: "Para empresas",
    titulo: "Encuentra conocimiento para tu reto.",
    descripcion: "Define tu necesidad técnica y compara perfiles compatibles sin buscar entre cientos de hojas de vida.",
    href: "/para-empresas",
    accion: "Conoce la solución para empresas",
  },
  {
    icono: UserRound,
    etiqueta: "Para especialistas",
    titulo: "Haz que tu experiencia cuente.",
    descripcion: "Presenta tu trayectoria, credenciales y disponibilidad para conectar con oportunidades relacionadas con tu especialidad.",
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
    <main className="bg-white text-[#172332]">
      <HeroPublico
        imagen={imagenesPublicas.industria}
        etiqueta="Conocimiento técnico para retos reales"
        titulo={<>La experiencia correcta<br />para avanzar.</>}
        descripcion="Conectamos necesidades de las empresas con especialistas técnicos, para que el conocimiento llegue donde hace falta."
        accion="Conocer la solución"
        hrefAccion="/para-empresas"
        secundaria="Soy especialista"
        hrefSecundario="/para-expertos"
      />
      <FranjaPublica items={[
        { texto: "Experiencia relevante", icono: <BadgeCheck size={17} /> },
        { texto: "Afinidad técnica", icono: <SearchCheck size={17} /> },
        { texto: "Identidad protegida", icono: <LockKeyhole size={17} /> },
      ]} />
      <section className={`${contenedorPublico} py-20 sm:py-24`} id="participantes">
        <p className={etiquetaPublica}>Una conexión con propósito</p>
        <h2 className={tituloPublico}>Dos perspectivas. Un objetivo en común.</h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">Un espacio para las organizaciones que necesitan soluciones y para las personas que saben cómo construirlas.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {participantes.map(({ icono: Icono, ...item }) => (
            <TarjetaAnimada key={item.etiqueta}>
            <article className="flex h-full flex-col rounded-xl border border-slate-200 p-6 transition hover:border-blue-200 hover:shadow-lg hover:shadow-slate-900/5 sm:p-8">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-600"><Icono aria-hidden="true" size={23} /></span>
              <p className={`${etiquetaPublica} mt-7`}>{item.etiqueta}</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight">{item.titulo}</h3>
              <p className="mt-3 flex-1 text-sm leading-7 text-slate-500">{item.descripcion}</p>
              <Link className="mt-6 inline-flex min-h-11 items-center gap-2 self-start text-sm font-semibold text-blue-600 hover:text-blue-800" href={item.href}>
                {item.accion} <ArrowUpRight aria-hidden="true" size={16} />
              </Link>
            </article>
            </TarjetaAnimada>
          ))}
        </div>
      </section>
      <section className="scroll-mt-24 bg-[#f7f9fb]" id="como-funciona">
        <div className={`${contenedorPublico} py-20 sm:py-24`}>
          <p className={etiquetaPublica}>Claridad en cada paso</p>
          <h2 className={tituloPublico}>Del reto a una conexión informada.</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">La experiencia técnica y los requisitos de cada proyecto son el punto de partida.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {pasos.map(({ icono: Icono, ...paso }, indice) => (
              <article className="rounded-xl border border-slate-200 bg-white p-6" key={paso.titulo}>
                <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600"><Icono aria-hidden="true" size={21} /></span><span className="text-xs text-slate-400">{String(indice + 1).padStart(2, "0")}</span></div>
                <h3 className="mt-7 text-lg font-semibold">{paso.titulo}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-500">{paso.descripcion}</p>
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
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">Desde la inocuidad alimentaria hasta la mejora de procesos y el cumplimiento normativo, cada necesidad requiere conocimientos específicos.</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
            <FlaskConical aria-hidden="true" className="text-blue-600" size={24} />
            <h3 className="mt-5 text-lg font-semibold">Información para decidir con criterio</h3>
            <p className="mt-3 text-sm leading-7 text-slate-500">La empresa recibe perfiles técnicos anónimos con motivos de afinidad. Una recomendación orienta la revisión, pero no garantiza una contratación.</p>
          </div>
        </div>
      </section>
      <section className="bg-[#eaf7f1]">
        <div className={`${contenedorPublico} flex flex-col justify-between gap-6 py-14 lg:flex-row lg:items-center`}>
          <div><p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700">Da el siguiente paso</p><h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em]">Tu próximo reto merece la experiencia adecuada.</h2><p className="mt-3 text-sm leading-6 text-slate-600">Conoce cómo funciona la plataforma para tu organización.</p></div>
          <div className="self-start"><BotonPublico href="/para-empresas">Conocer para empresas</BotonPublico></div>
        </div>
      </section>
    </main>
  );
}
