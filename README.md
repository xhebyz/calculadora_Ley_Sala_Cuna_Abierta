# Sala Cuna Abierta

Aplicación ciudadana de @seba.araos para entender el boletín 14.782-13, simular el copago mensual y anual, comparar una hipótesis de tope y explorar referencias territoriales en Chile. SPA estática en React 19, TypeScript estricto, Vite y Tailwind CSS v4. Los componentes de UI siguen el modelo de código local de shadcn/ui, con primitivas Radix. React Hook Form administra el formulario, Zod valida entradas y datasets, Recharts muestra las series con alternativas textuales y KaTeX publica la fórmula.

## Instalación y comandos

Usa Node.js 22.12 o superior y la versión de pnpm indicada en `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm test
pnpm lint
pnpm build
pnpm preview
```

`pnpm format` aplica la configuración de Prettier. Las pruebas cubren el cálculo, los cortes del RSH, el tope del suplemento, el escenario hipotético, los códigos y fallbacks territoriales, la recuperación desde enlaces, la interacción del simulador y una revisión básica con axe.

## Cálculo y alcance jurídico

- Corte de revisión legislativa del 26 de noviembre de 2026. La ficha oficial registra la remisión del oficio al Ejecutivo. La aplicación incluye el enlace oficial. La lectura del archivo Word quedó pendiente debido a una respuesta 403 del servidor. Se mantienen separados el despacho del Congreso, la promulgación, la publicación y la vigencia.
- El modelo mensual preliminar coincide con la regla porcentual descrita en el artículo 21 del informe de Hacienda de la Cámara y el resumen ministerial publicado tras el despacho. El simulador omite la evaluación de elegibilidad, los requisitos complementarios y el eventual financiamiento de la matrícula. La matrícula completada se agrega como gasto familiar y se muestra también el costo bruto anual.
- El aporte configurable se aplica hasta cubrir el precio. Se redondea el suplemento al peso más cercano antes de calcular el saldo y se anualiza con 12 mensualidades iguales. El supuesto de tope del 20% usa la mensualidad como base y redondea el límite hacia abajo al peso entero.
- Los $376.000 se usan como estimación inicial atribuida a Dipres, pendiente de verificación documental. El dataset de aportes regionales comienza vacío. El precio se resuelve por comuna, región y país. Los importes territoriales suministrados requieren validación documental y el único período identificado en la serie es el de la proyección nacional 2027.
- El tramo RSH inicial es «Hasta 40%» y puede cambiarse manualmente. Las entradas admiten pesos enteros entre 0 y 1.000 millones.

## Actualizar los datos

- `src/data/legal-parameters.json` concentra tasas, cortes, techo, meses y estado del modelo. Antes de marcarlo como validado, contrasta el articulado despachado y la ley publicada, los transitorios, los decretos y las reglas de matrícula. Ajusta las funciones de dominio y pruebas si cambian las operaciones.
- `src/data/regional-contributions.json` admite filas con `region` (CUT de dos dígitos), `amount` (CLP) y `source` (URL del documento oficial).
- `src/data/market-prices.json` conserva nivel, código, nombre, precio, período, clase, estado y fuente. Usa `CL` para el país, CUT de dos dígitos para región y CUT de cinco dígitos para comuna. Usa `null` para período o fuente que falten.
- `src/data/sources.json` conserva vínculos institucionales y fechas ISO cuando existen. Revisa también los hitos y estado en el módulo legislativo al actualizar el corte.
- `src/data/regions.json` y `src/data/communes.json` se generaron desde la planilla CUT 2018 publicada por SUBDERE. Para regenerar los archivos, instala `xlrd` en un entorno Python y ejecuta `python scripts/import-cut.py /ruta/CUT_2018_v04.xls`. El importador comprueba que la versión usada incluya 16 regiones, 56 provincias y 346 comunas.

La lógica vive en `src/domain`, la validación de datos en `src/schemas`, las secciones en `src/features` y la UI compartida en `src/components`. El formulario comparte su estado con las secciones de fórmula y escenarios mediante React. No requiere un almacén global.

## Privacidad

Los cálculos se hacen en el navegador. El único dato persistido automáticamente es la preferencia de tema. El enlace compartible guarda sus parámetros en el fragmento URL, que queda fuera de la solicitud HTTP. La acción de WhatsApp entrega los datos seleccionados a ese servicio al abrir el enlace. Las fuentes y tipografías de la interfaz se cargan localmente, y el sitio prescinde de analítica y autenticación.

## Cloudflare Pages

1. Crea un proyecto de Pages y conecta el repositorio.
2. Selecciona **pnpm build** como comando y **dist** como directorio de salida. Usa Node 22 o superior.
3. Define `SITE_URL` como el origen público HTTPS, por ejemplo el dominio generado para tu proyecto. Copia `.env.example` a `.env.local` para reproducirlo en local.
4. El build genera canonical, Open Graph y Twitter con imagen absoluta, JSON-LD, `robots.txt` y `sitemap.xml`. Sin `SITE_URL` conserva metadata básica y bloquea la indexación para evitar indexar previews. Revisa la imagen social y el sitemap en el dominio publicado.
5. Pages usa los archivos de `public` para la seguridad y el fallback SPA. Los assets con hash se almacenan en caché de forma inmutable.

Puedes validar una compilación local con un origen de prueba usando `SITE_URL=https://example.test/ pnpm build`.
