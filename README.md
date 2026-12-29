# Mi balance 1.1.1 — actualización de la aplicación

Aplicación web personal en CLP, conectada al proyecto Supabase mi-balance.
Mantiene las secciones de la versión 1.0 y añade acceso por cuenta, datos en la
nube, sueldo asignado a un mes presupuestario, cambio de contraseña y
recuperación de acceso mediante código por correo electrónico.

## Antes de actualizar

1. Desde la versión 1.0, en el dispositivo y dirección donde guardaste tus
   movimientos: Ajustes → Exportar respaldo JSON. Guárdalo en un lugar privado.
   No lo subas a GitHub. Si tienes datos en varios dispositivos, exporta cada
   respaldo por separado; la restauración sustituye, no combina, los datos.
2. En Supabase → proyecto mi-balance → Authentication → Users, crea un usuario
   para cada persona (Add user → Create new user). Usa correos diferentes y
   contraseñas fuertes distintas. Confirma el correo si la interfaz ofrece la
   opción y sabes que pertenece a esa persona.
3. En Authentication → Sign In / Providers, deja Email habilitado y desactiva
   el registro público de nuevos usuarios (Allow new users to sign up). No
   habilites acceso anónimo. No compartas claves ni contraseñas.

## Publicar con GitHub y Cloudflare

Este ZIP es una actualización de la instalación existente de Mi Balance 1.0.
Incluye los cinco archivos modificados y este README, todos en la raíz.
No elimines manifest.webmanifest, icons/, .gitignore ni .nojekyll.
No es necesario modificar el comando de compilación o despliegue de Cloudflare.

1. Abre el repositorio privado FParga97/mi-balance y su rama main.
2. Add file → Upload files. Selecciona individualmente los seis archivos del ZIP
   descomprimido. Deben sobreescribir archivos homónimos en la raíz.
3. Commit changes, por ejemplo: "Mi Balance 1.1.1 - seguridad de la cuenta".
4. En Cloudflare → Workers & Pages → mi-balance → Deployments, verifica el
   despliegue automático desde main. Espera Ready y que el despliegue esté activo.
5. Abre la URL habitual de la aplicación. Debe aparecer el inicio de sesión.
   Si aún ves 1.0, recarga la página y vuelve a abrirla.

## Primera prueba (sin datos personales)

Inicia sesión con tu usuario. Registra un gasto ficticio de $123. Comprueba
que figura como Sincronizado y vuelve a abrir la app en otro dispositivo con
tu cuenta. Cierra sesión y entra con la segunda cuenta: el gasto no debe
aparecer. Cierra sesión y vuelve a entrar con la primera cuenta: debe aparecer.
Elimina el movimiento ficticio. Reinicia la prueba si no aparece la versión 1.1.

## Restauración de tu información anterior

Una vez validado lo anterior, entra con tu propia cuenta y ve a Ajustes →
Restaurar respaldo. Selecciona el JSON que exportaste desde 1.0 y comprueba
el correo de destino en la confirmación. La versión 1.1 no lee ni importa
automáticamente el almacenamiento anterior. Los datos de cada usuario se
guardan bajo su identificador Supabase. Restaurar un respaldo REEMPLAZA todos
los datos de la cuenta activa; no combina respaldos. Después de comprobar la
restauración y guardar otro respaldo, puedes borrar los datos locales antiguos
del sitio desde el navegador (esto también cierra la sesión y limpia cachés).

## Sueldo y mes presupuestario

Plan → Sueldo mensual: registra el sueldo líquido estimado, el primer mes a
financiar y, opcionalmente, feriados/días no hábiles en formato AAAA-MM-DD
(uno por línea). La app estima el último día hábil del mes anterior,
excluyendo sábados, domingos y las fechas indicadas manualmente. No consulta
un calendario oficial ni genera movimientos automáticamente. Cuando recibas el
depósito, selecciona Registrar y confirma fecha y monto reales.

Ejemplo: sueldo del 31/12/2026, $1.000.000, para enero de 2027:
- Fecha real: 31/12/2026, visible en Movimientos y Flujo efectivo de diciembre.
- Mes presupuestario: 2027-01, visible en la proyección de enero.
- El sueldo previsto no se suma al sueldo confirmado del mismo mes.
- Los ingresos de respaldo 1.0 mantienen el mes de su fecha, salvo que el
  usuario edite explícitamente el mes presupuestario.

## Seguridad y sincronización

El inicio de sesión emplea Supabase Auth y la app utiliza la API pública con el
token del usuario. La base aplica RLS: lectura, inserción y edición únicamente
de su propia fila; el propietario/revisión no se puede alterar desde el cliente.
La clave publishable es pública por diseño; no contiene la contraseña de la
base ni una clave service_role. El programa no necesita conexión bancaria.

