# Mi balance — versión 1.0.0

Aplicación web personal en pesos chilenos, preparada para GitHub Pages y la pantalla de inicio del iPhone. No necesita compilación, paquetes externos ni acceso al banco.

## Publicar

1. Crea un repositorio nuevo en GitHub, por ejemplo `mi-balance`. No lo mezcles con Pastro. Si usas Pages público, el código de esta app será visible, pero no tus movimientos almacenados en el teléfono.
2. Descomprime el ZIP. Sube los archivos de la carpeta raíz (incluidos index.html, styles.css, app.js, model.js, manifest.webmanifest, sw.js y carpeta icons), conservando su estructura. No subas el ZIP como un único archivo.
3. En Settings → Pages, configura la publicación desde la rama main y carpeta raíz (/). Si la configuración del repositorio o plan no admite Pages, usa un repositorio apto para Pages.
4. Abre la dirección HTTPS de Pages que GitHub muestra. En iPhone, ábrela con Safari y usa Compartir → Agregar a pantalla de inicio. Abre la app desde su nuevo icono.
5. En Tarjetas, edita la tarjeta Banco de Chile: cupo, día de cierre y día de vencimiento reales (20 y 5 son ejemplos). Empieza con tus compras y obligaciones, o usa Ajustes → Cargar ejemplo para explorar datos ficticios y después bórralos.

## Alcance de esta versión

- Movimientos: ingresos y gastos, fecha, monto, categoría, medio de pago, edición y borrado.
- Crédito: cuotas enteras distribuidas por vencimiento sin perder pesos de redondeo; cuotas de 1 a 60; el costo total incluye intereses si corresponde. El primer vencimiento puede modificarse. La fecha de cierre/pago supone un ciclo mensual y no usa datos del banco.
- Facturación: por tarjeta y mes de vencimiento, permite sustituir la estimación por el total real de la cartola, registrar pagos (incluyendo parciales) y proyectar 12 meses. El exceso de un pago no se aplica automáticamente a otros ciclos: registra cada imputación según tu cartola. No confundir monto de deuda registrada con cupo bancario en tiempo real.
- Consumo: contabiliza cada compra por el total en su fecha original, también las compras en cuotas. Pagar la tarjeta no vuelve a contar ese consumo.
- Resultado mensual proyectado: ingresos registrados menos gastos directos, facturación correspondiente al mes y gastos fijos aún no registrados. Los saldos vencidos anteriores se presentan por separado; no se descuentan automáticamente. No es el saldo bancario, ni determina cuánto dinero conviene gastar.
- Flujo efectivo: ingresos menos gastos directos y pagos de tarjeta registrados en fecha real.
- Gastos hormiga: regla de hasta $10.000 en categorías elegidas, configurable; también marcación manual. El anual es un escenario ilustrativo, no una predicción.
- Planificación: presupuestos por categoría (repetidos mensualmente), gastos fijos estimados que se confirman manualmente y evolución de servicios, supermercado y bencina.
- Patrimonio: activos y deudas manuales; deuda de tarjeta calculada con los saldos de facturas/cuotas registrados. No sincroniza ni actualiza de forma automática valores de activos.
- Respaldo JSON, restauración y exportación CSV para Excel.

## Privacidad y almacenamiento — importante

GitHub Pages hospeda solamente archivos del programa. Los datos quedan en localStorage del navegador, asociados al origen del sitio y al dispositivo. La aplicación no los envía a GitHub, Banco de Chile u otro servidor. No tiene cuenta, autenticación, cifrado propio ni sincronización entre equipos. LocalStorage y archivos exportados pueden ser leídos por quien tenga acceso al dispositivo; no almacenes claves, PIN ni números de tarjeta completos. No subas respaldos reales a GitHub.

Antes de cambiar el teléfono, borrar datos de Safari o cambiar de dominio, exporta un respaldo JSON y guárdalo en un lugar privado. Restáuralo manualmente en el otro dispositivo. Las pruebas en Safari real/iOS y una sesión real de GitHub Pages siguen pendientes. Para uso multidispositivo productivo, recomendamos una base de datos privada con autenticación y reglas de acceso; no una hoja pública ni credenciales en el código.

La app guarda movimientos al editar/crear, y puede funcionar sin red después de cargar y almacenar los archivos de aplicación mediante service worker. La caché solo guarda los archivos web; los datos se guardan en el navegador. Inicia con datos ficticios para comprobar el funcionamiento antes de registrar información real.

## Pruebas locales

Desde esta carpeta, ejecuta `python -m http.server 8000` y abre http://localhost:8000. Ejecuta `node test/model.test.js` para verificar los cálculos. No subas respaldos al repositorio. En actualizaciones, cambia la versión CACHE en sw.js para renovar la caché.

## Próxima versión

Autenticación, sincronización segura (por ejemplo, un servicio de base de datos privado con control de acceso), respaldo automático y avisos de vencimiento. No se incluyen en esta primera entrega.
