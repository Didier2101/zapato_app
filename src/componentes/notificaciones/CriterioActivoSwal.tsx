"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { AlertTriangle, Check, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

type OpcionesConfirmacion = {
  titulo: string;
  mensaje: string;
  confirmar?: string;
  cancelar?: string;
};

type Solicitud = {
  opciones: OpcionesConfirmacion;
  resolver: (confirmado: boolean) => void;
};

type Confirmar = (opciones: OpcionesConfirmacion) => Promise<boolean>;

const ContextoCriterioActivoSwal = createContext<Confirmar | null>(null);

function DialogoConfirmacion({
  solicitud,
  terminar,
}: {
  solicitud: Solicitud;
  terminar: (confirmado: boolean) => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const cancelar = useRef<HTMLButtonElement>(null);
  const reducirMovimiento = useReducedMotion();

  useEffect(() => {
    const elemento = dialogo.current;
    if (!elemento) return;
    elemento.showModal();
    cancelar.current?.focus();
    return () => {
      elemento.close();
    };
  }, []);

  return (
    <dialog
      aria-describedby="criterio-activo-swal-mensaje"
      aria-labelledby="criterio-activo-swal-titulo"
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-brand-navy bg-brand-white p-0 text-brand-navy backdrop:bg-brand-navy"
      onCancel={(evento) => {
        evento.preventDefault();
        terminar(false);
      }}
      ref={dialogo}
    >
      <motion.div
        initial={reducirMovimiento ? false : { opacity: 0, y: 12, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: reducirMovimiento ? 0 : 0.2, ease: "easeOut" }}
        className="p-6 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-xl border border-brand-amber text-brand-amber">
            <AlertTriangle aria-hidden="true" size={22} />
          </span>
          <button
            aria-label="Cerrar confirmación"
            className="rounded-lg p-2 text-brand-navy hover:bg-brand-amber hover:text-brand-white focus-visible:outline-2 focus-visible:outline-brand-amber"
            onClick={() => terminar(false)}
            type="button"
          >
            <X aria-hidden="true" size={18} />
          </button>
        </div>
        <h2 className="mt-5 text-xl font-semibold tracking-tight" id="criterio-activo-swal-titulo">
          {solicitud.opciones.titulo}
        </h2>
        <p className="mt-3 text-sm leading-6 text-brand-navy" id="criterio-activo-swal-mensaje">
          {solicitud.opciones.mensaje}
        </p>
        <div className="mt-7 flex justify-end gap-3">
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-navy px-4 text-sm font-semibold text-brand-navy hover:bg-brand-amber hover:text-brand-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber"
            onClick={() => terminar(false)}
            ref={cancelar}
            type="button"
          >
            <X aria-hidden="true" size={17} />
            <span className="max-lg:sr-only">{solicitud.opciones.cancelar ?? "Cancelar"}</span>
          </button>
          <button
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-amber px-4 text-sm font-semibold text-brand-white hover:bg-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber"
            onClick={() => terminar(true)}
            type="button"
          >
            <Check aria-hidden="true" size={17} />
            <span className="max-lg:sr-only">{solicitud.opciones.confirmar ?? "Continuar"}</span>
          </button>
        </div>
      </motion.div>
    </dialog>
  );
}

export function ProveedorCriterioActivoSwal({ children }: { children: ReactNode }) {
  const cola = useRef<Solicitud[]>([]);
  const solicitudActual = useRef<Solicitud | null>(null);
  const [solicitud, setSolicitud] = useState<Solicitud | null>(null);

  const confirmar = useCallback<Confirmar>((opciones) => {
    return new Promise((resolver) => {
      const nueva = { opciones, resolver };
      if (solicitudActual.current) {
        cola.current.push(nueva);
      } else {
        solicitudActual.current = nueva;
        setSolicitud(nueva);
      }
    });
  }, []);

  const terminar = useCallback((confirmado: boolean) => {
    const actual = solicitudActual.current;
    if (!actual) return;
    actual.resolver(confirmado);
    const siguiente = cola.current.shift() ?? null;
    solicitudActual.current = siguiente;
    setSolicitud(siguiente);
  }, []);

  useEffect(() => {
    const pendientes = cola.current;
    return () => {
      solicitudActual.current?.resolver(false);
      solicitudActual.current = null;
      pendientes.splice(0).forEach((item) => item.resolver(false));
    };
  }, []);

  return (
    <ContextoCriterioActivoSwal.Provider value={confirmar}>
      {children}
      {solicitud && <DialogoConfirmacion solicitud={solicitud} terminar={terminar} />}
    </ContextoCriterioActivoSwal.Provider>
  );
}

export function useCriterioActivoSwal() {
  const confirmar = useContext(ContextoCriterioActivoSwal);
  if (!confirmar) {
    throw new Error("useCriterioActivoSwal requiere ProveedorCriterioActivoSwal.");
  }
  return confirmar;
}
