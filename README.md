# OficonTyp · Cotizador contable

Cotizador de servicios contables, tributarios, parafiscales y jurídicos para Venezuela,
con honorarios en euros y conversión a bolívares por la tasa introducida manualmente.

## Desarrollo local

Requiere Node.js 22.12+ (o una versión LTS posterior compatible con Vite) y npm.

```sh
npm ci
npm run dev
```

Abre la URL indicada por Vite. No abras index.html con doble clic: se utilizan módulos y CSS compilado.

```sh
npm test
npm run build
npm run preview
```

Para ejecutar la prueba de navegador opcional, instala Chromium de Playwright con `npx playwright-core install chromium`
y ejecuta `npm run test:browser`. También puedes definir la variable `CHROMIUM_PATH` para usar un Chromium ya instalado.

## Estructura

```text
index.html                Interfaz semántica, sin scripts ni estilos incrustados
src/
  main.js                 Inicialización
  state.js                Estado y claves de almacenamiento local
  data/catalog.js          Servicios, áreas y parafiscales base
  styles/main.css          Tailwind local, estilos propios y reglas de impresión
  modules/
    actions.js            Acciones de los controles (sin JavaScript en HTML)
    events.js             Eventos de los formularios
    catalog.js            Catálogo, filtros, búsqueda y adición de servicios
    pricing.js            Precios, honorarios, moneda y totales
    quote.js              Renglones del presupuesto y su presentación
    quote-presentation.js Datos y etiquetas comunes del documento y las exportaciones
    parafiscales.js       Rubros adicionales
    firm.js               Firma y modos profesional/cliente
    tariffs.js            Validación y respaldo de tarifas
    history.js            Historial y estados de cotizaciones
    storage.js            Persistencia local
    exports.js            CSV, WhatsApp y copia de texto
    ui.js                 Modales y notificaciones
tests/                    Pruebas de cálculos, exportaciones y navegador
```

## Desplegar en Vercel

1. Sube estos archivos a la raíz del repositorio, reemplazando el antiguo
   `cotizador_contable_venezuela.html`. No subas `node_modules` ni `dist`.
2. Desde Vercel, importa el repositorio de GitHub y selecciona la rama de producción.
3. Usa el preset Vite, directorio raíz del repositorio, comando de instalación
   `npm ci`, comando de compilación `npm run build` y salida `dist`.
   `vercel.json` contiene los valores necesarios y redirige la antigua ruta HTML a la página principal.
4. Selecciona Node.js 22.x o una LTS posterior compatible. No se requieren variables de entorno, API ni servidor.
5. Comprueba el despliegue de previsualización antes de usarlo en producción.

## Interfaz de trabajo

- En escritorio, catálogo y presupuesto tienen desplazamiento independiente. El total y las acciones
  principales permanecen visibles mientras se edita la propuesta.
- En móvil y tablet, los accesos inferiores llevan a los parámetros, catálogo y presupuesto.
- La vista cliente y la impresión PDF presentan los datos de contacto disponibles, los servicios cotizados
  y únicamente los rubros parafiscales activos. Los importes por renglón se muestran en euros; los totales
  incluyen su equivalente en bolívares. No aparecen navegación ni controles internos.
- Las acciones secundarias se agrupan en Compartir / Exportar. El CSV conserva los importes individuales
  en ambas monedas. WhatsApp, copia de texto, CSV y PDF distinguen descuentos, recargos y anexos
  parafiscales separados del total principal.
- Los precios, las reglas de cotización, las claves de almacenamiento, los estados, la firma y el PIN
  siguen empleando los módulos existentes.

## Datos y alcance

- El catálogo incluye los 15 servicios originales y tres nuevos servicios laborales: prestaciones sociales y
  nóminas quincenales y mensuales (18 servicios en total). Sus tarifas son referencias editables.
- En prestaciones sociales, la cantidad del renglón representa el número de trabajadores a liquidar.
  En nóminas, representa el número de períodos cotizados; el número de trabajadores se configura en el cotizador.
- Se conservan las reglas de honorarios y los parafiscales; la presentación se organiza para el trabajo profesional.
- La tasa inicial del archivo original es ilustrativa; introduce la tasa BCV aplicable antes de emitir el presupuesto.
  La aplicación no consulta ni verifica tasas en internet.
- Firma, servicios personalizados, tarifas e historial se conservan en localStorage, con las mismas claves de antes.
  No se trasladan entre dominios, perfiles del navegador o diferentes equipos. Antes de cambiar el dominio, exporta
  las tarifas y conserva los datos anteriores; el respaldo JSON de tarifas no incluye historial ni firma.
- El modo cliente y su PIN evitan cambios accidentales en la interfaz, pero **no constituyen autenticación ni
  seguridad del servidor**. El modo cliente no es un enlace compartido ni sincroniza cotizaciones por internet.
- No se han introducido nuevas reglas fiscales. La aplicación no calcula impuestos legales ni sustituye validaciones contables.
- Dependencias de compilación instaladas por npm, con lockfile reproducible; Tailwind se compila localmente
  y no depende de un CDN al ejecutar la web.
