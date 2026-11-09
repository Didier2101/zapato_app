# Navegación e integración

## Dirección de dependencias

```text
app (rutas) -> componentes de página -> componentes reutilizables
componentes interactivos -> hooks -> servicios -> API FastAPI
```

Los componentes de presentación no deben implementar peticiones HTTP. Los servicios encapsulan URL, método, serialización y errores de transporte. Los hooks coordinan carga y mutaciones si varias vistas necesitan el mismo comportamiento. Los tipos compartidos del frontend describen las respuestas públicas, incluida la forma anonimizada de una coincidencia.

El frontend solo consume contratos públicos: UUID como cadenas, fechas ISO 8601, importes decimales serializados según el contrato de API y errores con un formato consistente. No se debe asumir que la página tiene permiso para ver campos sensibles por el solo hecho de recibir un identificador.

## Privacidad y estados

Las vistas de empresa reciben candidatos anonimizados hasta que el flujo de acuerdo autorice explícitamente la revelación. La interfaz nunca debe inferir ni reconstruir datos de identidad desde el UUID. Administración revisa primero las coincidencias; la empresa expresa interés sobre los perfiles presentados.

Mostrar estados de carga, vacío y error de forma diferenciada. Las mutaciones deben confirmar el resultado del backend y refrescar el estado a partir de la respuesta, no mostrar un cierre exitoso antes de persistirlo.

## Convenciones de rutas

Las carpetas de `app/` corresponden a segmentos de URL. Los nombres de archivos especiales se mantienen como requiere Next.js; los nombres de dominio, componentes y documentación se mantienen en español. Los layouts de cada rol comparten el marco de navegación sin mover lógica de negocio al enrutador.
