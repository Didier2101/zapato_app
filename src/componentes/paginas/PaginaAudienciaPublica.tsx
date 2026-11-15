import Link from "next/link";
import {
  ArrowUpRight, BadgeCheck, BriefcaseBusiness, CalendarDays, Check,
  FileCheck2, FlaskConical, LockKeyhole, Plus, SearchCheck,
} from "lucide-react";
import {
  BotonPublico, contenedorPublico, etiquetaPublica, FranjaPublica,
  HeroPublico, tituloPublico,
} from "./ElementosPublicos";

type Paso = { numero: string; titulo: string; descripcion: string };
type Beneficio = { titulo: string; descripcion: string; etiqueta: string };

export type AudienciaPublica = {
  etiqueta?: string;
  titulo: string;
  destacado: string;
  descripcion: string;
  llamadaAccion: string;
  hrefAccion: string;
  llamadaSecundaria: string;
  hrefSecundario: string;
  pasosTitulo: string;
  pasosDescripcion: string;
  pasos: Paso[];
  beneficiosTitulo: string;
  beneficiosDescripcion: string;
  beneficios: Beneficio[];
  ejemplosTitulo: string;
  ejemplosDescripcion: string;
  ejemplos: string[];
  notaTitulo: string;
  notaDescripcion: string;
  notaHref: string;
  notaAccion: string;
  tema: "empresa" | "experto";
};

const iconos = [FlaskConical, BadgeCheck, FileCheck2, SearchCheck, CalendarDays, BriefcaseBusiness];

const preguntasExperto = [
  {
    pregunta: "¿Cómo participa mi perfil en las recomendaciones?",
    respuesta: "Después de completar tu perfil, presentar los documentos para revisión y finalizar la formación obligatoria, la plataforma puede considerar tu experiencia para necesidades compatibles.",
  },
  {
    pregunta: "¿Puedo elegir cuándo estoy disponible?",
    respuesta: "Sí. Puedes marcar los días de la semana en los que puedes atender y registrar tus tarifas por hora o por día. La disponibilidad se repite semanalmente y puede actualizarse.",
  },
  {
    pregunta: "¿La empresa ve mis datos personales?",
    respuesta: "Las recomendaciones iniciales muestran información técnica de forma anónima. La selección de un perfil no revela automáticamente el nombre ni los datos de contacto.",
  },
  {
    pregunta: "¿Una recomendación garantiza una contratación?",
    respuesta: "No. Una recomendación indica afinidad con una necesidad; la selección y la definición de las condiciones son pasos posteriores.",
  },
];

export function PaginaAudienciaPublica({ audiencia }: { audiencia: AudienciaPublica }) {
  return (
    <main className="bg-brand-white text-brand-navy">
      <HeroPublico
        etiqueta={audiencia.etiqueta}
        titulo={<>{audiencia.titulo}<br />{audiencia.destacado}</>}
        descripcion={audiencia.descripcion}
        accion={audiencia.llamadaAccion}
        hrefAccion={audiencia.hrefAccion}
        secundaria={audiencia.llamadaSecundaria}
        hrefSecundario={audiencia.hrefSecundario}
      />
      <FranjaPublica items={[
        { texto: "Experiencia especializada", icono: <BadgeCheck size={17} /> },
        { texto: "Disponibilidad flexible", icono: <CalendarDays size={17} /> },
        { texto: "Identidad protegida", icono: <LockKeyhole size={17} /> },
      ]} />
      <section className={`${contenedorPublico} py-20 sm:py-24`}>
        <p className={etiquetaPublica}>Conocimiento para retos reales</p>
        <h2 className={tituloPublico}>{audiencia.ejemplosTitulo}</h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-brand-navy">{audiencia.ejemplosDescripcion}</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {audiencia.ejemplos.map((ejemplo, indice) => {
            const Icono = iconos[indice % iconos.length];
            return (
              <article className="rounded-xl bg-brand-gray-50 p-6" key={ejemplo}>
                <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl text-brand-amber"><Icono aria-hidden="true" size={22} /></span><span className="text-xs text-brand-navy">{String(indice + 1).padStart(2, "0")}</span></div>
                <h3 className="mt-7 text-lg font-semibold">{ejemplo}</h3>
                <p className="mt-4 text-xs font-medium text-brand-navy">Conocimiento especializado</p>
              </article>
            );
          })}
        </div>
      </section>
      <section className="scroll-mt-24 bg-brand-white" id="proceso">
        <div className={`${contenedorPublico} py-20 sm:py-24`}>
          <p className={etiquetaPublica}>Un proceso claro</p>
          <h2 className={`${tituloPublico} max-w-3xl`}>{audiencia.pasosTitulo}</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-brand-navy">{audiencia.pasosDescripcion}</p>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {audiencia.pasos.map((paso) => (
              <li className="rounded-xl bg-brand-gray-50 p-6" key={paso.numero}>
                <span className="grid h-11 w-11 place-items-center rounded-xl text-sm font-bold text-brand-amber">{paso.numero}</span>
                <h3 className="mt-7 text-lg font-semibold">{paso.titulo}</h3>
                <p className="mt-3 text-sm leading-6 text-brand-navy">{paso.descripcion}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <section className={`${contenedorPublico} grid gap-10 py-20 sm:py-24 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16`}>
        <div>
          <p className={etiquetaPublica}>Una red para especialistas</p>
          <h2 className={tituloPublico}>{audiencia.beneficiosTitulo}</h2>
          <p className="mt-4 text-sm leading-7 text-brand-navy">{audiencia.beneficiosDescripcion}</p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {audiencia.beneficios.map((beneficio) => (
            <article className="flex gap-4" key={beneficio.etiqueta}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-brand-amber"><Check aria-hidden="true" size={19} /></span>
              <div><h3 className="font-semibold">{beneficio.titulo}</h3><p className="mt-2 text-sm leading-6 text-brand-navy">{beneficio.descripcion}</p></div>
            </article>
          ))}
        </div>
      </section>
      <section className="bg-brand-white">
        <div className={`${contenedorPublico} grid gap-10 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
          <div><p className={etiquetaPublica}>Antes de comenzar</p><h2 className={tituloPublico}>Preguntas frecuentes.</h2><p className="mt-4 text-sm leading-7 text-brand-navy">Lo que necesitas saber antes de crear tu perfil.</p></div>
          <div className="rounded-xl bg-brand-gray-50 p-6">
            {preguntasExperto.map((item) => (
              <details className="group py-5" key={item.pregunta}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold marker:hidden">{item.pregunta}<Plus aria-hidden="true" className="shrink-0 text-brand-amber transition group-open:rotate-45" size={18} /></summary>
                <p className="max-w-xl pt-4 text-sm leading-7 text-brand-navy">{item.respuesta}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-brand-gray-50">
        <div className={`${contenedorPublico} flex flex-col justify-between gap-6 py-14 lg:flex-row lg:items-center`}>
          <div><p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-navy underline decoration-brand-amber underline-offset-4">Da el siguiente paso</p><h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em]">{audiencia.notaTitulo}</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-brand-navy">{audiencia.notaDescripcion}</p></div>
          <div className="shrink-0 self-start"><BotonPublico href={audiencia.notaHref}>{audiencia.notaAccion}</BotonPublico></div>
        </div>
      </section>
      <div className={`${contenedorPublico} py-8 text-center`}>
        <Link className="text-sm font-semibold text-brand-navy underline decoration-brand-amber underline-offset-4" href="/para-empresas">¿Buscas un especialista? Conoce el espacio para empresas <ArrowUpRight aria-hidden="true" className="inline" size={16} /></Link>
      </div>
    </main>
  );
}
