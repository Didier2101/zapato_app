"use client";

import { Camera, Check, Upload, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { PerfilExperto } from "@/funcionalidades/expertos/esquemas/perfil-experto.schema";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { subirFotoExperto, urlFotoExperto } from "@/servicios/perfil-experto.service";
import { ErrorApi } from "@/servicios/expertos.service";

const tiposFotoPermitidos = ["image/jpeg", "image/png", "image/webp"];

export function FotoPerfilExperto({ perfil, onActualizar }: {
  perfil: PerfilExperto;
  onActualizar: (perfil: PerfilExperto) => void;
}) {
  const [archivo, setArchivo] = useState<File | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);
  const [popoverAbierto, setPopoverAbierto] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [version, setVersion] = useState(0);
  const [errorFoto, setErrorFoto] = useState(false);
  const contenedorPopover = useRef<HTMLDivElement>(null);
  const entradaArchivo = useRef<HTMLInputElement>(null);
  const botonSubir = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!vistaPrevia) return;
    return () => URL.revokeObjectURL(vistaPrevia);
  }, [vistaPrevia]);

  useEffect(() => {
    if (!popoverAbierto) return;

    function cerrarAlHacerClickFuera(evento: PointerEvent) {
      if (evento.target instanceof Node && !contenedorPopover.current?.contains(evento.target)) {
        setPopoverAbierto(false);
      }
    }

    function cerrarConEscape(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        setPopoverAbierto(false);
      }
    }

    document.addEventListener("pointerdown", cerrarAlHacerClickFuera);
    document.addEventListener("keydown", cerrarConEscape);
    botonSubir.current?.focus();
    return () => {
      document.removeEventListener("pointerdown", cerrarAlHacerClickFuera);
      document.removeEventListener("keydown", cerrarConEscape);
    };
  }, [popoverAbierto]);

  function seleccionarArchivo(evento: ChangeEvent<HTMLInputElement>) {
    const seleccionado = evento.target.files?.[0] ?? null;
    evento.currentTarget.value = "";
    if (!seleccionado) return;
    if (!tiposFotoPermitidos.includes(seleccionado.type) || seleccionado.size === 0 || seleccionado.size > 5 * 1024 * 1024) {
      toast.error("Selecciona una imagen JPEG, PNG o WebP de máximo 5 MB.");
      return;
    }
    setArchivo(seleccionado);
    setVistaPrevia(URL.createObjectURL(seleccionado));
  }

  function cancelarCambio() {
    setArchivo(null);
    setVistaPrevia(null);
    setPopoverAbierto(false);
  }

  async function guardarFoto() {
    if (!archivo) return;
    setCargando(true);
    try {
      onActualizar(await subirFotoExperto(archivo));
      setVersion(Date.now());
      setErrorFoto(false);
      setArchivo(null);
      setVistaPrevia(null);
      setPopoverAbierto(false);
      toast.success("Tu foto se guardó correctamente.");
    } catch (error: unknown) {
      toast.error(error instanceof ErrorApi ? error.message : "No se pudo guardar la foto.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <section className="rounded-xl bg-brand-gray-50 p-4" aria-labelledby="foto-perfil-titulo">
      <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <div className="relative shrink-0" ref={contenedorPopover}>
          {perfil.tiene_foto && !errorFoto ? (
            /* La API protegida debe recibir la cookie directamente, sin optimizador compartido. */
            // eslint-disable-next-line @next/next/no-img-element
            <img alt="Tu foto de perfil" className="h-24 w-24 rounded-full object-cover sm:h-32 sm:w-32" onError={() => setErrorFoto(true)} src={`${urlFotoExperto()}?v=${version}`} />
          ) : (
            <span className="grid h-24 w-24 place-items-center rounded-full bg-brand-white text-brand-navy sm:h-32 sm:w-32"><Camera aria-hidden="true" size={40} /></span>
          )}
          <button
            aria-controls="popover-foto-perfil"
            aria-expanded={popoverAbierto}
            aria-haspopup="dialog"
            aria-label={popoverAbierto ? "Cerrar edición de foto" : "Editar foto de perfil"}
            className="absolute -bottom-1 -right-1 z-10 grid h-10 w-10 place-items-center rounded-full border-2 border-brand-white bg-brand-navy text-brand-white shadow-sm transition hover:bg-brand-amber hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber"
            onClick={() => setPopoverAbierto((abierto) => !abierto)}
            type="button"
          >
            <Camera aria-hidden="true" size={18} />
          </button>

          {popoverAbierto && (
            <div
              aria-labelledby="popover-foto-perfil-titulo"
              className="absolute left-1/2 top-full z-30 mt-3 w-[min(22rem,calc(100vw-2rem))] -translate-x-1/2 rounded-2xl border border-slate-200 bg-white p-4 text-brand-navy shadow-2xl sm:left-0 sm:translate-x-0 sm:p-5"
              id="popover-foto-perfil"
              role="dialog"
            >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold" id="popover-foto-perfil-titulo">Cambiar foto de perfil</h3>
                    <p className="mt-1 text-xs text-slate-600">
                      {vistaPrevia ? "Vista previa de la nueva foto" : perfil.tiene_foto ? "Foto actual" : "Aún no tienes una foto"}
                    </p>
                  </div>
                  <button
                    aria-label="Cerrar edición de foto"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
                    onClick={() => setPopoverAbierto(false)}
                    type="button"
                  >
                    <X aria-hidden="true" size={18} />
                  </button>
                </div>

                <div className="mt-4 flex min-h-40 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
                  {vistaPrevia ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt="Vista previa de la foto seleccionada" className="h-40 w-40 rounded-xl object-cover" src={vistaPrevia} />
                  ) : perfil.tiene_foto && !errorFoto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img alt="Foto de perfil actual" className="h-40 w-40 rounded-xl object-cover" src={`${urlFotoExperto()}?v=${version}`} />
                  ) : (
                    <Camera aria-hidden="true" className="text-slate-400" size={42} />
                  )}
                </div>

                <input
                  accept="image/jpeg,image/png,image/webp"
                  aria-label="Seleccionar foto de perfil"
                  className="sr-only"
                  onChange={seleccionarArchivo}
                  ref={entradaArchivo}
                  type="file"
                />
                <p className="mt-3 break-all text-center text-xs text-slate-600">
                  {archivo?.name ?? "JPEG, PNG o WebP · Máximo 5 MB"}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <button
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-white px-3 text-sm font-semibold text-brand-navy transition hover:bg-brand-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber disabled:cursor-wait disabled:opacity-50"
                    onClick={() => entradaArchivo.current?.click()}
                    ref={botonSubir}
                    disabled={cargando}
                    type="button"
                  >
                    <Upload aria-hidden="true" size={16} />
                    {archivo ? "Cambiar" : "Subir foto"}
                  </button>
                  <button
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-3 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={!archivo || cargando}
                    onClick={() => void guardarFoto()}
                    type="button"
                  >
                    <Check aria-hidden="true" size={16} />
                    {cargando ? "Guardando..." : "Guardar"}
                  </button>
                </div>
                {archivo && (
                  <button
                    className="mt-3 min-h-10 w-full rounded-lg px-3 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                    disabled={cargando}
                    onClick={cancelarCambio}
                    type="button"
                  >
                    Cancelar cambio
                  </button>
                )}
            </div>
          )}
        </div>
        <div className="min-w-0">
          <h2 id="foto-perfil-titulo" className="font-semibold text-brand-navy">Foto de perfil *</h2>
          <p className="mt-1 text-sm text-brand-navy">Obligatoria para enviar a revisión. Es privada y no se muestra a empresas.</p>
          <p className="mt-1 text-sm text-brand-navy">Usa una foto con fondo blanco, traje actual y una presentación profesional.</p>
          {errorFoto && <p role="alert" className="mt-1 text-sm text-brand-navy">No se pudo cargar tu foto. Inténtalo de nuevo más tarde.</p>}
          {perfil.correo.endsWith("@example.test") && (
            <p className="mt-1 text-xs text-brand-navy">En perfiles demo, la imagen es ilustrativa y no representa al experto ficticio.</p>
          )}
        </div>
      </div>
    </section>
  );
}
