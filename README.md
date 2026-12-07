# ¿Atrajo o desplazó? El Banco del Bienestar y la banca privada en los municipios

Evaluación causal del Plan de Expansión del Banco del Bienestar. Entre 2019 y 2024 el banco pasó de
540 a 3,149 sucursales, casi todas abiertas de forma escalonada entre 2022 y 2024. ¿La primera
sucursal de un municipio atrajo o desplazó a la banca múltiple y a las entidades de ahorro y crédito
popular (SOCAP y SOFIPO)?

Proyecto de Andrés Álvarez Flores, Fernando Barba y Luis Islas (ITAM, otoño de 2026) para dos
materias: **Tópicos de Políticas Públicas II** y **Ciencia de Datos Aplicada II**.

**[Aplicación web](https://andresaf03.github.io/banco-bienestar/)** ·
**[Trabajo final (PDF)](entregables/renderizados/trabajo_final.pdf)** ·
**[Presentación de Políticas Públicas](entregables/renderizados/presentacion_ppii.pdf)** ·
**[Presentación de Ciencia de Datos](entregables/renderizados/presentacion_cdaii.pdf)**

![Trimestre de la primera sucursal del Banco del Bienestar por municipio](outputs/figuras/ppii_mapa_aperturas.png)

## Resultados principales

1. El banco sí llegó y bancarizó. La primera sucursal suma 2.00 sucursales por 10 mil adultos
   (ee 0.08) y 3,284 tarjetas de débito del banco por 10 mil adultos, sin tendencias previas.
2. No atrajo ni desplazó a la banca privada. Las sucursales privadas cambian +0.007 por 10 mil
   adultos (ee 0.009), +0.7% de la media previa; la banca múltiple −0.2% y las EACP +1.5%. Al
   inyectar un efecto ficticio de ±5%, el diseño lo detecta entre 90% y 98% de las veces, así que
   descartamos efectos de ese tamaño o mayores. Con otros grupos de control (solo nunca tratados,
   solo los que abren, emparejados) la estimación va de −1.9% a +2.3%.
3. Las cuentas casi no dan crédito. Donde abre, el banco suma 1,316 contratos de captación y 6.2
   créditos por 10 mil adultos (exploratorio). En 2025T4 tenía 0.5 créditos por cada 100 cuentas,
   contra 61 en la banca múltiple.
4. Acercó el cobro de los programas. Los adultos de 65 años o más pasaron de estar a 9.5 km a estar
   a 2.9 km de una sucursal del banco, y los que viven a 10 km o menos, de 68% a 92% (de 26% a 78%
   en los municipios de marginación muy alta). Si llegaron *más* programas, los datos públicos no
   lo dicen: el padrón por municipio y periodo solo existe como listas de personas.
5. El DENUE sube, pero no se le puede atribuir a la sucursal. Los establecimientos crecen 10.4% en
   las localidades con sucursal, y más del 90% del aumento queda a menos de 3 km de ella. Pero no
   se concentra en el comercio, no crece con la antigüedad de la sucursal ni con el número de
   adultos mayores, y no aparece en los Censos Económicos (−0.9%) ni en la Encuesta Intercensal.
   Con la regla preregistrada no podemos separar el gasto de los programas de un cambio en la
   medición del padrón.

![Estudio de evento de las sucursales privadas por 10 mil adultos](outputs/figuras/ppii_evento_privadas.png)

## Entregables

| Materia | Qué hay | Dónde |
|---|---|---|
| Tópicos de Políticas Públicas II | Propuesta, metodología, trabajo final y presentación de 14 láminas | `entregables/01_propuesta/` a `04_final/` y `06_politica_publica/` |
| Ciencia de Datos Aplicada II | Aplicación web (mapa, resultados, pruebas y un laboratorio que vuelve a estimar Callaway y Sant'Anna en el navegador) y presentación de 14 láminas | `app/` y `entregables/05_ciencia_datos/` |

Documentos listos para leer, en `entregables/renderizados/`:

| Archivo | Materia | Qué es |
|---|---|---|
| [`trabajo_final.pdf`](entregables/renderizados/trabajo_final.pdf) | PPII | Trabajo final (entrega del 15 de diciembre de 2026) |
| [`metodologia.pdf`](entregables/renderizados/metodologia.pdf) | PPII | Descripción de la metodología |
| [`propuesta_v1_entregada.pdf`](entregables/01_propuesta/propuesta_v1_entregada.pdf) | PPII | Propuesta |
| [`presentacion_ppii.pdf`](entregables/renderizados/presentacion_ppii.pdf) (y `.pptx`) | PPII | Presentación de 12 minutos con notas del presentador, tal como se dio el 17 de noviembre; el trabajo final incorpora los comentarios de esa sesión (acceso al cobro y una lectura más fina del DENUE) |
| [`presentacion_cdaii.pdf`](entregables/renderizados/presentacion_cdaii.pdf) (y `.pptx`) | CDA II | Presentación final: pregunta, canalización de datos, resultados y app |

Los PDF y los `.pptx` se generan desde las fuentes del repositorio (`make entregables`,
`make presentacion-ppii`, `make presentacion-cdaii`). El trabajo final es la excepción: la versión
entregada se terminó de editar en un documento de Google del equipo y se exportó a PDF;
`make entregables` produce una versión de Quarto con el mismo contenido.

## Diseño

Comparamos 2,456 municipios por trimestre entre 2019T1 y 2024T4 (hasta 2025T4 en las
ampliaciones). Un municipio queda tratado en el primer trimestre en que la CNBV reporta una
sucursal del Banco del Bienestar operando, sin contar a Banjército. La fecha de obra no sirve: al
cierre de 2022 había el doble de sucursales terminadas que abiertas. Quedan 1,457 municipios
tratados y 500 que no abren antes de 2025. Para la actividad local la unidad es la localidad,
comparada entre las actualizaciones integrales del DENUE.

El resultado principal son las sucursales privadas (banca múltiple más EACP) por 10 mil adultos,
con el denominador fijo en 2022T4. El propio banco queda fuera, porque sus cuentas suben por
construcción.

Estimamos diferencias en diferencias escalonadas con el método doblemente robusto de Callaway y
Sant'Anna (2021), contra municipios que aún no abren o que nunca abren, con población, marginación
y banca previa como covariables y errores estándar agrupados por municipio. La inferencia usa la
prueba conjunta de tendencias previas, Romano–Wolf en las familias preregistradas, equivalencia
(±5% de la media previa), HonestDiD y un ejercicio de efecto inyectado (Bertrand, Duflo y
Mullainathan 2004) que mide qué tan chico es el efecto que el diseño alcanza a ver. Como contraste
corrimos TWFE, Sun y Abraham, Borusyak, Jaravel y Spiess, el TWFE extendido de Wooldridge, DiD
apilado, la descomposición de Goodman-Bacon, un placebo de fecha, permutaciones, derrames a los
vecinos y la estimación sin un estado a la vez.

Las especificaciones y las reglas de decisión se fijaron antes de correr (`docs/decisiones.md`).
Lo que reprueba la prueba de tendencias previas se reporta como descriptivo.

## Datos

El repositorio no incluye datos: pesan varios gigabytes (solo el DENUE histórico, 13 GB).
`make descargar` los baja de las fuentes oficiales y registra cada archivo con su sha256 en `data/raw/MANIFEST.csv`. Las URL y el
estado de cada fuente están en `config/fuentes.yaml`; las que bloquean clientes automáticos se bajan a
mano siguiendo `docs/descarga_manual.md`.

| Fuente | Para qué |
|---|---|
| CNBV, Base de Datos de Inclusión Financiera (BDIF) | Sucursales, contratos, tarjetas, cajeros y TPV por sector, municipio y trimestre |
| CNBV, Portafolio de Información | Separar al Banco del Bienestar de Banjército |
| Banco del Bienestar, directorio de sucursales | Ubicación de cada sucursal |
| INEGI: DENUE, Censos Económicos, Censo 2020, Encuesta Intercensal, Marco Geoestadístico, ENOE, ENIGH, EFIPEM | Actividad local, población, covariables y límites |
| CONAPO | Índice de marginación y proyecciones de población |
| IMSS, Banxico, SESNSP, INE, VIIRS (Zenodo) | Empleo formal, remesas, delitos, elecciones y luz nocturna |
| Secretaría de Bienestar (Padrón Único de Beneficiarios, agregado municipal); INEGI y CNBV (ENIF 2021 y 2024) | Beneficiarios por municipio y acceso al cobro de los programas |

Las tablas derivadas sí están: estimaciones en `outputs/tablas/`, figuras en `outputs/figuras/` y los
datos agregados de la aplicación en `app/public/datos/`.

## Reproducir

Requisitos: Python 3.12 con [uv](https://docs.astral.sh/uv/), R 4.4 o más reciente (los paquetes
los instala `renv`), Quarto para los PDF, Node 18 o más reciente para la aplicación y los decks, y
`make`.

```bash
make setup         # entorno de Python (uv) y paquetes de R (renv)
make descargar     # descargas idempotentes; FORCE=1 para volver a bajar
make limpiar       # data/interim/*.parquet y docs/diccionarios/
make bateria       # corrida principal preregistrada (~55 min)
make descargar-fase2 && make bateria-fase2
make descargar-fase3 && make bateria-fase3
make descargar-fase4 && make bateria-fase4
make uso
make poder-inyectado
make descargar-fase6 && make bateria-fase6
Rscript analisis/17_preguntas.R
make entregables   # PDF final con todas las fases
make app-datos     # diagnósticos, uso y exportación de datos
make presentacion-cdaii presentacion-ppii
```

Algunas fuentes requieren descarga manual. Consulta [la guía de descargas](docs/descarga_manual.md)
antes de estimar. `make bateria` limpia salidas por especificación, por eso las fases adicionales
se corren después. `make app-datos` regenera el diagnóstico de soporte común que usa la app.

Las descargas se identifican con un user-agent del proyecto. Para que incluya un correo de contacto,
define `PROYECTO_CONTACTO` antes de descargar:

```bash
export PROYECTO_CONTACTO="tu-correo@ejemplo.org"
```

La aplicación no necesita R ni Python, porque sus datos ya vienen en `app/public/datos/`:

```bash
cd app && npm ci && npm run dev
```

En macOS, si `git` o `make` fallan por la licencia de Xcode, usa los binarios de
`/Library/Developer/CommandLineTools/usr/bin/` o acepta la licencia con `sudo xcodebuild -license accept`.

## Estructura

```
config/          fuentes.yaml (URL y estado de cada fuente) · parametros.yaml (periodo, umbrales, semillas)
data/            raw/ · manual/ · interim/ · processed/            [sin datos; solo MANIFEST.csv]
src/proyecto/    descarga/ · limpieza/ · construccion/ · variables/ · utils/   (Python)
analisis/        00_utils … 17_preguntas                                           (R)
outputs/         tablas/ (estimaciones en CSV) · figuras/
entregables/     01_propuesta … 06_politica_publica · _tablas/ · renderizados/ (PDF y pptx)
app/             aplicación web (Vite, React, MapLibre, Observable Plot)
docs/            decisiones.md · data_audit.md · descarga_manual.md · diccionarios/
tests/           pytest
```

## Documentación

- [`docs/decisiones.md`](docs/decisiones.md): preregistro, adendas y decisiones con fecha.
- [`docs/data_audit.md`](docs/data_audit.md): qué permiten los datos y qué no.
- [`docs/diccionarios/`](docs/diccionarios/): variables de cada fuente y de cada panel.
- [`app/README.md`](app/README.md): secciones de la aplicación y cómo correrla.

## Licencia

El código está bajo la licencia [MIT](LICENSE). Los textos, figuras, tablas, presentaciones y PDF
están bajo [CC BY 4.0](LICENSE-CONTENIDO.md). Los datos de origen no se incluyen y cada fuente
conserva sus propios términos de uso.
