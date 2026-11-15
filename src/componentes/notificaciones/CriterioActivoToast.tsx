"use client";

import { useSyncExternalStore } from "react";
import { CheckCircle2, CircleAlert, Info, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

type TipoToast = "success" | "error" | "info";
type Notificacion = { id: number; tipo: TipoToast; mensaje: string };

const vacias: Notificacion[] = [];
let notificaciones: Notificacion[] = vacias;
let siguienteId = 0;
const suscriptores = new Set<() => void>();
const temporizadores = new Map<number, ReturnType<typeof setTimeout>>();

function actualizar() {
  suscriptores.forEach((notificar) => notificar());
}

function cerrar(id: number) {
  const temporizador = temporizadores.get(id);
  if (temporizador) clearTimeout(temporizador);
  temporizadores.delete(id);
  notificaciones = notificaciones.filter((item) => item.id !== id);
  actualizar();
}

function mostrar(tipo: TipoToast, mensaje: string) {
  const id = ++siguienteId;
  notificaciones = [...notificaciones, { id, tipo, mensaje }];
  actualizar();
  temporizadores.set(id, setTimeout(() => cerrar(id), tipo === "error" ? 8000 : 5000));
  return id;
}

export const criterioActivoToast = {
  success: (mensaje: string) => mostrar("success", mensaje),
  error: (mensaje: string) => mostrar("error", mensaje),
  info: (mensaje: string) => mostrar("info", mensaje),
  dismiss: cerrar,
};

function suscribir(notificar: () => void) {
  suscriptores.add(notificar);
  return () => {
    suscriptores.delete(notificar);
  };
}

const estilos = {
  success: {
    icono: CheckCircle2,
    fondo: "border border-brand-amber text-brand-amber",
    titulo: "Operación exitosa",
  },
  error: {
    icono: CircleAlert,
    fondo: "border border-brand-navy bg-brand-navy text-brand-white",
    titulo: "No se pudo completar",
  },
  info: {
    icono: Info,
    fondo: "border border-brand-amber text-brand-amber",
    titulo: "Información",
  },
} as const;

export function CriterioActivoToast() {
  const reducirMovimiento = useReducedMotion();
  const items = useSyncExternalStore(
    suscribir,
    () => notificaciones,
    () => vacias,
  );

  return (
    <section
      aria-label="Notificaciones"
      className="pointer-events-none fixed inset-x-4 top-4 z-[100] flex flex-col items-end gap-3 sm:left-auto sm:w-[min(24rem,calc(100vw-2rem))]"
    >
      <AnimatePresence initial={false}>
      {items.map((item) => {
        const estilo = estilos[item.tipo];
        const Icono = estilo.icono;
        return (
          <motion.div
            className="pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-brand-navy bg-brand-white p-4"
            key={item.id}
            role={item.tipo === "error" ? "alert" : "status"}
            initial={reducirMovimiento ? false : { opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducirMovimiento ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -8, scale: 0.98, pointerEvents: "none" }}
            transition={{ duration: reducirMovimiento ? 0 : 0.2, ease: "easeOut" }}
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${estilo.fondo}`}>
              <Icono aria-hidden="true" size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-brand-navy">{estilo.titulo}</p>
              <p className="mt-1 break-words text-sm leading-5 text-brand-navy">{item.mensaje}</p>
            </div>
            <button
              aria-label="Cerrar notificación"
              className="rounded-md p-1 text-brand-navy transition hover:bg-brand-amber hover:text-brand-white focus-visible:outline-2 focus-visible:outline-brand-amber"
              onClick={() => cerrar(item.id)}
              type="button"
            >
              <X aria-hidden="true" size={18} />
            </button>
          </motion.div>
        );
      })}
      </AnimatePresence>
    </section>
  );
}
