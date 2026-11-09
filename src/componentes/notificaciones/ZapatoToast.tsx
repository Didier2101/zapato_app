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

export const zapatoToast = {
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
    fondo: "bg-emerald-50 text-emerald-700",
    titulo: "Operación exitosa",
  },
  error: {
    icono: CircleAlert,
    fondo: "bg-red-50 text-red-700",
    titulo: "No se pudo completar",
  },
  info: {
    icono: Info,
    fondo: "bg-blue-50 text-blue-700",
    titulo: "Información",
  },
} as const;

export function ZapatoToast() {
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
            className="pointer-events-auto flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-900/10"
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
              <p className="text-sm font-semibold text-slate-900">{estilo.titulo}</p>
              <p className="mt-1 break-words text-sm leading-5 text-slate-600">{item.mensaje}</p>
            </div>
            <button
              aria-label="Cerrar notificación"
              className="rounded-md p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600"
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
