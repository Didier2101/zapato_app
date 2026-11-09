"use client";

import type { ChangeEvent } from "react";
import { formatoEntrada } from "@/funcionalidades/comercial/formato-numero";

export function EntradaDecimal({
  value,
  onChange,
  className,
  required,
  disabled,
}: {
  value: string;
  onChange: (valor: string) => void;
  className: string;
  required?: boolean;
  disabled?: boolean;
}) {
  function cambiar(evento: ChangeEvent<HTMLInputElement>) {
    const entrada = evento.currentTarget;
    let texto = entrada.value;
    let posicion = entrada.selectionStart ?? texto.length;
    const tipo = (evento.nativeEvent as InputEvent).inputType;
    if (
      tipo === "deleteContentBackward" && posicion > 0 &&
      value[posicion] === "." &&
      value.slice(0, posicion) + value.slice(posicion + 1) === texto
    ) {
      texto = texto.slice(0, posicion - 1) + texto.slice(posicion);
      posicion--;
    } else if (
      tipo === "deleteContentForward" && posicion < texto.length &&
      value[posicion] === "." &&
      value.slice(0, posicion) + value.slice(posicion + 1) === texto
    ) {
      texto = texto.slice(0, posicion) + texto.slice(posicion + 1);
    }
    const longitudAnterior = texto.slice(0, posicion).replace(/\./g, "").length;
    const formateado = formatoEntrada(texto);
    onChange(formateado);
    let indice = 0;
    let caracteres = 0;
    while (indice < formateado.length && caracteres < longitudAnterior) {
      if (formateado[indice] !== ".") caracteres++;
      indice++;
    }
    requestAnimationFrame(() => {
      if (document.activeElement === entrada) entrada.setSelectionRange(indice, indice);
    });
  }

  return (
    <input
      className={className}
      disabled={disabled}
      inputMode="decimal"
      onChange={cambiar}
      pattern={"[0-9]{1,3}(\\.[0-9]{3})*(,[0-9]{1,2})?"}
      required={required}
      title="Usa punto para miles y coma para hasta dos decimales, por ejemplo 1.250.000,34."
      type="text"
      value={value}
    />
  );
}
