"use client";

import { useState } from "react";
import { ArrowUpRight, Check, ClipboardList, GitCompareArrows } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { motion, useReducedMotion } from "motion/react";

const pasos = [
  {
    titulo: "Describe tu necesidad",
    descripcion:
      "Define el problema, el resultado que buscas y el contexto de tu empresa.",
    detalles: ["Objetivo y alcance", "Fecha, duración y modalidad", "Requisitos y presupuesto"],
  },
  {
    titulo: "Comparamos experiencia y requisitos",
    descripcion:
      "El sistema aplica los filtros obligatorios y ordena los perfiles según su afinidad técnica.",
    detalles: ["Especialidad y trayectoria", "Disponibilidad", "Credenciales requeridas"],
  },
  {
    titulo: "Conoce las opciones",
    descripcion:
      "Consulta hasta tres perfiles anónimos y revisa los motivos de compatibilidad.",
    detalles: ["Experiencia relevante", "Porcentaje orientativo", "Identidad protegida"],
  },
  {
    titulo: "Selecciona un perfil",
    descripcion:
      "Registra tu interés en una opción y continúa con la definición de las condiciones.",
    detalles: ["Elección de la empresa", "Condiciones del servicio", "Siguientes pasos"],
  },
];

export function ProcesoEmpresa() {
  const [indice, setIndice] = useState(0);
  const paso = pasos[indice];
  const reducirMovimiento = useReducedMotion();

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="space-y-2">
        {pasos.map((item, posicion) => (
          <div
            className={`relative flex w-full items-start gap-4 rounded-xl border p-5 text-left transition ${
              indice === posicion
                ? "border-blue-200 bg-white shadow-sm"
                : "border-transparent hover:border-slate-200 hover:bg-white"
            }`}
            key={item.titulo}
          >
            <button
              aria-label={`Ver paso ${posicion + 1}: ${item.titulo}`}
              aria-pressed={indice === posicion}
              className="absolute inset-0 z-10 w-full cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              onClick={() => setIndice(posicion)}
              type="button"
            />
            <span aria-hidden="true" className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg text-xs font-bold ${indice === posicion ? "bg-blue-600 text-white" : "bg-slate-200/70 text-slate-600"}`}>
              {String(posicion + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-slate-900">{item.titulo}</span>
              <span className="mt-1 block text-sm leading-6 text-slate-500">{item.descripcion}</span>
            </span>
            <ArrowUpRight aria-hidden="true" className="mt-2 text-slate-400" size={16} />
          </div>
        ))}
      </div>
      <div aria-live="polite" className="flex min-h-[26rem] flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_14px_45px_rgba(15,23,42,0.06)] sm:p-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-5 text-xs">
          <span className="flex items-center gap-2 font-semibold text-slate-700">
            <ClipboardList aria-hidden="true" size={16} /> Tu proyecto técnico
          </span>
          <span className="text-slate-400">Paso {indice + 1} / {pasos.length}</span>
        </div>
        <motion.div
          key={indice}
          initial={reducirMovimiento ? false : { y: 8 }}
          animate={{ y: 0 }}
          transition={{ duration: reducirMovimiento ? 0 : 0.2, ease: "easeOut" }}
          className="flex flex-1 flex-col justify-center py-8"
        >
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-lg font-bold text-blue-600">
            {String(indice + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-5 text-2xl font-semibold tracking-tight">{paso.titulo}</h3>
          <p className="mt-3 max-w-md text-sm leading-7 text-slate-500">{paso.descripcion}</p>
          <ul className="mt-6 space-y-3">
            {paso.detalles.map((detalle) => (
              <li className="flex items-center gap-3 text-sm text-slate-700" key={detalle}>
                <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                  <Check aria-hidden="true" size={13} />
                </span>
                {detalle}
              </li>
            ))}
          </ul>
        </motion.div>
        <p className="border-t border-slate-100 pt-4 text-xs text-slate-400">
          La selección registra interés; no revela automáticamente las identidades.
        </p>
      </div>
    </div>
  );
}

const ejemplos = [
  {
    titulo: "Inocuidad alimentaria",
    perfil: "Especialista en calidad",
    criterios: ["Gestión de inocuidad", "Experiencia en planta", "Documentación técnica"],
  },
  {
    titulo: "Auditoría de laboratorio",
    perfil: "Especialista en laboratorio",
    criterios: ["Métodos de análisis", "Experiencia en laboratorio", "Gestión de calidad"],
  },
  {
    titulo: "Mejora de procesos",
    perfil: "Especialista en procesos",
    criterios: ["Optimización operativa", "Experiencia industrial", "Mejora continua"],
  },
];

export function AfinidadEmpresa() {
  const [indice, setIndice] = useState(0);
  const ejemplo = ejemplos[indice];
  const datosGrafico = ejemplo.criterios.map((criterio, posicion) => ({
    criterio,
    valor: 88 - posicion * 13,
  }));

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_20px_65px_rgba(15,23,42,0.08)] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
        <span className="flex items-center gap-2 text-sm font-semibold text-slate-800">
          <GitCompareArrows aria-hidden="true" size={16} /> Afinidad del perfil
        </span>
        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">Ejemplo ilustrativo</span>
      </div>
      <label className="mt-6 block text-xs font-medium text-slate-500" htmlFor="necesidad-ejemplo">
        Necesidad técnica de ejemplo
      </label>
      <select
        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-800 focus:outline-2 focus:outline-blue-600"
        id="necesidad-ejemplo"
        onChange={(evento) => setIndice(Number(evento.target.value))}
        value={indice}
      >
        {ejemplos.map((item, posicion) => (
          <option key={item.titulo} value={posicion}>{item.titulo}</option>
        ))}
      </select>
      <div aria-live="polite" className="mt-6 rounded-xl bg-slate-50 p-5">
        <p className="text-xs font-medium text-slate-500">Perfil anónimo de ejemplo</p>
        <h3 className="mt-1 text-lg font-semibold text-slate-900">{ejemplo.perfil}</h3>
        <div aria-hidden="true" className="mt-5 h-36 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={datosGrafico} layout="vertical" margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <XAxis domain={[0, 100]} hide type="number" />
              <YAxis axisLine={false} dataKey="criterio" tick={{ fill: "#475569", fontSize: 11 }} tickLine={false} type="category" width={145} />
              <Bar background={{ fill: "#e2e8f0", radius: 4 }} barSize={8} dataKey="valor" fill="#2563eb" isAnimationActive={false} radius={4} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <ul className="sr-only">
          {ejemplo.criterios.map((criterio) => <li key={criterio}>{criterio}</li>)}
        </ul>
      </div>
      <p className="mt-5 text-xs leading-5 text-slate-500">
        Identidad reservada · Las barras son ilustrativas y no representan resultados reales.
      </p>
    </div>
  );
}
