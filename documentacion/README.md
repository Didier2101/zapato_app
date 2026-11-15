# Documentación del frontend

Aplicación web en Next.js App Router, React y TypeScript. `app/` se reserva para el enrutamiento y los archivos especiales de Next.js (`page.tsx`, `layout.tsx`, `loading.tsx`, etc.). Los componentes, servicios, hooks y utilidades viven en `src/`.

## Desarrollo

Desde `frontend/`:

```bash
npm install
npm run dev
```

El sitio queda disponible en `http://localhost:3000`. Las verificaciones disponibles son `npm run lint` y `npm run build`.

## Estructura y responsabilidades

- `app/`: define URLs y layouts; cada página delega el contenido a `src/`.
- `src/componentes`: componentes reutilizables y composición visual.
- `src/servicios`: cliente HTTP y comunicación con el backend.
- `src/ganchos`: estado compartido y comportamiento interactivo reutilizable.
- `src/tipos`: contratos TypeScript alineados con las respuestas de la API.
- `src/utilidades`: funciones puras transversales.
- `src/estilos`: estilos globales.

El alias `@/` apunta a `src/`. Por ejemplo, `app/empresas/page.tsx` importa la vista desde `@/componentes/...`.

## Rutas iniciales

| URL | Uso |
|---|---|
| `/` | Portada y selección de tipo de usuario |
| `/para-empresas` | Información pública para empresas, especialidades y proceso de recomendación |
| `/para-expertos` | Información pública para especialistas |
| `/nosotros` | Presentación y propósito de la plataforma |
| `/trabaja-con-nosotros` | Opciones para participar como empresa o especialista |
| `/expertos` | Entrada al módulo de expertos |
| `/expertos/registro` | Registro técnico |
| `/expertos/perfil` | Perfil profesional, datos y documentos |
| `/expertos/perfil/datos` | Lectura privada de datos personales y profesionales |
| `/expertos/perfil/editar` | Edición del expediente cuando está habilitada |
| `/expertos/servicios` | Tarifas y disponibilidad semanal |
| `/expertos/servicios/agenda` | Oportunidades con interés empresarial pendiente |
| `/expertos/cuenta` | Contraseña, correo y solicitud de desactivación |
| `/confirmar-correo` | Confirmación del nuevo correo mediante enlace |
| `/verificar-registro` | Confirmación del correo de un nuevo experto |
| `/reenviar-confirmacion` | Solicitar otro enlace de registro |
| `/empresas` | Espacio empresarial; solicita completar el perfil cuando está pendiente |
| `/empresas/registro` | Acceso al formulario público de cuenta empresarial |
| `/empresas/necesidades` | Gestión de necesidades |
| `/empresas/necesidades/nueva` | Publicación de una nueva necesidad |
| `/empresas/necesidades/[id]` | Detalle de una necesidad |
| `/empresas/coincidencias` | Recomendaciones anónimas |
| `/admin` | Área inicial de administración |
| `/admin/necesidades` | Necesidades empresariales y coincidencias anónimas para revisar |
| `/admin/revisiones` | Estructura de la cola de revisión de expertos |
| `/admin/solicitudes-desactivacion` | Revisión de solicitudes de desactivación |
| `/acceso` | Acceso a cuenta |

La empresa crea su cuenta con correo y contraseña y entra a su panel `/empresas/{usuario_id}`. En `/empresas/{usuario_id}/mi-empresa` completa o actualiza los datos legales, sector, ciudad y contacto; si sale antes de terminar, al volver encuentra el perfil pendiente. El espacio de necesidades muestra el listado; la página de publicación contiene el formulario y el detalle concentra las opciones anónimas y los controles para editar, desactivar o reactivar. La edición recalcula candidatos y requiere cancelar primero cualquier selección. Desactivar conserva la necesidad y su historial; no se borra permanentemente. La empresa puede crear varias necesidades, indicando fecha, duración en horas o días consecutivos, horario y presupuesto total opcional. En Servicios y agenda, el experto registra tarifas por hora y/o día y marca los días de la semana en que puede atender; esa disponibilidad se repite semanalmente y puede editarse. Para cada necesidad la empresa puede consultar hasta tres perfiles anónimos con tarifa total estimada y elegir uno. La elección registra su interés, pero no revela identidades ni crea un acuerdo. La publicación es presencial y usa la ciudad registrada para filtrar candidatos. La dirección y el contacto son privados.

