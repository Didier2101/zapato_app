# Inicio de sesión y acceso administrativo

La ruta `/acceso` presenta el formulario validado con React Hook Form y Zod. El servicio de autenticación envía el correo y la contraseña a FastAPI con `credentials: "include"`. La respuesta describe el usuario y el rol; el token de sesión permanece en una cookie HttpOnly y no es accesible desde JavaScript.

En desarrollo, el acceso administrativo inicial usa `root@zapatero.local`.

Después del inicio de sesión se redirige según rol: `/empresas/{usuario_id}`, `/expertos/{usuario_id}` o `/admin`. Las demás rutas privadas de empresa y experto también incluyen el ID de usuario. Los enlaces anteriores se redirigen a la URL correspondiente de la sesión, para mantener compatibilidad.

`proxy.ts` (la convención actual de Next.js para middleware) consulta la sesión al backend con la cookie HttpOnly antes de permitir el acceso a las rutas privadas. Redirige las sesiones ausentes o expiradas al acceso, envía cada rol a su propia área y responde 403 si el ID de la URL no pertenece a la sesión. Ante un fallo de conexión o una respuesta inválida, responde 503 y no permite el acceso. Las rutas públicas de registro permanecen accesibles. El layout administrativo también verifica la sesión administrativa.

Al cerrar sesión desde cualquier espacio se solicita confirmación con CriterioActivoSwal. Si se cancela, la sesión permanece abierta.

El ID en la URL no es un secreto ni sustituye la autorización: FastAPI continúa verificando la sesión, el rol y la propiedad de los recursos en cada endpoint. No se debe compartir la URL si no se desea revelar el identificador. Los datos de usuario de React Query no se guardan de forma persistente.

El navegador debe recibir la cookie `zapatero_sesion` en el origen del frontend para que Proxy pueda validarla. Por defecto, el navegador usa `/api/v1` y Next.js reenvía esas peticiones al backend mediante `BACKEND_API_URL`, que también usa Proxy (por defecto `http://127.0.0.1:8001/api/v1`). Si se configura `NEXT_PUBLIC_API_URL` hacia otro origen, la cookie debe estar configurada para enviarse también al origen del frontend; de lo contrario, usa el proxy `/api/v1`. En el backend, `FRONTEND_ORIGIN` debe coincidir con el origen exacto del navegador y `SESSION_SECRET` debe ser un secreto privado persistente. En producción, HTTPS y `COOKIE_SECURE=true` son obligatorios.
