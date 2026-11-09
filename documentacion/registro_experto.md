# Registro de experto

En `/registro?rol=experto` se solicitan correo, contraseña y consentimiento.
Tras registrar la cuenta, el experto debe abrir el enlace enviado a su correo
y confirmarlo en `/verificar-registro` antes de iniciar sesión. El enlace es
de un solo uso y vence en una hora. En `/reenviar-confirmacion` puede solicitar
otro con el correo y la contraseña de su cuenta.

Al ingresar, el espacio del experto muestra los requisitos pendientes para
enviar su perfil a revisión. El aviso se actualiza al guardar datos o subir
documentos y utiliza los mismos requisitos que la API de envío. Una vez
completo, indica que el expediente puede enviarse a revisión.
El teléfono de contacto es obligatorio para enviar nuevos expedientes y solo
se muestra al experto y a administración.

El envío requiere SMTP configurado en el backend. Mailpit captura correos
localmente y no los entrega a destinatarios reales.