El detalle empresarial presenta primero la necesidad publicada. Debajo muestra cada perfil anónimo con sus motivos de compatibilidad y, al final de cada perfil, el desglose de costos estimados.

El experto accede a su panel en `/expertos/{usuario_id}`, con enlaces a perfil, cuenta, oportunidades y capacitaciones. En su cuenta puede cambiar la contraseña, solicitar el cambio de correo y pedir la desactivación de la cuenta. Las funciones de pagos, facturas y valoraciones aún están pendientes.

El cambio de contraseña requiere la contraseña anterior y confirmación de la nueva; cierra todas las sesiones. Para cambiar el correo, se solicita la contraseña actual y se envía un enlace al nuevo correo, válido durante una hora. El experto debe tener iniciada su sesión para confirmarlo; el correo anterior no cambia antes de esa confirmación. Si inició sesión después de abrir el enlace, debe abrirlo nuevamente desde su correo. La solicitud de desactivación requiere seleccionar un motivo y, si se elige «Otro motivo», describirlo. Administración ve el motivo al revisarla; las solicitudes anteriores pueden no tenerlo. Al aprobarla se bloquea el acceso y se conservan los datos; no es una eliminación definitiva.

En **Servicios y agenda**, la primera pestaña permite cambiar tarifas y disponibilidad semanal. La agenda muestra las oportunidades compatibles en las que una empresa expresó interés, siempre como propuestas no confirmadas, y usa los mismos requisitos de habilitación y filtros que la lista de oportunidades. No muestra la dirección ni el contacto de la empresa; aún no existe una agenda de acuerdos o capacitaciones confirmadas.

Los campos de tarifas, presupuestos, rangos y porcentajes comerciales usan formato colombiano: punto para miles y coma para hasta dos decimales (por ejemplo, `1.250.000,34`). Los campos opcionales pueden quedar vacíos; los requeridos deben completarse. Los importes se envían a la API como valores numéricos sin los separadores de presentación.

Para desarrollo se puede iniciar Mailpit con `docker compose -f compose.mailpit.yml -p zapatero-mailpit up -d` desde la raíz del proyecto. Su bandeja está en `http://localhost:8025` y escucha SMTP en `localhost:1025`; ambos puertos están limitados a la máquina local. Mailpit captura correos de prueba y no es un servicio de envío real. Para habilitar el cambio de correo hay que configurar SMTP en el backend como se indica en su documentación y aplicar la migración `0018_cuenta_experto`.

Las portadas públicas usan una composición tipográfica sin fotografía. El proceso interactivo y el gráfico de afinidad son ejemplos explicativos; sus barras no representan resultados reales.

El inicio, las páginas informativas de expertos, nosotros y trabaja con nosotros, y las pantallas de cuenta comparten el sistema visual público. El registro y el acceso presentan el logo local y el eslogan de la plataforma. La misión y la visión se presentan en `/nosotros`.

La identidad de la plataforma es **Criterio Activo**. La paleta global se define en `app/global.css` mediante `brand-navy` (`#0F172A`), `brand-amber` (`#D97706`) y `brand-white` (`#FFFFFF`), disponible como utilidades Tailwind, por ejemplo `text-brand-navy` y `bg-brand-amber`. El logo y el favicon están en `public/logo.jpeg` y `public/favicon.jpeg`.

La tipografía global utiliza DM Sans para el texto y Space Grotesk para los encabezados, cargadas con `next/font/google`. Tailwind también ofrece `font-sans` y `font-display`; las fuentes se descargan durante la compilación y se sirven desde la aplicación.

El registro y el acceso usan un layout público sin pie de página: muestran la identidad de la plataforma y el formulario en dos paneles en escritorio. El registro incluye un selector compacto de tipo de cuenta. En pantallas pequeñas o cuando el contenido necesita más espacio, la página puede desplazarse para mantener visibles todos los campos y errores.

