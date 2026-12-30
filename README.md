# Mi balance 1.2.1 — cuotas avanzadas, facturación y mínimo de contraseña

Actualización para la aplicación 1.1.1 o 1.2.0 ya conectada a Supabase. El mínimo de la app para cambio y recuperación de contraseña es 8 caracteres. Se mantiene la validación del servidor de Supabase y se recomiendan contraseñas únicas de 12 caracteres o más. Si Supabase tiene una política más estricta, prevalece esa política. No cambia las claves actuales. No requiere
cambios en Supabase, las cuentas, las políticas de acceso, el manifest, los
iconos ni los comandos de Cloudflare.

## Actualizar con GitHub y Cloudflare

1. Cada usuario debe guardar su propio respaldo JSON privado desde Ajustes
   → Exportar respaldo JSON. No subir los respaldos a GitHub.
2. Cierra Mi Balance en tus dispositivos y los de tu pareja antes de actualizar.
   En GitHub, abre FParga97/mi-balance, rama main, y Add file → Upload files.
3. Descomprime el ZIP. Sube los seis archivos de la raíz (app.js, model.js,
   index.html, styles.css, sw.js, README.md) para reemplazar los homónimos.
   No elimines los demás archivos. No subas el ZIP ni su carpeta contenedora.
4. Commit changes: “Mi Balance 1.2.1 - cuotas y facturación”.
5. Cloudflare → Workers & Pages → mi-balance → Deployments: espera Ready.
6. Recarga con Ctrl+F5 y cierra/reabre la app instalada en el teléfono. En
   Ajustes debe aparecer 1.2.1. Todos los dispositivos deben estar actualizados
   antes de editar cuotas; una versión anterior no lee el nuevo calendario.
   No restaures un respaldo para actualizar: los datos en Supabase se conservan.

## Compra existente con cuotas avanzadas

Tarjetas → + Compra. Ingresa fecha original, descripción, costo total (incluye
intereses si corresponden), cuotas totales, cuotas ya pagadas antes de usar
Mi Balance y mes de pago de la próxima cuota pendiente. Si todas están pagadas,
ingresa el mes de pago de la última cuota. La fecha de la primera cuota se
deduce del mes informado y del número ya pagado.

Ejemplo: $1.200.000, 12 cuotas, 5 pagadas antes de registrar, próximo
vencimiento enero 2027: quedan 7 cuotas de $100.000 desde 6/12. Se conserva el
valor de la compra en su fecha histórica; NO se crean pagos de efectivo
ficticios. No marques como pagadas antes del registro las cuotas que ya tienen
pagos o facturación real asociados en la app. Si ya se registraron pagos,
consulta los ciclos y mantenlos como pagos reales.

## Cambiar fechas de facturación y ver el historial

En Tarjetas, selecciona el vencimiento estimado o abre una compra en
“Compras en cuotas”. Pulsa Mover junto a una cuota; selecciona el nuevo mes
de cierre (facturación) y el alcance: esta cuota y las siguientes, o solo
esta. La app calcula el mes de pago utilizando los días de cierre y pago
configurados en la tarjeta. Si el pago ocurre en el mes siguiente al cierre,
por ejemplo cierre enero y pago febrero, mover el cierre a febrero desplaza
el pago a marzo. Verifica las fechas reales de tu cartola.

El calendario corregido mantiene el importe, fecha original, identificación
y numeración de cada cuota. Las proyecciones, los montos estimados por pagar
y el patrimonio se calculan con el calendario vigente. Al abrir la compra,
puedes revisar meses originales, meses actuales e historial de ajustes.
Solo se permiten calendarios no decrecientes (dos cuotas pueden coincidir
en el mismo mes). Los ciclos con pagos registrados no se pueden mover sin
revisar los pagos. Los estados de cuenta reales confirmados no se cambian
automáticamente: revisa y corrige el monto real si corresponde. El estado
de pago posterior al registro es del ciclo completo de la tarjeta (no una
asignación exacta de pagos parciales a cada compra).

## Prueba recomendada

Registra una compra ficticia de $1.200.000 en 12 cuotas con 5 pagadas y
comprueba que solo $700.000 se agreguen a la deuda. Mueve la cuota 6/12 y
las siguientes un mes: el saldo total no aumenta, el calendario cambia
y el historial muestra el ajuste. Comprueba la sincronización en el teléfono
y elimina la compra de prueba (no hace falta registrar pagos ficticios).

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
2. Ingresa la contraseña actual y una nueva de 8 caracteres como mínimo.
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
