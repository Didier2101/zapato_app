const formatoDecimal = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 2,
});

export function mostrarNumero(valor: number): string {
  return formatoDecimal.format(valor);
}

export function formatoEntradaInicial(valor: number | string | null | undefined): string {
  return valor == null ? "" : mostrarNumero(Number(valor));
}

export function formatoEntrada(texto: string): string {
  const sinPuntos = texto.replace(/\./g, "");
  if (!/^\d*(?:,\d*)?$/.test(sinPuntos)) return texto;
  const [entero, decimal] = sinPuntos.split(",");
  const agrupado = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return decimal === undefined ? agrupado : `${agrupado},${decimal}`;
}

export function leerNumeroColombiano(valor: string): number {
  return Number(valor.replace(/\./g, "").replace(",", "."));
}
