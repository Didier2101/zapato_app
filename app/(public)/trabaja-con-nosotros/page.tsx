import { BadgeCheck, Building2, CalendarDays, Handshake, LockKeyhole, UserRound } from "lucide-react";
import {
  BotonPublico, contenedorPublico, etiquetaPublica, FranjaPublica,
  HeroPublico, tituloPublico,
} from "@/componentes/paginas/ElementosPublicos";

const caminos = [
  {
    icono: UserRound, etiqueta: "Talento especializado", titulo: "Comparte lo que sabes resolver.",
    descripcion: "Crea tu perfil técnico, registra tus credenciales y define los días en que puedes atender necesidades afines.",
    accion: "Crear perfil de experto", href: "/registro?rol=experto",
  },
  {
    icono: Building2, etiqueta: "Empresas", titulo: "Cuéntanos qué necesita tu organización.",
    descripcion: "Describe tu reto operativo, de calidad o cumplimiento, y define los requisitos indispensables.",
    accion: "Registrar mi empresa", href: "/registro?rol=empresa",
  },
];

const valores = [
  { icono: BadgeCheck, titulo: "Conocimiento demostrable", descripcion: "Los perfiles muestran especialidades, experiencia y documentos de respaldo." },
  { icono: LockKeyhole, titulo: "Privacidad desde el inicio", descripcion: "Las recomendaciones iniciales mantienen reservados los datos personales y de contacto." },
  { icono: Handshake, titulo: "Decisiones informadas", descripcion: "La afinidad orienta la evaluación, pero no garantiza una contratación." },
  { icono: CalendarDays, titulo: "Expectativas claras", descripcion: "Fecha, duración, requisitos y tarifas aportan contexto antes de comparar opciones." },
];

export default function Page() {
  return (
    <main className="bg-brand-white text-brand-navy">
      <HeroPublico
        titulo={<>La experiencia une.<br />Los retos nos mueven.</>}
        descripcion="Una red para especialistas y organizaciones que creen en el valor del conocimiento técnico."
        accion="Elige cómo participar"
        hrefAccion="#participar"
        secundaria="Conoce nuestra misión"
        hrefSecundario="/nosotros"
      />
      <FranjaPublica items={[
        { texto: "Conocimiento aplicado", icono: <BadgeCheck size={17} /> },
        { texto: "Condiciones claras", icono: <CalendarDays size={17} /> },
        { texto: "Confianza desde el inicio", icono: <LockKeyhole size={17} /> },
      ]} />
      <section className={`${contenedorPublico} scroll-mt-24 py-20 sm:py-24`} id="participar">
        <p className={etiquetaPublica}>Dos formas de participar</p>
        <h2 className={tituloPublico}>La conexión empieza contigo.</h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-brand-navy">Elige el espacio que corresponde a tu experiencia o a las necesidades de tu empresa.</p>
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {caminos.map(({ icono: Icono, ...camino }) => (
            <article className="flex flex-col rounded-xl bg-brand-gray-50 p-6 sm:p-8" key={camino.etiqueta}>
              <span className="grid h-11 w-11 place-items-center rounded-xl text-brand-amber"><Icono aria-hidden="true" size={22} /></span>
              <p className={`${etiquetaPublica} mt-7`}>{camino.etiqueta}</p><h3 className="mt-3 text-2xl font-semibold tracking-tight">{camino.titulo}</h3>
              <p className="mt-3 flex-1 text-sm leading-7">{camino.descripcion}</p>
              <div className="mt-7 self-start"><BotonPublico href={camino.href}>{camino.accion}</BotonPublico></div>
            </article>
          ))}
        </div>
      </section>
      <section className="bg-brand-white">
        <div className={`${contenedorPublico} py-20 sm:py-24`}>
          <p className={etiquetaPublica}>Una comunidad con propósito</p><h2 className={tituloPublico}>El trabajo empieza con confianza.</h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-brand-navy">Experiencia, privacidad y contexto para una mejor conversación.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {valores.map(({ icono: Icono, ...valor }, indice) => (
              <article className="rounded-xl bg-brand-gray-50 p-6" key={valor.titulo}>
                <div className="flex items-center justify-between"><span className="grid h-11 w-11 place-items-center rounded-xl text-brand-amber"><Icono aria-hidden="true" size={22} /></span><span className="text-xs text-brand-amber">{String(indice + 1).padStart(2, "0")}</span></div>
                <h3 className="mt-7 text-lg font-semibold">{valor.titulo}</h3><p className="mt-3 text-sm leading-6 text-brand-navy">{valor.descripcion}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
