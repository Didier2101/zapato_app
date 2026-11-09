import { z } from "zod";

export const motivosDesactivacion = {
  no_necesito_servicio: "Ya no necesito el servicio",
  falta_oportunidades: "No encuentro oportunidades adecuadas",
  dificultad_uso: "Tengo dificultades para usar la plataforma",
  privacidad: "Me preocupan la privacidad o mis datos",
  otro: "Otro motivo",
} as const;

export const esquemaMotivoDesactivacion = z.enum([
  "no_necesito_servicio",
  "falta_oportunidades",
  "dificultad_uso",
  "privacidad",
  "otro",
]);

export type MotivoDesactivacion = z.infer<typeof esquemaMotivoDesactivacion>;
