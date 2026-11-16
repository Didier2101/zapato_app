"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Pencil, RefreshCw } from "lucide-react";
import { FormularioPerfilEmpresa } from "@/componentes/empresas/FormularioPerfilEmpresa";
import type { PerfilEmpresa } from "@/funcionalidades/empresas/esquemas/perfil-empresa.schema";
import { consultarSesion } from "@/servicios/autenticacion.service";
import { consultarPerfilEmpresa } from "@/servicios/empresas.service";
import { ErrorApi } from "@/servicios/expertos.service";

function rutaSegunRol(rol: string): string {
  if (rol === "administrador") return "/admin";
  if (rol === "experto") return "/expertos/perfil";
  return "/";
}

export function PanelEmpresa() {
  const router = useRouter();
  const [perfil, setPerfil] = useState<PerfilEmpresa | null>(null);
  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;

    async function cargarPerfil() {
      try {
        const usuario = await consultarSesion();
        if (usuario.rol !== "empresa") {
          router.replace(rutaSegunRol(usuario.rol));
          return;
        }
        const datos = await consultarPerfilEmpresa();
        if (vigente) setPerfil(datos);
      } catch (error: unknown) {
        if (!vigente) return;
        if (error instanceof ErrorApi && error.estadoHttp === 401) {
          router.replace("/acceso");
          return;
        }
        setError(
          error instanceof ErrorApi
            ? error.message
            : "No se pudo cargar el espacio de empresa.",
        );
      } finally {
        if (vigente) setCargando(false);
      }
    }

    void cargarPerfil();
    return () => {
      vigente = false;
    };
  }, [router]);

  if (cargando) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16 text-slate-600" aria-live="polite">
        Cargando tu espacio empresarial...
      </main>
    );
  }

  if (error || !perfil) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <p className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800" role="alert">
          {error ?? "No se pudo cargar el perfil de empresa."}
        </p>
        <button
          className="mt-5 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700"
          onClick={() => router.refresh()}
          type="button"
        >
          <RefreshCw aria-hidden="true" size={18} /><span className="max-lg:sr-only">Volver a cargar</span>
        </button>
      </main>
    );
  }

  function perfilCompletado(nuevoPerfil: PerfilEmpresa) {
    setPerfil(nuevoPerfil);
    setEditando(false);
    setError(null);
  }

  if (!perfil.perfil_completo || editando) {
    return (
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <FormularioPerfilEmpresa
          perfilInicial={perfil}
          onCompletado={perfilCompletado}
        />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold text-brand-amber">Espacio empresarial</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em] text-slate-950">
          Bienvenido a tu plataforma
        </h1>
        <p className="mt-4 leading-7 text-slate-600">
          Tu perfil está completo. Ya puedes publicar una o varias necesidades
          técnicas; cada una tendrá sus propios requisitos y seguimiento.
        </p>
      </header>

      <section className="mt-8 rounded-2xl bg-brand-gray-50 p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-emerald-700">Perfil completo</p>
            <h2 className="mt-1 text-2xl font-semibold text-slate-950">
              {perfil.razon_social}
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {perfil.ciudad} · {perfil.sector}
            </p>
          </div>
          <button
            className="inline-flex items-center gap-2 rounded-lg border border-brand-amber bg-brand-white px-4 py-2 text-sm font-semibold text-brand-navy transition hover:bg-brand-gray-50"
            onClick={() => setEditando(true)}
            type="button"
          >
            <Pencil aria-hidden="true" size={18} /><span className="max-lg:sr-only">Editar datos</span>
          </button>
        </div>
      </section>

      <section className="mt-6 grid gap-5 rounded-2xl bg-brand-gray-50 p-6 text-brand-navy sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
        <div>
          <h2 className="text-2xl font-semibold">¿Qué reto técnico necesitas resolver?</h2>
          <p className="mt-2 max-w-2xl leading-6 text-slate-600">
            Describe el problema, los requisitos indispensables y el presupuesto.
            La búsqueda de expertos será presencial en {perfil.ciudad}.
          </p>
        </div>
        <Link
          className="inline-flex min-h-12 items-center justify-center rounded-lg border border-brand-amber bg-brand-navy px-5 font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy"
          href="/empresas/necesidades"
        >
          Publicar o ver necesidades
        </Link>
      </section>
    </main>
  );
}