La aplicación cuenta con una página `not-found.tsx` para rutas o recursos no encontrados y un indicador reutilizable para cargas, también usado por `loading.tsx`. Las consultas de necesidades de administración y empresa y las de oportunidades, servicios y agenda del experto utilizan TanStack React Query. Cada área tiene su propio proveedor; los datos no se persisten y se eliminan de la caché cuando dejan de tener observadores. Las demás consultas y operaciones mantienen sus implementaciones actuales.

Los formularios de registro de empresa y experto usan React Hook Form y comparten los esquemas Zod estrictos de `src/funcionalidades/autenticacion/esquemas/registro.schema.ts`. Validan correo, contraseña de 12 a 128 caracteres, confirmación coincidente y consentimiento; la confirmación no se envía a la API. Las reglas de los datos enviados también se aplican antes de enviarlos a la API, que conserva su propia validación.

El registro del experto solicita correo, contraseña y consentimiento; exige confirmar el correo antes de iniciar sesión. Después, el aviso de perfil muestra los requisitos pendientes para enviarlo a revisión. El inicio de sesión usa una cookie HttpOnly gestionada por FastAPI y confirma el acceso con las notificaciones Criterio Activo; el layout `/admin` valida la sesión con el endpoint administrativo antes de renderizar sus páginas. La cola lista perfiles pendientes y permite aprobarlos o rechazarlos con motivo.

## Componentes visuales compartidos

- Usa `criterioActivoToast.success(mensaje)`, `criterioActivoToast.error(mensaje)` o `criterioActivoToast.info(mensaje)` desde `@/componentes/notificaciones/CriterioActivoToast`. Las notificaciones se muestran en el layout raíz y pueden cerrarse manualmente.
- Para confirmar una acción, importa `useCriterioActivoSwal` desde `@/componentes/notificaciones/CriterioActivoSwal` y espera `confirmar({ titulo, mensaje, confirmar? })`. Devuelve `true` solo si la persona confirma; cancelar o pulsar Escape devuelve `false`. El proveedor está instalado en el layout raíz.
- Las notificaciones animan su entrada y salida con Motion; el diálogo anima su entrada y conserva el comportamiento nativo de foco y Escape. Las animaciones respetan la preferencia del sistema para reducir el movimiento.
- Los marcos público, empresarial, profesional y administrativo usan Motion para una entrada discreta del contenido; el proceso empresarial anima los cambios de paso. La navegación y los controles usan iconos Lucide cuando ayudan a identificar acciones, conservando etiquetas accesibles.
- Lucide proporciona los iconos y Recharts los gráficos. El gráfico público de afinidad utiliza datos ilustrativos, no puntuaciones de expertos reales.

El comportamiento de acceso y sesión está documentado en [`autenticacion.md`](./autenticacion.md).

## Principios de implementación

- Mantener `page.tsx` como adaptador de ruta, no como contenedor de toda la lógica.
- Usar componentes de servidor por defecto; añadir `"use client"` solo cuando se requiera estado, eventos o APIs del navegador.
- Centralizar las llamadas HTTP en servicios y tipar sus entradas y respuestas.
- Dejar manejo de estado/carga/error en hooks cuando sea reutilizable, no duplicarlo en componentes.
- Representar el estado de cada flujo explícitamente; no fingir éxito ante errores de API.
- No renderizar información personal del experto en las vistas anónimas de coincidencias.
- Mantener en Zustand solo el paso actual del registro; React Hook Form administra los valores y nunca se persisten contraseñas en almacenamiento local.
- Validar los datos del registro en el navegador con Zod y volver a validarlos en la API con Pydantic.

Más detalles del flujo de navegación y la integración API: [`arquitectura.md`](./arquitectura.md).
El formulario conectado del experto está descrito en [`registro_experto.md`](./registro_experto.md).
# Perfil y cuenta de expertos

El enlace **Mi perfil** permite consultar información privada y documentos.
La edición existente está disponible para expedientes en
borrador o devueltos; la edición de perfiles aprobados con revisión de cambios
todavía no está implementada.

En **Mi cuenta**, el experto puede cambiar su contraseña, solicitar la
confirmación de un nuevo correo y enviar una solicitud de desactivación para
revisión administrativa. La desactivación no elimina los datos.
