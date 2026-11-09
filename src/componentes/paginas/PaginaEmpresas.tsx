import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, ChartNoAxesCombined,
  FileCheck2, FlaskConical, Handshake, LockKeyhole,
  Plus, Settings2, ShieldCheck, SlidersHorizontal, Target,
} from "lucide-react";
import { AfinidadEmpresa, ProcesoEmpresa } from "./ProcesoEmpresa";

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
    <main className="bg-white text-[#172332]">
      <section className="relative isolate flex min-h-[580px] items-end overflow-hidden bg-slate-900 text-white sm:items-center">
        <Image
          alt=""
          className="-z-20 object-cover object-[60%_center] sm:object-center"
          fill
          priority
          sizes="100vw"
          src="/imagen_page.jpg"
        />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#101d2b]/95 via-[#101d2b]/75 to-[#101d2b]/25 sm:bg-gradient-to-r sm:from-[#101d2b]/95 sm:via-[#101d2b]/75 sm:to-[#101d2b]/10" />
        <div className="mx-auto w-full max-w-[1280px] px-6 py-16 sm:px-10 lg:px-12 lg:py-20">
          <div className="max-w-[570px]">
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.12em] text-white">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Para empresas que buscan soluciones
            </p>
            <h1 className="mt-6 text-[clamp(2.8rem,5.3vw,4.5rem)] font-bold leading-[1.05] tracking-[-0.045em]">
              Talento técnico<br />para tu empresa.
            </h1>
            <p className="mt-6 max-w-md text-base leading-7 text-slate-100 sm:text-lg sm:leading-8">
              Encuentra especialistas para abordar los retos de tu operación.
              Describe lo que necesitas y compara perfiles con experiencia
              relevante para tu proyecto.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white max-lg:min-w-12 max-lg:px-4" href={enlaceAccion}>
                <span className="max-lg:sr-only">Publicar una necesidad</span>
                <ArrowRight aria-hidden="true" size={18} />
              </Link>
              <Link className="inline-flex min-h-12 items-center gap-2 text-sm font-semibold text-white transition hover:text-emerald-300" href="#proceso">
                Conocer el proceso <ArrowUpRight aria-hidden="true" size={16} />
              </Link>
            </div>
            <p className="mt-8 flex items-center gap-2 text-xs text-slate-200">
              <LockKeyhole aria-hidden="true" size={14} /> Experiencia técnica primero, identidad reservada al inicio.
            </p>
          </div>
        </div>
      </section>

      <section aria-label="Principios del servicio" className="border-b border-slate-200 bg-[#f7f9fb]">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-4 px-6 py-5 text-center text-sm font-medium text-slate-600 sm:grid-cols-3 sm:px-10 lg:px-12">
          {[
            { texto: "Afinidad técnica", Icono: ChartNoAxesCombined },
            { texto: "Selección informada", Icono: SlidersHorizontal },
            { texto: "Condiciones claras", Icono: Handshake },
          ].map(({ texto, Icono }) => (
            <p className="flex items-center justify-center gap-3" key={texto}>
              <Icono aria-hidden="true" className="text-blue-600" size={17} />
              {texto}
            </p>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1280px] px-6 py-20 sm:px-10 sm:py-24 lg:px-12">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-blue-600">Conocimiento para tu operación</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">El reto de tu empresa merece la especialidad adecuada.</h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">Explora algunas áreas técnicas y define el tipo de experiencia que necesitas.</p>
          </div>
          <span className="hidden text-[10px] font-medium uppercase tracking-widest text-slate-400 lg:block">01 / Especialidades</span>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {especialidades.map((especialidad, indice) => (
            <article className="flex min-h-[235px] flex-col rounded-xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 hover:shadow-lg hover:shadow-slate-900/5" key={especialidad.titulo}>
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-600">
                  <especialidad.icono aria-hidden="true" size={22} />
                </span>
                <span className="text-xs text-slate-400">{String(indice + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="mt-7 text-lg font-semibold">{especialidad.titulo}</h3>
              <p className="mt-3 flex-1 text-sm leading-6 text-slate-500">{especialidad.descripcion}</p>
              <p className="mt-5 border-t border-slate-100 pt-4 text-xs font-medium text-blue-600">{especialidad.temas}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="scroll-mt-24 bg-[#f7f9fb]" id="proceso">
        <div className="mx-auto max-w-[1280px] px-6 py-20 sm:px-10 sm:py-24 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-blue-600">Un proceso claro</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">De tu necesidad a una decisión informada.</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500">Conoce cómo se organiza la búsqueda y qué información recibe tu empresa en cada paso.</p>
            </div>
            <span className="hidden text-[10px] font-medium uppercase tracking-widest text-slate-400 lg:block">02 / El proceso</span>
          </div>
          <ProcesoEmpresa />
        </div>
      </section>

      <section className="mx-auto grid max-w-[1280px] gap-12 px-6 py-20 sm:px-10 sm:py-24 lg:grid-cols-2 lg:items-center lg:gap-20 lg:px-12">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-blue-600">Más que un directorio</p>
          <h2 className="mt-4 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">La afinidad y el contexto<br className="hidden sm:block" /> hacen la diferencia.</h2>
          <p className="mt-5 max-w-lg text-sm leading-7 text-slate-500">
            Compara conocimientos, experiencia y requisitos antes de elegir.
            Cada recomendación incluye información que ayuda a entender la afinidad.
          </p>
          <div className="mt-8 space-y-6">
            {criterios.map((criterio) => (
              <article className="flex gap-4" key={criterio.titulo}>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600">
                  <criterio.icono aria-hidden="true" size={20} />
                </span>
                <div>
                  <h3 className="font-semibold">{criterio.titulo}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-500">{criterio.descripcion}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
        <AfinidadEmpresa />
      </section>

      <section className="bg-[#f7f9fb]">
        <div className="mx-auto grid max-w-[1280px] gap-10 px-6 py-20 sm:px-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20 lg:px-12">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-blue-600">Antes de comenzar</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">Preguntas frecuentes.</h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-500">Información útil para dar el siguiente paso con claridad.</p>
          </div>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {preguntas.map((item) => (
              <details className="group py-5" key={item.pregunta}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold marker:hidden">
                  {item.pregunta}
                  <Plus aria-hidden="true" className="text-slate-500 transition group-open:rotate-45" size={18} />
                </summary>
                <p className="max-w-xl pt-4 text-sm leading-7 text-slate-500">{item.respuesta}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#eaf7f1]">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-6 py-14 sm:px-10 lg:flex-row lg:items-center lg:px-12">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700">Da el siguiente paso</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.035em]">Empieza a definir tu próximo reto técnico.</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">Crea tu cuenta empresarial y describe lo que tu operación necesita.</p>
          </div>
          <Link className="inline-flex min-h-12 items-center justify-center gap-3 self-start rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 max-lg:min-w-12 max-lg:px-4" href={enlaceAccion}>
            <span className="max-lg:sr-only">Publicar una necesidad</span><ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </section>
      <div className="mx-auto max-w-[1280px] px-6 py-8 text-center sm:px-10 lg:px-12">
        <Link className="text-sm font-semibold text-slate-700 transition hover:text-blue-600" href="/para-expertos">
          ¿Eres especialista? Conoce tu espacio <ArrowUpRight aria-hidden="true" className="inline" size={16} />
        </Link>
      </div>
    </main>
  );
}
