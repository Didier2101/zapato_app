import Link from "next/link";
import {
  ArrowUpRight, BadgeCheck, ChartNoAxesCombined,
  FileCheck2, FlaskConical, Handshake, LockKeyhole,
  Plus, Settings2, ShieldCheck, SlidersHorizontal, Target,
} from "lucide-react";
import { AfinidadEmpresa, ProcesoEmpresa } from "./ProcesoEmpresa";
import { BotonPublico, FranjaPublica, HeroPublico, contenedorPublico, etiquetaPublica, tituloPublico } from "./ElementosPublicos";

const especialidades = [
  {
    icono: ShieldCheck,
    titulo: "Calidad e inocuidad",
    descripcion: "Acompañamiento para fortalecer la seguridad alimentaria y los sistemas de calidad.",
    temas: "BPM · HACCP · ISO",
  },
  {
    icono: Settings2,
    titulo: "Procesos industriales",
    descripcion: "Experiencia para identificar oportunidades de mejora en la operación y la producción.",
    temas: "Producción · Mejora continua",
  },
  {
    icono: FlaskConical,
    titulo: "Laboratorio y análisis",
    descripcion: "Conocimiento en control de calidad, microbiología y procesos de laboratorio.",
    temas: "Microbiología · Calidad",
  },
  {
    icono: FileCheck2,
    titulo: "Regulación y auditoría",
    descripcion: "Apoyo en cumplimiento, documentación técnica y preparación para auditorías.",
    temas: "Normativas · Cumplimiento",
  },
];

const criterios = [
  {
    icono: Target,
    titulo: "Conocimiento aplicable",
    descripcion: "La especialidad se compara con el problema que tu empresa necesita resolver.",
  },
  {
    icono: BadgeCheck,
    titulo: "Trayectoria pertinente",
    descripcion: "La experiencia y los sectores del perfil aportan contexto a la recomendación.",
  },
  {
    icono: LockKeyhole,
    titulo: "Privacidad en la primera etapa",
    descripcion: "Los datos personales y de contacto no se muestran en las recomendaciones iniciales.",
  },
];

const preguntas = [
  {
    pregunta: "¿Qué necesidades puedo publicar?",
    respuesta: "Puedes describir retos de calidad, inocuidad, procesos, laboratorio o cumplimiento. Agrega el objetivo, la fecha, la duración y los requisitos indispensables.",
  },
  {
    pregunta: "¿Cómo se recomiendan los expertos?",
    respuesta: "La plataforma considera los requisitos obligatorios antes de ordenar los perfiles por afinidad. La puntuación y sus motivos orientan la comparación, pero no garantizan una contratación.",
  },
  {
    pregunta: "¿Cómo se tiene en cuenta el presupuesto?",
    respuesta: "Si defines un presupuesto, se compara con la tarifa estimada del servicio. Si no lo defines, la tarifa no descarta por sí sola a un experto.",
  },
  {
    pregunta: "¿Cuándo se conocen las identidades?",
    respuesta: "La empresa recibe inicialmente perfiles técnicos anónimos. Registrar interés en una opción no revela automáticamente las identidades ni crea un acuerdo.",
  },
];

const enlaceAccion = "/registro?rol=empresa";