Los movimientos reales residen en Supabase y se mantienen en memoria mientras
la sesión está abierta; no se guardan en localStorage en la versión 1.1.
Las credenciales de sesión se guardan temporalmente en sessionStorage, no la
contraseña ni los movimientos. Cierra sesión al usar un equipo compartido.
El administrador del proyecto Supabase tiene acceso administrativo a la base.
Los usuarios normales, desde la app, no pueden consultar datos de la otra cuenta.
Los archivos exportados no están cifrados. No almacenes PIN ni números completos
de tarjetas.

Se requiere internet para guardar. La app muestra "Sincronizado" cuando la API
confirma un guardado y refresca al regresar a la ventana y cada minuto.
Si otro dispositivo cambia la misma cuenta mientras estás editando, el guardado
se detiene para prevenir sobrescritura: conserva o vuelve a registrar los
cambios tras cerrar el formulario y pulsar Actualizar. El guardado no confirmado
no se considera registrado. No hay combinación automática de cambios.
No hay modo de edición sin conexión.

## Cambio de contraseña y recuperación por correo

### Cambio de contraseña (funciona sin configurar SMTP)

1. Inicia sesión con tu propia cuenta y ve a Ajustes → Mi cuenta → Cambiar
   contraseña.
2. Ingresa la contraseña actual y una nueva de 12 caracteres como mínimo.
   Repítela para confirmarla.
3. Al guardar, la app verifica la contraseña actual con Supabase y actualiza
   únicamente la contraseña de la cuenta activa. Se cierra la sesión en el
   dispositivo y se solicita a Supabase revocar las sesiones de todos los
   dispositivos. Los tokens de acceso ya emitidos pueden seguir válidos
   hasta su vencimiento. Vuelve a iniciar sesión con la nueva contraseña.
4. Los movimientos, tarjetas, presupuestos y patrimonio siguen intactos.

### Recuperación (requiere configuración adicional)

Implementada mediante un código, no un enlace. No necesitas crear una página
de devolución ni cambiar las URL de redirección de Auth. Solo se genera una
sesión temporal tras verificar el código de recuperación; la aplicación no
carga datos financieros durante el restablecimiento.

**Importante:** el correo predeterminado de Supabase solo envía correo a los
miembros autorizados del equipo del proyecto y tiene límites estrictos. Para
que tu pareja reciba códigos sin ser administradora del proyecto, configura
SMTP personalizado (Authentication → Emails → SMTP Settings; el nombre del
menú puede variar). Usa un servicio de correo o buzón dedicado con credenciales
SMTP y remitente autorizado. No subas esas credenciales al repositorio, no las
escribas en el código y no compartas las contraseñas por chat. Configura y
prueba el correo en el panel de Supabase. No agregues a tu pareja al equipo
administrativo solo para habilitar el correo.

En Authentication → Emails → Reset password (plantilla de recuperación), guarda
primero una copia de la plantilla vigente. Después reemplaza el asunto y el cuerpo
por lo siguiente (sin añadir enlace de acceso; el código se pega en la app):

Asunto: Mi Balance | Código de recuperación

```html
<h2>Recupera tu acceso a Mi Balance</h2>
<p>Se solicitó restablecer la contraseña de tu cuenta.</p>
<p>Tu código de verificación es:</p>
<p style="font-size:28px;font-weight:bold;letter-spacing:4px;">{{ .Token }}</p>
<p>Ingresa este código en Mi Balance. No lo compartas con nadie.</p>
<p>Si no solicitaste este cambio, ignora este correo.</p>
```

Guarda la plantilla. En la app, cierra sesión → Olvidé mi contraseña →
ingresa el correo de tu propia cuenta → Enviar código → copia el código del
correo e ingresa la nueva contraseña dos veces. Es un código de un solo uso.
Si no llega, revisa correo no deseado, los límites de envío y el servicio SMTP.
Si el código expira, vuelve al inicio y solicita otro. Tras recuperar el
acceso, inicia sesión con la nueva contraseña. Si una respuesta de red se
pierde después de guardar, prueba la nueva contraseña antes de volver a solicitar
un código.

Documentación oficial:
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/auth/auth-email-templates
- https://supabase.com/docs/guides/auth/password-security


## Verificación

Cálculos existentes y nueva lógica de sueldo verificados con Node; cliente
verificado mediante una API simulada para acceso, guardado, separación de
sesiones, cierre y conflicto de revisión. RLS y permisos del proyecto real
verificados: no hay lectura anónima, el usuario autenticado solo puede modificar
el payload de su fila. Las pruebas de la versión 1.1.1 simulan adicionalmente la contraseña actual
incorrecta, confirmación distinta, recuperación con código incorrecto,
cambio individual sin tocar la otra cuenta, cierre y acceso con contraseña
nueva. Las pruebas de autenticación real, entrega de correo SMTP, Safari/iPhone
y despliegue Cloudflare deben completarse tras crear ambas cuentas. No se
cambió la configuración del proyecto Supabase ni se enviaron correos reales
durante la preparación de esta actualización.