export function PaginaEmpresas() {
  return (
    <main className="bg-brand-white text-brand-navy">
      <HeroPublico
        titulo={<>Encuentra experiencia<br /><span className="text-brand-amber">para tu próximo reto.</span></>}
        descripcion="Describe el desafío de tu operación y compara especialistas sénior por trayectoria, requisitos y afinidad técnica."
        accion="Publicar una necesidad"
        hrefAccion={enlaceAccion}
        secundaria="Conocer el proceso"
        hrefSecundario="#proceso"
      />
      <FranjaPublica items={[
        { texto: "Afinidad técnica", icono: <ChartNoAxesCombined size={17} /> },
        { texto: "Selección informada", icono: <SlidersHorizontal size={17} /> },
        { texto: "Condiciones claras", icono: <Handshake size={17} /> },
      ]} />

      <section className={`${contenedorPublico} py-20 sm:py-24`}>
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <p className={etiquetaPublica}>Conocimiento para tu operación</p>
            <h2 className={tituloPublico}>El reto de tu empresa merece la especialidad adecuada.</h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-brand-navy">Explora algunas áreas técnicas y define el tipo de experiencia que necesitas.</p>
          </div>
          <span className="hidden text-[10px] font-medium uppercase tracking-widest text-brand-navy lg:block">01 / Especialidades</span>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {especialidades.map((especialidad, indice) => (
            <article className="flex min-h-[235px] flex-col rounded-xl bg-brand-gray-50 p-6" key={especialidad.titulo}>
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl text-brand-amber">
                  <especialidad.icono aria-hidden="true" size={22} />
                </span>
                <span className="text-xs text-brand-navy">{String(indice + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="mt-7 text-lg font-semibold">{especialidad.titulo}</h3>
              <p className="mt-3 flex-1 text-sm leading-6">{especialidad.descripcion}</p>
              <p className="mt-5 text-xs font-medium text-brand-amber">{especialidad.temas}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="scroll-mt-24 bg-brand-white" id="proceso">
        <div className={`${contenedorPublico} py-20 sm:py-24`}>
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className={etiquetaPublica}>Un proceso claro</p>
              <h2 className={tituloPublico}>De tu necesidad a una decisión informada.</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-brand-navy">Conoce cómo se organiza la búsqueda y qué información recibe tu empresa en cada paso.</p>
            </div>
            <span className="hidden text-[10px] font-medium uppercase tracking-widest text-brand-navy lg:block">02 / El proceso</span>
          </div>
          <ProcesoEmpresa />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-20 sm:px-10 sm:py-24 lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-12">
        <div>
          <p className={etiquetaPublica}>Más que un directorio</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">La afinidad y el contexto<br className="hidden sm:block" /> hacen la diferencia.</h2>
          <p className="mt-5 max-w-lg text-sm leading-7 text-brand-navy">
            Compara conocimientos, experiencia y requisitos antes de elegir.
            Cada recomendación incluye información que ayuda a entender la afinidad.
          </p>
          <div className="mt-8 space-y-6">
            {criterios.map((criterio) => (
              <article className="flex gap-4" key={criterio.titulo}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-brand-amber text-brand-amber">
                  <criterio.icono aria-hidden="true" size={20} />
                </span>
                <div>
                  <h3 className="font-semibold">{criterio.titulo}</h3>
                  <p className="mt-1 text-sm leading-6 text-brand-navy">{criterio.descripcion}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
        <AfinidadEmpresa />
      </section>

      <section className="bg-brand-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-12">
          <div>
            <p className={etiquetaPublica}>Antes de comenzar</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Preguntas frecuentes.</h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-brand-navy">Información útil para dar el siguiente paso con claridad.</p>
          </div>
          <div className="divide-y divide-brand-gray-50">
            {preguntas.map((item) => (
              <details className="group py-5" key={item.pregunta}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold marker:hidden">
                  {item.pregunta}
                  <Plus aria-hidden="true" className="text-brand-amber transition group-open:rotate-45" size={18} />
                </summary>
                <p className="max-w-xl pt-4 text-sm leading-7 text-brand-navy">{item.respuesta}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-brand-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 py-14 sm:px-10 lg:flex-row lg:items-center lg:px-12">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-navy underline decoration-brand-amber underline-offset-4">Da el siguiente paso</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em]">Empieza a definir tu próximo reto técnico.</h2>
            <p className="mt-3 text-sm leading-6 text-brand-navy">Crea tu cuenta empresarial y describe lo que tu operación necesita.</p>
          </div>
          <BotonPublico href={enlaceAccion}>Publicar una necesidad</BotonPublico>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-6 py-8 text-center sm:px-10 lg:px-12">
        <Link className="text-sm font-semibold text-brand-navy underline decoration-brand-amber underline-offset-4" href="/para-expertos">
          ¿Eres especialista? Conoce tu espacio <ArrowUpRight aria-hidden="true" className="inline" size={16} />
        </Link>
      </div>
    </main>
  );
}
