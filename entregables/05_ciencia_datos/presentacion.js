// presentacion.js — Deck final de Ciencia de Datos Aplicada II (.pptx para importar a Google Slides).
//
// Uso (desde la raíz del repo, después de figuras.py):
//   node entregables/05_ciencia_datos/presentacion.js
//
// Lee las figuras `outputs/figuras/{ppii,cdaii}_*.png` y las cifras de `cifras.json` (las escribe
// figuras.py desde las tablas de la batería): ninguna cifra de resultados se copia a mano. Tema,
// layouts y piezas iguales a los del deck de PPII (`06_politica_publica/`). El diagrama causal, la
// canalización y las tablas son formas nativas, editables en Slides. Las notas son de un solo
// presentador y el script falla si las de la exposición pasan de 1,500 palabras (12 minutos).
// Salida: entregables/05_ciencia_datos/presentacion_cdaii.pptx.

"use strict";

const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));

const RAIZ = path.resolve(__dirname, "..", "..");
const FIGURAS = path.join(RAIZ, "outputs", "figuras");
const SALIDA = path.join(__dirname, "presentacion_cdaii.pptx");
const K = JSON.parse(fs.readFileSync(path.join(__dirname, "cifras.json"), "utf8"));
const MAX_PALABRAS_NOTAS = 1500;
const DPI = 200; // el de figuras.py: el tamaño natural de una figura es px / DPI pulgadas
const APP = "https://andresaf03.github.io/banco-bienestar/";

const TEMA = {
  name: "Banco del Bienestar CDA II",
  headFontFace: "Lora",
  bodyFontFace: "Source Sans 3",
  colors: {
    dk1: "000000", lt1: "FFFFFF", dk2: "404040", lt2: "FAFAFA",
    accent1: "0B5FFF", accent2: "0A2A66", accent3: "6F9BFF", accent4: "A9C4FF",
    accent5: "595959", accent6: "EEF3FF", hlink: "0B5FFF", folHlink: "0A2A66",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10" × 5.625", el tamaño nativo de Google Slides
pres.author = "Andrés Álvarez Flores";
pres.title = "¿Atrajo o desplazó? El Banco del Bienestar y la banca privada";
pres.theme = { headFontFace: TEMA.headFontFace, bodyFontFace: TEMA.bodyFontFace };
const C = pres.SchemeColor;
// La fuente del cuerpo va explícita en cada texto: Slides y PowerPoint resuelven la del tema, pero
// LibreOffice (el render a PDF) no, y sustituye por la de los títulos.
const CUERPO = TEMA.bodyFontFace;

// --- Layouts (los de PPII) ---------------------------------------------------------------------

const ANCHO = 10;
const MARGEN = 0.5;
const SUBRAYADO = { x: 0.39, y: 0.86, w: 2.76, h: 0.055 };
const FRANJA_Y = 5.35;
const BORDE_FILA = [{ type: "none" }, { type: "none" }, { pt: 1, color: "D6E3FF" }, { type: "none" }];

pres.defineSlideMaster({
  title: "PORTADA",
  background: { color: C.background2 },
  objects: [
    { rect: { x: 0.8, y: 2.62, w: 8.4, h: 0.12, fill: { color: C.accent1 }, line: { type: "none" } } },
    { placeholder: { options: { name: "titulo", type: "title", x: MARGEN, y: 1.35, w: 9, h: 1.15,
      fontSize: 48, bold: true, color: C.text1, align: "center", valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "subtitulo", type: "body", x: MARGEN, y: 2.9, w: 9, h: 0.9,
      fontFace: CUERPO, fontSize: 22, color: C.accent5, align: "center", valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "autor", type: "body", x: 1.0, y: 4.15, w: 8, h: 0.7,
      fontFace: CUERPO, fontSize: 16, color: C.accent5, align: "center", valign: "top", margin: 0 }, text: "" } },
  ],
});

pres.defineSlideMaster({
  title: "TITULO",
  background: { color: C.background2 },
  objects: [
    { rect: { ...SUBRAYADO, fill: { color: C.accent1 }, line: { type: "none" } } },
    { rect: { x: 0, y: FRANJA_Y, w: ANCHO, h: 5.625 - FRANJA_Y, fill: { color: C.accent1 },
      line: { type: "none" } } },
    { placeholder: { options: { name: "titulo", type: "title", x: MARGEN, y: 0.2, w: 9, h: 0.64,
      fontSize: 30, bold: true, color: C.text1, align: "left", valign: "bottom", margin: 0 },
      text: "" } },
  ],
  slideNumber: { x: 9.0, y: FRANJA_Y + 0.02, w: 0.75, h: 0.24, fontSize: 10, color: C.background1,
    align: "right", valign: "middle" },
});

// --- Piezas -------------------------------------------------------------------------------------

function tamanoPng(archivo) {
  const b = fs.readFileSync(archivo);
  return { w: b.readUInt32BE(16) / DPI, h: b.readUInt32BE(20) / DPI };
}

// Figura a su tamaño natural (el texto queda al tamaño con que se dibujó), reducida solo si no
// cabe en `wMax` × `hMax`. Devuelve sus bordes derecho e inferior.
function figura(slide, nombre, { x, y, wMax = 9, hMax = 3.75 }) {
  const archivo = path.join(FIGURAS, `${nombre}.png`);
  const n = tamanoPng(archivo);
  const escala = Math.min(1, wMax / n.w, hMax / n.h);
  const w = n.w * escala;
  const h = n.h * escala;
  slide.addImage({ path: archivo, x, y, w, h, objectName: nombre, altText: nombre });
  return { derecha: x + w, abajo: y + h };
}

function lamina(titulo, seccion) {
  const s = pres.addSlide({ masterName: "TITULO", sectionTitle: seccion });
  s.addText(titulo, { placeholder: "titulo" });
  return s;
}

function texto(slide, contenido, opciones) {
  slide.addText(contenido, { fontFace: CUERPO, fontSize: 17, color: C.text1, margin: 0,
    valign: "top", isTextBox: true, ...opciones });
}

// Cifra grande en azul con su etiqueta debajo.
function cifra(slide, { x, y, w, valor, etiqueta, tamano = 36, alto = 0.75, altoEtiqueta = 0.62 }) {
  slide.addText(valor, { x, y, w, h: alto, fontFace: CUERPO, fontSize: tamano, bold: true,
    color: C.accent1, margin: 0, valign: "bottom", isTextBox: true, objectName: `cifra ${valor}` });
  slide.addText(etiqueta, { x, y: y + alto + 0.05, w, h: altoEtiqueta, fontFace: CUERPO,
    fontSize: 15, color: C.text1, margin: 0, valign: "top", isTextBox: true,
    objectName: `etiqueta ${valor}` });
}

function pie(slide, contenido, y = 4.95, h = 0.3) {
  slide.addText(contenido, { x: MARGEN, y, w: 9, h, fontFace: CUERPO, fontSize: 11,
    color: C.accent5, margin: 0, valign: "middle", isTextBox: true, objectName: "nota al pie" });
}

// Caja con relleno de tema y texto dentro (tarjetas, chips y recuadros).
function caja(slide, { x, y, w, h, relleno = C.accent6, contenido, opciones = {}, nombre }) {
  slide.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: relleno },
    line: { type: "none" }, objectName: `caja ${nombre}` });
  slide.addText(contenido, { x: x + 0.15, y, w: w - 0.3, h, fontFace: CUERPO, fontSize: 17,
    color: C.text1, margin: 0, valign: "middle", isTextBox: true, objectName: `texto ${nombre}`,
    ...opciones });
}

function flecha(slide, { x1, y1, x2, y2, nombre }) {
  const x = Math.min(x1, x2);
  const y = Math.min(y1, y2);
  slide.addShape(pres.shapes.LINE, { x, y, w: Math.abs(x2 - x1),
    h: Math.max(Math.abs(y2 - y1), 0.001), flipV: y2 < y1,
    line: { color: C.accent5, width: 1.5, endArrowType: "triangle" }, objectName: `flecha ${nombre}` });
}

// Número grande en Lora con su texto, como en las conclusiones de PPII.
function numerado(slide, { x, y, w, numero, contenido, tamano = 20, alto = 0.7 }) {
  slide.addText(String(numero), { x, y, w: 0.55, h: 0.7, fontFace: TEMA.headFontFace,
    fontSize: 32, bold: true, color: C.accent1, margin: 0, valign: "top", isTextBox: true,
    objectName: `numero ${numero}` });
  slide.addText(contenido, { x: x + 0.6, y: y + 0.07, w: w - 0.6, h: alto, fontFace: CUERPO,
    fontSize: tamano, color: C.text1, margin: 0, valign: "top", isTextBox: true,
    objectName: `punto ${numero}` });
}

// Tabla de líneas: solo el filete inferior en cada fila; `estilos` da color, negrita y alineación
// por columna.
function tablaLineas(slide, filas, { x, y, w, colW, rowH, fontSize = 17, estilos, nombre }) {
  slide.addTable(filas.map((f) => f.map((t, j) => ({ text: t, options: { fontSize,
    border: BORDE_FILA, ...estilos[j] } }))),
  { x, y, w, colW, rowH, valign: "middle", fontFace: CUERPO, margin: [0, 0.08, 0, 0.08],
    objectName: nombre });
}

// --- Notas --------------------------------------------------------------------------------------

// Cifra sin el signo, para la prosa ("subieron 7.6%").
const sinSigno = (v) => v.replace(/^\+/, "");
// Valor p con su operador: "p = 0.29" o "p < 0.001".
const pValor = (v) => (v.startsWith("<") ? `p < ${v.slice(1)}` : `p = ${v}`);
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

const conteoNotas = [];

function contarPalabras(t) {
  return t.split(/\s+/).filter((p) => /[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(p)).length;
}

function notas(slide, titulo, partes, { respaldo = false, segundos = 0 } = {}) {
  const t = partes.join(" ");
  slide.addNotes(t);
  conteoNotas.push({ titulo, palabras: contarPalabras(t), respaldo, segundos });
}

// --- Planteamiento ------------------------------------------------------------------------------

function portada() {
  pres.addSection({ title: "Planteamiento" });
  const s = pres.addSlide({ masterName: "PORTADA", sectionTitle: "Planteamiento" });
  s.addText("¿Atrajo o desplazó?", { placeholder: "titulo" });
  s.addText("La expansión del Banco del Bienestar y la banca privada en los municipios de México",
    { placeholder: "subtitulo" });
  s.addText([
    { text: "Andrés Álvarez Flores", options: { breakLine: true } },
    { text: "Ciencia de Datos Aplicada II · ITAM · diciembre de 2026" },
  ], { placeholder: "autor" });
  notas(s, "Portada", [
    "Evalué el Plan de Expansión del Banco del Bienestar: qué le pasó a la banca privada y a la",
    "actividad de un municipio cuando abrió su primera sucursal. Es un proyecto de datos de punta",
    "a punta, de las descargas a una app.",
  ], { segundos: 15 });
}

function politica() {
  const s = lamina("De Bansefi al Banco del Bienestar", "Planteamiento");
  figura(s, "ppii_sucursales", { x: 0.35, y: 1.12, wMax: 5.7 });
  const x = 6.3;
  const w = 3.2;
  cifra(s, { x, y: 1.1, w, valor: `${K.operando_2022} de ${K.terminadas_2022}`, tamano: 32,
    alto: 0.65, etiqueta: "sucursales terminadas operaban al cierre de 2022" });
  cifra(s, { x, y: 2.55, w, valor: K.pct_sin_bm_2019, tamano: 32, alto: 0.65,
    etiqueta: "de los municipios sin banca múltiple en 2019" });
  texto(s, "Su función: dispersar programas sociales. Casi no presta.", { x, y: 3.95, w, h: 0.75,
    bold: true, objectName: "funcion" });
  pie(s, `Fuentes: CNBV (BDIF, sin Banjército); ASF (2023). Meta del plan: ${K.meta_sedena} ` +
    "sucursales nuevas, construidas por la SEDENA.");
  notas(s, "La política", [
    `En 2019 Bansefi se convirtió en el Banco del Bienestar, con ${K.sucursales_2019} sucursales;`,
    `a finales de 2024 operaban ${K.sucursales_2024}. La meta era construir ${K.meta_sedena}, a`,
    "cargo de la SEDENA, sobre todo donde no había bancos. Dos datos condicionan todo lo que sigue.",
    `Construida no es operando: al cierre de 2022 había ${K.terminadas_2022} terminadas y solo`,
    `${K.operando_2022} abiertas. Y la red llegó a lugares sin banca: en 2019, el ${K.pct_sin_bm_2019}`,
    "de los municipios no tenía sucursal de banca múltiple. Además, el banco casi no presta: su",
    "función es pagar programas sociales.",
  ], { segundos: 40 });
}

function pregunta() {
  const s = lamina("Pregunta y mérito", "Planteamiento");
  const preguntas = [
    "¿Atrajo o desplazó a la banca privada?",
    "¿Se usan las cuentas?",
    "¿Y la actividad local?",
  ];
  preguntas.forEach((p, i) => numerado(s, { x: MARGEN, y: 1.3 + i * 1.05, w: 5.3, numero: i + 1,
    contenido: p, tamano: 21 }));
  const x = 6.15;
  const w = 3.35;
  texto(s, "Primera evaluación causal", { x, y: 1.15, w, h: 0.4, fontSize: 19, bold: true,
    color: C.accent1, objectName: "merito" });
  [
    { valor: K.azteca_pct, etiqueta: "Azteca, México" },
    { valor: K.brasil_pct, etiqueta: "Banca pública, Brasil" },
  ].forEach((t, i) => {
    const y = 1.7 + i * 1.2;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h: 1.05, fill: { color: C.accent6 },
      line: { type: "none" }, objectName: `tarjeta ${t.etiqueta}` });
    s.addText([
      { text: t.valor, options: { bold: true, color: C.accent1, fontSize: 30, breakLine: true } },
      { text: t.etiqueta, options: { color: C.text1, fontSize: 16 } },
    ], { x: x + 0.25, y: y + 0.08, w: w - 0.5, h: 0.9, fontFace: CUERPO, margin: 0,
      valign: "middle", isTextBox: true, objectName: `contraste ${t.etiqueta}` });
  });
  texto(s, "Ambos prestaban; este no.", { x, y: 4.2, w, h: 0.45, fontSize: 18, bold: true,
    objectName: "contraste" });
  pie(s, "Bruhn y Love (2014): dueños de negocio informal. Fonseca y Matray (2024): empresas y " +
    "empleo.");
  notas(s, "Pregunta y mérito", [
    "Me hago tres preguntas. La principal: ¿la primera sucursal atrajo o desplazó a la banca",
    "privada, es decir, a la banca múltiple y a las cooperativas y financieras populares, las",
    "EACP? Segunda: ¿se usan las cuentas que abrió? Tercera: ¿cambió la actividad económica local?",
    "La literatura dice que las sucursales importan cuando prestan. Con las",
    `${K.azteca_sucursales} sucursales de Banco Azteca, los dueños de negocio informal subieron`,
    `${sinSigno(K.azteca_pct)}. En Brasil, la banca pública prestó y las empresas y el empleo`,
    "subieron cerca de 10%. El aporte: la primera evaluación causal de este plan, un banco público",
    "que no presta.",
  ], { segundos: 45 });
}

function historiaCausal() {
  const s = lamina("Historia causal", "Planteamiento");
  caja(s, { x: MARGEN, y: 2.2, w: 1.7, h: 1.0, relleno: C.accent1, nombre: "sucursal",
    contenido: "Primera sucursal",
    opciones: { color: C.background1, bold: true, fontSize: 18, align: "center" } });
  [
    { nombre: "Atracción", mecanismo: "revela demanda", resultado: "Más sucursales privadas" },
    { nombre: "Desplazamiento", mecanismo: "compite", resultado: "Menos sucursales privadas" },
    { nombre: "Crédito", mecanismo: "", resultado: "Más negocios y empleo" },
  ].forEach((c, i) => {
    const y = 1.15 + i * 1.05;
    const centro = y + 0.4;
    const runs = [{ text: c.nombre, options: { bold: true, color: C.accent1, fontSize: 18,
      breakLine: Boolean(c.mecanismo) } }];
    if (c.mecanismo) runs.push({ text: c.mecanismo, options: { fontSize: 15 } });
    caja(s, { x: 2.75, y, w: 2.75, h: 0.8, nombre: c.nombre, contenido: runs });
    caja(s, { x: 6.0, y, w: 3.5, h: 0.8, relleno: C.background1, nombre: c.resultado,
      contenido: c.resultado });
    flecha(s, { x1: MARGEN + 1.7, y1: 2.7, x2: 2.75, y2: centro, nombre: `a ${c.nombre}` });
    flecha(s, { x1: 5.5, y1: centro, x2: 6.0, y2: centro, nombre: `de ${c.nombre}` });
  });
  caja(s, { x: MARGEN, y: 4.4, w: 9, h: 0.65, relleno: C.accent2, nombre: "prediccion",
    contenido: "Si no presta: solo cuentas; privadas y actividad sin cambio",
    opciones: { color: C.background1, bold: true, fontSize: 18 } });
  notas(s, "Historia causal", [
    "¿Por qué esperaríamos algo? Hay tres canales. Atracción: la sucursal abre cuentas y revela",
    "que hay demanda; si eso vuelve rentable el municipio, la banca privada llega después.",
    "Desplazamiento: un banco público con cuentas gratuitas y el pago de los programas compite por",
    "los mismos clientes, y la banca privada se retira. Crédito: si la sucursal presta, financia",
    "negocios y veríamos más establecimientos y empleo. Pero este banco casi no presta. Así que la",
    "predicción es concreta: una primera etapa grande en cuentas, poco o ningún movimiento en la",
    "banca privada y nada en la actividad local. Eso es lo que contrasto.",
  ], { segundos: 55 });
}

// --- Datos, canalización y método ---------------------------------------------------------------

function aperturas() {
  pres.addSection({ title: "Datos y método" });
  const s = lamina("Aperturas escalonadas", "Datos y método");
  figura(s, "ppii_mapa_aperturas", { x: 0.35, y: 1.15, wMax: 6.2, hMax: 3.7 });
  cifra(s, { x: 6.85, y: 1.15, w: 2.65, valor: K.n_tratadas,
    etiqueta: "municipios tratados: primera sucursal entre 2022 y 2024" });
  cifra(s, { x: 6.85, y: 2.7, w: 2.65, valor: K.n_controles, etiqueta: "sin sucursal a 2024T4" });
  texto(s, "Fecha: sucursal en operación (CNBV), no la obra.", { x: 6.85, y: 3.9, w: 2.65,
    h: 0.65, fontSize: 16, objectName: "fecha" });
  pie(s, `Los ${K.mapa["Ya tenía (Bansefi)"]} municipios que ya tenían sucursal de Bansefi en ` +
    "2019 quedan fuera de la estimación.");
  notas(s, "Aperturas escalonadas", [
    "El tratamiento es escalonado: cada municipio recibe su primera sucursal en un trimestre",
    `distinto, casi todos entre 2022 y 2024. Los ${K.mapa["Ya tenía (Bansefi)"]} que ya tenían`,
    `sucursal de Bansefi quedan fuera. Estimo con ${K.n_tratadas} municipios tratados y`,
    `${K.n_controles} sin sucursal a finales de 2024. Fecho la apertura con la sucursal en`,
    "operación según la CNBV, no con la obra, porque en 2022 había el doble de terminadas que de",
    "abiertas.",
  ], { segundos: 35 });
}

function canalizacion() {
  const s = lamina("Datos y canalización", "Datos y método");
  const etapas = [
    { nombre: "Fuentes", lineas: [`${K.n_fuentes} fuentes`, `${K.n_archivos} archivos con hash`] },
    { nombre: "Limpieza", lineas: ["Parquet", "claves de 5 dígitos"] },
    { nombre: "Paneles", lineas: ["municipio × trimestre", "localidad × semestre"] },
    { nombre: "Estimación", lineas: ["CS en R (did)", `${K.n_especificaciones} especificaciones`] },
    { nombre: "App", lineas: ["CS en TypeScript", "en el navegador"] },
  ];
  const w = 1.66;
  const paso = 1.835;
  const y = 1.25;
  const h = 1.6;
  etapas.forEach((e, i) => {
    const x = MARGEN + i * paso;
    const ultima = i === etapas.length - 1;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: ultima ? C.accent1 : C.accent6 },
      line: { type: "none" }, objectName: `etapa ${e.nombre}` });
    s.addText([
      { text: e.nombre, options: { bold: true, fontSize: 18, breakLine: true,
        color: ultima ? C.background1 : C.accent1 } },
      ...e.lineas.map((l, j) => ({ text: l, options: { fontSize: 15,
        breakLine: j < e.lineas.length - 1, color: ultima ? C.background1 : C.text1 } })),
    ], { x: x + 0.05, y, w: w - 0.1, h, fontFace: CUERPO, margin: 0, valign: "middle",
      align: "center", paraSpaceAfter: 4, isTextBox: true, objectName: `texto ${e.nombre}` });
    if (!ultima) {
      flecha(s, { x1: x + w, y1: y + h / 2, x2: x + paso, y2: y + h / 2, nombre: `de ${e.nombre}` });
    }
  });
  cifra(s, { x: MARGEN, y: 3.1, w: 4.3, valor: K.ref_attgt, tamano: 32, alto: 0.6,
    etiqueta: `ATT(g,t) y ${K.ref_dinamico} efectos por evento de la app, con su error ` +
      "estándar, coinciden con did" });
  cifra(s, { x: 5.2, y: 3.1, w: 4.3, valor: "make bateria", tamano: 28, alto: 0.6,
    etiqueta: "reproduce todo; pytest prueba los datos y vitest el estimador" });
  pie(s, "Descargas idempotentes registradas en MANIFEST; nunca se une por nombre. App: " +
    "Vite, React y MapLibre, sitio estático en GitHub Pages.");
  notas(s, "Datos y canalización", [
    "Esta es la parte de ciencia de datos. Todo corre como una canalización reproducible. Las",
    `descargas son idempotentes: ${K.n_archivos} archivos de ${K.n_fuentes} fuentes, cada uno con su`,
    "hash. La base principal de la CNBV trae 40 trimestres en cuatro formatos de Excel distintos,",
    "que normalicé con un lector por formato; el Portafolio de la CNBV me deja quitar a Banjército,",
    "que la base municipal mezcla con el banco. Todo pasa a Parquet, con claves municipales de",
    "cinco dígitos y sin unir nunca por nombre. De ahí salen los paneles: municipio por trimestre",
    "para lo financiero y localidad por semestre para el DENUE. Estimo en R con el paquete did:",
    `${K.n_especificaciones} especificaciones en la tabla final. Y reimplementé el estimador en`,
    "TypeScript para que la app lo corra en el navegador con la muestra que uno elija. Para",
    `confiar en él, la prueba lo compara con did: ${K.ref_attgt} ATT de cohorte y trimestre y`,
    `${K.ref_dinamico} efectos por evento coinciden, con sus errores estándar.`,
  ], { segundos: 75 });
}

function estrategia() {
  const s = lamina("Estrategia empírica", "Datos y método");
  figura(s, "ppii_ecuacion", { x: MARGEN, y: 1.2, wMax: 6.2 });
  texto(s, "Callaway y Sant'Anna (2021), doblemente robusto", { x: 6.95, y: 1.15, w: 2.55,
    h: 0.9, bold: true, color: C.accent1, objectName: "estimador" });
  texto(s, "Control: aún no y nunca tratados", { x: 6.95, y: 2.1, w: 2.55, h: 0.55, fontSize: 16,
    objectName: "control" });
  texto(s, "Supuestos", { x: MARGEN, y: 2.75, w: 3, h: 0.35, fontSize: 16, bold: true,
    objectName: "supuestos" });
  ["Tendencias paralelas", "Sin anticipación", "Sin derrames"].forEach((t, i) => caja(s, {
    x: MARGEN + i * 3.1, y: 3.15, w: 2.8, h: 0.6, nombre: t, contenido: t,
    opciones: { align: "center" } }));
  caja(s, { x: MARGEN, y: 4.1, w: 9, h: 0.65, relleno: C.accent1, nombre: "regla",
    contenido: `Preregistrado. Nulo informativo: IC90 dentro de ${K.sesoi}.`,
    opciones: { color: C.background1, bold: true, fontSize: 18 } });
  notas(s, "Estrategia empírica", [
    "Uso el estimador de Callaway y Sant'Anna. Para cada cohorte g y trimestre t compara el cambio",
    "de las tratadas desde el trimestre anterior a la apertura con el cambio de los municipios que",
    "todavía no abren. Así evita el sesgo del TWFE clásico, que con aperturas escalonadas usa como",
    "control a municipios ya tratados. Es doblemente robusto: combina un puntaje de propensión con",
    "una regresión del resultado, con población, marginación y banca previa, y es consistente si",
    "cualquiera de los dos es correcto. Supuestos: tendencias paralelas, que pruebo con los",
    "trimestres previos; sin anticipación; y sin derrames. Fijé antes de estimar qué cuenta como",
    `nulo: que el intervalo al 90% quede dentro de ${K.sesoi} de la media previa, unas`,
    `${K.sesoi_sucursales} sucursales. Es menos que el ${sinSigno(K.azteca_pct)} de Banco Azteca.`,
  ], { segundos: 70 });
}

// --- Resultados ---------------------------------------------------------------------------------

function primeraEtapa() {
  pres.addSection({ title: "Resultados" });
  const s = lamina("Primera etapa: el banco sí llegó", "Resultados");
  figura(s, "ppii_evento_primera_etapa", { x: 0.35, y: 1.12, wMax: 5.7 });
  cifra(s, { x: 6.3, y: 1.15, w: 3.2, valor: `+${K.pe_att}`,
    etiqueta: `sucursales por 10 mil adultos (ee ${K.pe_ee}); previos planos` });
  cifra(s, { x: 6.3, y: 2.8, w: 3.2, valor: `+${K.tarjetas}`,
    etiqueta: "tarjetas de débito del banco por 10 mil adultos" });
  pie(s, "Estudio de evento, Callaway y Sant'Anna; bandas simultáneas al 95%. Tarjetas: " +
    `Portafolio CNBV, ${K.n_tratadas} municipios.`);
  notas(s, "Primera etapa", [
    "Primero, ¿el tratamiento cambió algo? Sí. Al abrir, las sucursales totales suben",
    `${K.pe_att} por cada 10 mil adultos, con error estándar de ${K.pe_ee}, y los trimestres`,
    `previos son planos (${pValor(K.pe_wald_p)}). Y el banco sí bancarizó: ${K.tarjetas} tarjetas de`,
    "débito propias por cada 10 mil adultos, también con previos planos.",
  ], { segundos: 35 });
}

function usoCuentas() {
  const s = lamina("¿Se usan las cuentas?", "Resultados");
  const fig = figura(s, "ppii_uso_creditos", { x: 0.35, y: 1.25, wMax: 6.1 });
  texto(s, "Menos de un crédito por cada 100 cuentas nuevas.", { x: MARGEN, y: fig.abajo + 0.25,
    w: 6, h: 0.45, fontSize: 18, bold: true, objectName: "lectura" });
  cifra(s, { x: 6.85, y: 1.15, w: 2.65, valor: `+${K.uso_capt}`,
    etiqueta: "contratos de captación del banco por 10 mil adultos" });
  cifra(s, { x: 6.85, y: 2.85, w: 2.65, valor: `+${K.uso_cred}`,
    etiqueta: "créditos por 10 mil adultos" });
  pie(s, `Exploratorio, no preregistrado: CS en 2022T4–2025T4, ${K.uso_tratadas} municipios ` +
    `contra ${K.uso_controles}. Barras: BDIF ${K.periodo_razon}, municipios sin Banjército.`);
  notas(s, "¿Se usan las cuentas?", [
    "Si el banco abrió cuentas, ¿se usan? Esta parte es exploratoria. Desde 2022T4, la sucursal",
    `suma ${K.uso_capt} contratos de captación por 10 mil adultos, pero solo ${K.uso_cred} créditos:`,
    `menos de uno por cada 100 cuentas nuevas. En ${K.periodo_razon} el banco tiene`,
    `${K.creditos_100_banco} créditos por cada 100 cuentas; la banca múltiple de los mismos municipios,`,
    `${K.creditos_100_bm}. Sus cajeros son solo de retiro, y el ritmo de uso de las tarjetas sigue el`,
    "pago bimestral de los programas.",
  ], { segundos: 40 });
}

function bancaPrivada() {
  const s = lamina("Banca privada: ni atrae ni desplaza", "Resultados");
  figura(s, "ppii_evento_privadas", { x: 0.35, y: 1.12, wMax: 5.7 });
  cifra(s, { x: 6.3, y: 1.15, w: 3.2, valor: K.priv_pct,
    etiqueta: `sucursales privadas; IC90 dentro de ${K.priv_cota}` });
  cifra(s, { x: 6.3, y: 2.8, w: 3.2, valor: `${K.bm_pct} · ${K.eacp_pct}`, tamano: 30,
    etiqueta: "banca múltiple · EACP" });
  pie(s, "Estudio de evento, Callaway y Sant'Anna; bandas simultáneas al 95%; franja: " +
    `${K.sesoi} de la media previa. Efecto en % de la media previa.`);
  notas(s, "Banca privada", [
    `El resultado principal. Las sucursales privadas cambian ${K.priv_pct} respecto a su media`,
    `previa: ${K.priv_att} por 10 mil adultos, con error estándar de ${K.priv_ee}. No es`,
    `significativo y es un nulo informativo: el intervalo al 90% queda dentro de ${K.priv_cota},`,
    `menos de la mitad del umbral. Los previos son planos (${pValor(K.priv_wald_p)}). Por sector,`,
    `banca múltiple ${K.bm_pct} y EACP ${K.eacp_pct}. Desde 2022T4 también veo captación y crédito`,
    `privados: ${K.capt_pct} y ${K.cred_pct}. Lo único fuera de la franja es el crédito al consumo de`,
    "las EACP, pero sus previos ya venían subiendo, así que no lo cuento como efecto.",
  ], { segundos: 50 });
}

function gruposControl() {
  const s = lamina("¿Depende del grupo de control?", "Resultados");
  figura(s, "cdaii_controles", { x: 0.3, y: 1.15, wMax: 6.0 });
  cifra(s, { x: 6.55, y: 1.1, w: 2.95, valor: `${K.ctrl_min} a ${K.ctrl_max}`, tamano: 28,
    alto: 0.6, etiqueta: `sucursales privadas con ${K.ctrl_n} grupos de control` });
  cifra(s, { x: 6.55, y: 2.55, w: 2.95, valor: K.cal_eacp_pct, tamano: 28, alto: 0.6,
    altoEtiqueta: 0.9,
    etiqueta: `EACP, solo por calendario: no se descarta un desplazamiento de hasta ${K.cal_eacp_cota}` });
  pie(s, `IC al 90%; franja: ${K.sesoi}. ◆ Solo por calendario: ${K.cal_tratadas} municipios que ` +
    `abren hasta 2023T4 contra ${K.cal_controles} que abren después; sin nunca tratados.`);
  notas(s, "Grupos de control", [
    "La pregunta que más me hicieron: ¿el nulo depende de los municipios que nunca abren? No. Con",
    `${K.ctrl_n} grupos de control distintos, el centro va de ${K.ctrl_min} a ${K.ctrl_max}, y todos`,
    `quedan dentro de ${K.sesoi}. Lo que hay que admitir: comparar contra los nunca tratados tiene`,
    `una deriva de ${K.centro_nunca} aun con fechas al azar. Por eso sostengo ${K.sesoi} y no`,
    `${K.priv_cota}. La comparación limpia es solo por calendario, entre municipios que abren antes`,
    `y después: privadas ${K.cal_priv_pct}, banca múltiple ${K.cal_bm_pct}, con cota de`,
    `${K.cal_bm_cota}. La salvedad está en las EACP: ${K.cal_eacp_pct}, con cota de`,
    `${K.cal_eacp_cota}. Ahí no puedo descartar un desplazamiento pequeño, de hasta`,
    `${sinSigno(K.cal_eacp_cota)}.`,
  ], { segundos: 55 });
}

function denue() {
  const s = lamina("El DENUE sube cerca de la sucursal", "Resultados");
  figura(s, "cdaii_radios", { x: 0.35, y: 1.12, wMax: 5.4 });
  const x = 6.0;
  const w = 3.5;
  cifra(s, { x, y: 1.1, w, valor: K.denue_pct, tamano: 32, alto: 0.6,
    etiqueta: "establecimientos en localidades con sucursal, actualización de 2024" });
  cifra(s, { x, y: 2.5, w, valor: `${K.radios_3km_pond}–${K.radios_3km_sin}`, tamano: 32,
    alto: 0.6, etiqueta: "del aumento está a menos de 3 km de la sucursal" });
  caja(s, { x, y: 3.95, w, h: 0.8, relleno: C.accent2, nombre: "lectura",
    contenido: `${mayuscula(K.denue_lectura)}`,
    opciones: { color: C.background1, bold: true, fontSize: 17 } });
  pie(s, `DENUE entre actualizaciones censales: ${K.denue_tratadas} localidades contra ` +
    `${K.denue_controles} a ≥10 km; IC al 90%. Rango: ponderado y sin ponderar por población.`);
  notas(s, "DENUE", [
    "¿Y la actividad local? El directorio de negocios del INEGI casi no se mueve entre",
    "actualizaciones censales, así que comparo la actualización de 2024 contra la de 2019. Las",
    `localidades con sucursal ganan ${K.denue_pct} más establecimientos, y entre ${K.radios_3km_pond}`,
    `y ${K.radios_3km_sin} del aumento está a menos de 3 km de la sucursal. Más lejos no se distingue`,
    "de cero. Pero no puedo decir por qué. Preregistré qué vería si fuera el gasto de los programas:",
    "más comercio y más efecto donde viven más adultos mayores. No pasa. Tampoco crece con el",
    `tiempo abierta, y no aparece en los Censos Económicos municipales, ${K.ce_pct}. La lectura`,
    `fijada antes de estimar es que ${K.denue_lectura}.`,
  ], { segundos: 55 });
}

function acceso() {
  const s = lamina("El cobro quedó más cerca", "Resultados");
  figura(s, "cdaii_acceso", { x: 0.35, y: 1.15, wMax: 5.6 });
  const x = 6.15;
  const w = 3.35;
  cifra(s, { x, y: 1.1, w, valor: `${K.acceso_km_2019} → ${K.acceso_km_2024} km`, tamano: 30,
    alto: 0.6, etiqueta: "distancia media de los adultos de 65 o más a una sucursal del banco" });
  cifra(s, { x, y: 2.6, w, valor: `${K.enif_cuenta_2021} → ${K.enif_cuenta_2024}`, tamano: 30,
    alto: 0.6, altoEtiqueta: 0.9,
    etiqueta: "de quienes reciben apoyos tienen cuenta para cobrarlos (ENIF 2021–2024)" });
  pie(s, "Descriptivo: describe la red, no estima un efecto. Solo sucursales del banco; no incluye " +
    "Telecomm ni otros puntos de pago. ITER 2020.");
  notas(s, "Acceso al cobro", [
    "Lo que el banco sí cambió es el acceso al cobro. Es descriptivo: la red es el producto del",
    `programa. Los adultos de 65 o más pasaron de ${K.acceso_km_2019} a ${K.acceso_km_2024}`,
    `kilómetros de una sucursal del banco; los que viven a 10 km o menos, de ${K.acceso_10_2019} a`,
    `${K.acceso_10_2024}. En los municipios de marginación muy alta, de ${K.acceso_muy_alta_2019} a`,
    `${K.acceso_muy_alta_2024}. Y quienes reciben apoyos con cuenta para cobrarlos pasaron de`,
    `${K.enif_cuenta_2021} a ${K.enif_cuenta_2024}. Ojo: solo mido sucursales del banco; antes se`,
    "pagaba también en Telecomm y en mesas, así que la mejora puede estar exagerada.",
  ], { segundos: 45 });
}

function conclusiones() {
  pres.addSection({ title: "Cierre" });
  const s = lamina("Conclusiones", "Cierre");
  const puntos = [
    `Bancarizó y acercó el cobro, pero casi no presta: +${K.uso_cred} créditos por ` +
      `+${K.uso_capt} cuentas.`,
    `No atrajo ni desplazó a la banca privada: se descarta más de ${K.sesoi}, salvo un ` +
      `desplazamiento de hasta ${sinSigno(K.cal_eacp_cota)} en EACP.`,
    `El DENUE sube ${K.denue_pct} cerca de la sucursal: ${K.denue_lectura}.`,
  ];
  puntos.forEach((p, i) => numerado(s, { x: MARGEN, y: 1.2 + i * 0.95, w: 9, numero: i + 1,
    contenido: p, tamano: 19, alto: 0.8 }));
  s.addText([
    { text: "Resultados interactivos: ", options: { color: C.text1 } },
    { text: APP.replace("https://", "").replace(/\/$/, ""), options: { color: C.accent1,
      hyperlink: { url: APP } } },
  ], { x: MARGEN, y: 4.25, w: 6.2, h: 0.5, fontFace: CUERPO, fontSize: 17, margin: 0,
    valign: "middle", isTextBox: true, objectName: "app" });
  s.addText("Gracias", { x: 6.8, y: 4.25, w: 2.7, h: 0.55, fontFace: TEMA.headFontFace,
    fontSize: 24, bold: true, color: C.accent1, margin: 0, align: "right", isTextBox: true,
    objectName: "gracias" });
  pie(s, `Créditos y cuentas por 10 mil adultos (exploratorio). EACP: solo por calendario, cota ` +
    `${K.cal_eacp_cota}.`);
  notas(s, "Conclusiones", [
    "Cierro con tres frases. El banco bancarizó y acercó el cobro, pero casi no presta: donde abre",
    `suma ${K.uso_capt} cuentas y solo ${K.uso_cred} créditos por 10 mil adultos. No atrajo ni`,
    `desplazó a la banca privada: descarto cambios mayores a ${K.sesoi}, con la salvedad de las EACP.`,
    `Y el DENUE sube cerca de la sucursal, pero ${K.denue_lectura}. Todo esto se puede explorar en`,
    "la app, que vuelve a estimar en el navegador. Gracias.",
  ], { segundos: 40 });
}

// --- Respaldo -----------------------------------------------------------------------------------

function respaldoFinancieros() {
  pres.addSection({ title: "Respaldo" });
  const s = lamina("Respaldo: otros resultados financieros", "Respaldo");
  figura(s, "ppii_efectos_financieros", { x: 0.3, y: 1.1, wMax: 6.35, hMax: 3.75 });
  cifra(s, { x: 6.85, y: 1.15, w: 2.65, valor: `${K.capt_pct} · ${K.cred_pct}`, tamano: 28,
    alto: 0.6, etiqueta: `captación y crédito privados desde 2022T4 (${K.corto_tratadas} contra ${K.corto_controles})` });
  cifra(s, { x: 6.85, y: 2.75, w: 2.65, valor: K.cred_eacp_pct, tamano: 28, alto: 0.6,
    etiqueta: `crédito al consumo de EACP; apilado: previos ${pValor(K.cred_eacp_apilado_wald_p)}` });
  pie(s, `Efecto en % de la media previa, IC al 90%; franja: ${K.sesoi}. † Reprueba la ` +
    "pre-prueba en el DiD apilado.");
  notas(s, "Respaldo: financieros", [
    "Si preguntan por otros resultados: captación y crédito privados, que la CNBV separa por sector",
    `solo desde 2022T4, dan ${K.capt_pct} y ${K.cred_pct}, nulos informativos. Las tarjetas de`,
    `crédito de banca múltiple, ${K.tc_pct}. El crédito al consumo de las EACP da ${K.cred_eacp_pct},`,
    "pero en el DiD apilado sus previos ya subían: queda como descriptivo.",
  ], { respaldo: true });
}

function respaldoEfectosFijos() {
  const s = lamina("Respaldo: ¿por qué no TWFE?", "Respaldo");
  figura(s, "ppii_estimadores", { x: 0.3, y: 1.1, wMax: 6.2, hMax: 3.75 });
  [
    { valor: K.etwfe_cov_pct, etiqueta: "TWFE extendido con covariables: la excepción" },
    { valor: K.etwfe_abren_pct, etiqueta: "el mismo, solo municipios que abren" },
    { valor: K.cs_reg_pct, etiqueta: "CS con el mismo ajuste lineal" },
  ].forEach((f, i) => cifra(s, { x: 6.75, y: 1.1 + i * 1.25, w: 2.75, tamano: 28, alto: 0.55,
    altoEtiqueta: 0.55, ...f }));
  pie(s, "Sucursales privadas, % de la media previa, IC al 90%. ◆ TWFE extendido con covariables " +
    "contra los nunca tratados.");
  notas(s, "Respaldo: efectos fijos", [
    "Con adopción escalonada, el TWFE usa a las ya tratadas como control. Aun así, casi todas las",
    `regresiones con efectos fijos dan lo mismo, entre ${K.est_min} y ${K.est_max}. La excepción es`,
    `el TWFE extendido de Wooldridge con covariables, ${K.etwfe_cov_pct}; solo con los municipios que`,
    `abren baja a ${K.etwfe_abren_pct}, y CS con el mismo ajuste lineal da ${K.cs_reg_pct}. Se apoya`,
    `en los nunca tratados, que tienen una deriva de ${K.centro_nunca}. Por la regla preregistrada`,
    "manda Callaway y Sant'Anna.",
  ], { respaldo: true });
}

function respaldoEmparejamiento() {
  const s = lamina("Respaldo: emparejamiento y balance", "Respaldo");
  figura(s, "ppii_balance", { x: 0.35, y: 1.12, wMax: 5.5 });
  [
    { valor: K.emp_fin_pct,
      etiqueta: `nunca tratados emparejados, ${K.emp_fin_n} contra ${K.emp_fin_n} (${K.emp_fin_cota})` },
    { valor: K.emp_denue_pct,
      etiqueta: `DENUE, localidades emparejadas (${K.emp_denue_tratadas} contra ${K.emp_denue_controles})` },
    { valor: K.sin_desbalanceadas_pct,
      etiqueta: `sin 2023T4 y 2024T1 (${K.sin_desbalanceadas_cota})` },
  ].forEach((f, i) => cifra(s, { x: 6.1, y: 1.1 + i * 1.25, w: 3.4, tamano: 28, alto: 0.55,
    altoEtiqueta: 0.55, ...f }));
  pie(s, "Propensión 1:1 dentro de la región; diferencia estandarizada máxima por cohorte. " +
    `DENUE: diferencias ≤ ${K.emp_denue_smd}, previos ${pValor(K.emp_denue_wald_p)}.`);
  notas(s, "Respaldo: emparejamiento", [
    "Al reponderar, las cohortes de 2022T1 a 2023T3 quedan balanceadas (diferencia máxima",
    `${K.balance_max_hasta_19}); 2023T4 y 2024T1 no, y sin ellas el efecto es`,
    `${K.sin_desbalanceadas_pct}. Con ${K.emp_fin_n} nunca tratados emparejados, ${K.emp_fin_pct},`,
    `aunque su intervalo no cabe en ${K.sesoi}. En el DENUE, la muestra emparejada da`,
    `${K.emp_denue_pct}, con previos planos.`,
  ], { respaldo: true });
}

function respaldoPotencia() {
  const s = lamina("Respaldo: ¿no será falta de potencia?", "Respaldo");
  [
    { valor: `${K.detecta_5_min}–${K.detecta_5_max}`,
      etiqueta: `de las veces se detecta un efecto inyectado de ${K.sesoi}` },
    { valor: `${K.detecta_28_min}–${K.detecta_28_max}`,
      etiqueta: `de las veces, uno de ${K.inyectado_chico}: no afirmo cotas más finas` },
    { valor: K.centro_nunca,
      etiqueta: `deriva contra los nunca tratados con fechas al azar (${K.falsos_positivos_nunca} de falsos positivos)` },
    { valor: K.honest_rm025,
      etiqueta: "HonestDiD: el nulo aguanta violaciones de un cuarto de la mayor previa" },
  ].forEach((f, i) => cifra(s, { x: MARGEN + (i % 2) * 4.6, y: 1.15 + Math.floor(i / 2) * 1.75,
    w: 4.3, tamano: 32, alto: 0.65, altoEtiqueta: 0.8, ...f }));
  pie(s, "Efecto inyectado (exploratorio): sucursales privadas ficticias con fechas reales y " +
    "barajadas dentro de cada estado.");
  notas(s, "Respaldo: potencia", [
    `No. Si inyecto en los datos reales un efecto de ${K.sesoi}, la especificación lo detecta entre`,
    `${K.detecta_5_min} y ${K.detecta_5_max} de las veces. Con ${K.inyectado_chico} baja a ${K.detecta_28_min}–`,
    `${K.detecta_28_max}, así que no afirmo cotas más finas. Contra los nunca tratados hay una deriva`,
    `de ${K.centro_nunca} aun con fechas al azar. Y HonestDiD aguanta violaciones de un cuarto de la`,
    "mayor tendencia previa, no del mismo tamaño.",
  ], { respaldo: true });
}

function respaldoGastoMedicion() {
  const s = lamina("Respaldo: ¿gasto o medición?", "Respaldo");
  const filas = [
    ["Comercio al por menor (46)", K.comercio_pct, `reprueba (previos ${pValor(K.comercio_wald_p)})`],
    ["Manufactura (31–33)", K.manuf_pct, "previos planos; incluye tortillerías"],
    ["Tercil alto − bajo de 65+", `${K.dosis_dif} pts`, `${pValor(K.dosis_p)}`],
    ["Aperturas 2022 / 2023–24", `${K.expo_temprana} / ${K.expo_tardia}`, `sin dosis (${pValor(K.expo_p)})`],
    ["Placebo: cabeceras sin sucursal", K.placebo_cab_pct, `ee ${K.placebo_cab_ee}: no informativo`],
    ["Censos Económicos (municipio)", K.ce_pct, `cota ${K.ce_cota}`],
  ];
  tablaLineas(s, filas, { x: MARGEN, y: 1.15, w: 9, colW: [4.0, 1.9, 3.1], rowH: 0.6,
    estilos: [{ color: C.text1 }, { bold: true, color: C.accent1, align: "right" },
      { color: C.accent5, fontSize: 15 }], nombre: "gasto o medicion" });
  pie(s, `Preregistrado (fase 6). Lectura fijada antes de estimar: ${K.denue_lectura}. ` +
    `Controles solo de municipios sin apertura: ${K.sin_apertura_pct} (previos ${pValor(K.sin_apertura_wald_p)}).`,
  4.85, 0.4);
  notas(s, "Respaldo: gasto o medición", [
    "Si fuera el gasto de los programas, el aumento estaría en el comercio y crecería donde viven",
    `más adultos mayores. El comercio da ${K.comercio_pct}, pero ya crecía antes; la manufactura,`,
    `${K.manuf_pct}, incluye tortillerías y panaderías. El tercil alto de 65+ contra el bajo, ${K.dosis_dif}`,
    `puntos (${pValor(K.dosis_p)}). Si fuera medición, las cabeceras sin sucursal subirían: dan`,
    `${K.placebo_cab_pct}, pero con ee de ${K.placebo_cab_ee}. Ninguna prueba decide.`,
  ], { respaldo: true });
}

function respaldoProgramas() {
  const s = lamina("Respaldo: ¿programas o conveniencia?", "Respaldo");
  texto(s, "Conveniencia: sí", { x: MARGEN, y: 1.15, w: 4.3, h: 0.4, fontSize: 19, bold: true,
    color: C.accent1, objectName: "conveniencia" });
  cifra(s, { x: MARGEN, y: 1.6, w: 4.3, valor: `${K.retiros_abrio} contra ${K.retiros_sin}`,
    tamano: 28, alto: 0.55, etiqueta: "retiros en cajeros del banco por beneficiario y bimestre: " +
      "donde abrió contra donde no" });
  cifra(s, { x: MARGEN, y: 3.0, w: 4.3, valor: `~${K.costo_por_persona} pesos`, tamano: 28,
    alto: 0.55, altoEtiqueta: 0.8, etiqueta: `de construcción por cada adulto mayor que quedó a ` +
      `10 km o menos (${K.acercados_millones} millones)` });
  texto(s, "Cantidad: no se puede medir", { x: 5.2, y: 1.15, w: 4.3, h: 0.4, fontSize: 19,
    bold: true, color: C.accent1, objectName: "cantidad" });
  caja(s, { x: 5.2, y: 1.7, w: 4.3, h: 1.1, nombre: "padron",
    contenido: "El padrón no publica beneficiarios por municipio y periodo", opciones: { fontSize: 16 } });
  cifra(s, { x: 5.2, y: 3.0, w: 4.3, valor: `+${K.eic_programas} pts`, tamano: 28, alto: 0.55,
    etiqueta: `hogares con programas (Intercensal); reprueba la pre-prueba (${pValor(K.eic_programas_wald_p)})` });
  pie(s, `Cobro: padrón de Bienestar, oct-2026. Costo: IMCO (2022), ${K.costo_construccion_mdp} ` +
    "millones de pesos en 2020–2021; solo construcción.");
  notas(s, "Respaldo: programas", [
    "La conveniencia sí cambió: donde abrió hay",
    `${K.retiros_abrio} retiros por beneficiario y bimestre en cajeros del banco; donde no, ${K.retiros_sin}.`,
    "La cantidad de programas no se puede saber: el padrón no publica beneficiarios por municipio",
    `y periodo, y la Intercensal reprueba la pre-prueba. Como orden de magnitud, la construcción costó`,
    `unos ${K.costo_por_persona} pesos por adulto mayor acercado, sin contar la operación.`,
  ], { respaldo: true });
}

function respaldoPreguntas() {
  const s = lamina("Respaldo: preguntas de evaluación", "Respaldo");
  const filas = [
    ["Ponderado por población adulta", K.pond_pct, `cota ${K.pond_cota}`],
    ["Anticipación de dos trimestres", K.antic2_pct, `cota ${K.antic2_cota}`],
    [`Primeros dos años, ${K.dos_anios_n} aperturas de 2022`, K.dos_anios_pct, `cota ${K.dos_anios_cota}`],
    ["Corresponsales en vez de sucursales", K.corresp_pct, `cota ${K.corresp_cota}`],
    ["Solo por calendario, banca múltiple", K.cal_bm_pct, `cota ${K.cal_bm_cota}`],
  ];
  tablaLineas(s, filas, { x: MARGEN, y: 1.2, w: 9, colW: [5.0, 1.8, 2.2], rowH: 0.7,
    estilos: [{ color: C.text1 }, { bold: true, color: C.accent1, align: "right" },
      { color: C.accent5 }], nombre: "preguntas" });
  pie(s, "Sucursales privadas salvo donde se indica; % de la media previa y cota del IC90. " +
    "Exploratorias, corridas al final.");
  notas(s, "Respaldo: preguntas", [
    `Ponderando por población adulta, ${K.pond_pct}. Si la banca reaccionó a la obra, con dos`,
    `trimestres de anticipación, ${K.antic2_pct}. Si el efecto tarda, en los primeros dos años con`,
    `composición fija, ${K.dos_anios_pct}. Si respondió con corresponsales, ${K.corresp_pct}. Todas`,
    `dentro de ${K.sesoi}.`,
  ], { respaldo: true });
}

function respaldoDesierto() {
  const s = lamina("Respaldo: desierto bancario", "Respaldo");
  figura(s, "ppii_heterogeneidad", { x: 0.35, y: 1.3, wMax: 5.7 });
  cifra(s, { x: 6.1, y: 1.15, w: 3.4, valor: `q = ${K.het_q_fin_min}`, tamano: 28, alto: 0.55,
    etiqueta: "financiero: sin diferencia" });
  cifra(s, { x: 6.1, y: 2.6, w: 3.4, valor: `q = ${K.het_q_denue}`, tamano: 28, alto: 0.55,
    etiqueta: `DENUE: ${K.het_denue_sin} en desiertos contra ${K.het_denue_con}` });
  pie(s, "Desierto bancario: municipio sin banca múltiple en 2019T1. q de Benjamini–Hochberg " +
    "sobre todas las diferencias. ◆ desierto.");
  notas(s, "Respaldo: desierto bancario", [
    "En lo financiero no hay diferencias entre municipios con y sin banca múltiple previa",
    `(q ≥ ${K.het_q_fin_min}). En el DENUE el aumento es mayor en los desiertos, ${K.het_denue_sin}`,
    `contra ${K.het_denue_con} (q = ${K.het_q_denue}), compatible con que la sucursal importe más donde`,
    "no había ninguna, o con menos registro previo. No lo leo como mecanismo.",
  ], { respaldo: true });
}

function respaldoFases() {
  const s = lamina("Respaldo: más allá de la banca", "Respaldo");
  const filas = [
    ["EIC", "Dueños de negocio", K.eic_negocio, "Sin aumento"],
    ["VIIRS", "Luz nocturna", K.viirs, "Nulo por calendario"],
    ["SESNSP", "Robo a transeúnte, homicidio", `${K.robo_transeunte_pct}, ${K.homicidio_pct}`,
      "No informativo"],
    ["INE", "Participación electoral", K.participacion, "Pre-prueba falla"],
  ];
  const color = [C.accent5, C.text1, C.accent1, C.text1];
  s.addTable(filas.map((f) => f.map((t, j) => ({ text: t, options: { fontSize: 18,
    color: color[j], bold: j !== 1, border: BORDE_FILA } }))),
  { x: MARGEN, y: 1.25, w: 9, colW: [1.3, 3.2, 1.9, 2.6], rowH: 0.75, valign: "middle",
    fontFace: CUERPO, margin: [0, 0.08, 0, 0.08], objectName: "fases" });
  pie(s, "Preregistradas. EIC e INE en puntos; VIIRS en puntos log; delitos en %. La EIC " +
    `descarta más de ${K.eic_alto}; delitos no descartan ${K.delitos_cota_min}–` +
    `${K.delitos_cota_max}. Elecciones: Wald previa ${pValor(K.participacion_wald_p)}.`, 4.85, 0.4);
  notas(s, "Respaldo: más allá de la banca", [
    "Fuentes adicionales, preregistradas. Los dueños de negocio medidos en personas no suben. La luz",
    `nocturna, por calendario, da ${K.viirs} puntos log. Delitos: cerca de cero, pero los intervalos no`,
    `descartan cambios de ${K.delitos_cota_min} a ${K.delitos_cota_max}. En elecciones la pre-prueba`,
    "falla: no hay efecto identificado.",
  ], { respaldo: true });
}

// --- Tema y salida ------------------------------------------------------------------------------

// pptxgenjs escribe la paleta de Office en el tema; aquí se reemplaza por la del deck para que
// los colores de esquema (C.accent1, …) resuelvan al azul y la tinta del deck.
async function aplicarTema(archivo, tema) {
  const zip = await JSZip.loadAsync(fs.readFileSync(archivo));
  const parte = "ppt/theme/theme1.xml";
  const slots = ["dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4", "accent5",
    "accent6", "hlink", "folHlink"];
  const esquema = `<a:clrScheme name="${tema.name}">` +
    slots.map((k) => `<a:${k}><a:srgbClr val="${tema.colors[k]}"/></a:${k}>`).join("") +
    "</a:clrScheme>";
  const xml = await zip.file(parte).async("string");
  const nuevo = xml.replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, () => esquema);
  if (!nuevo.includes(esquema)) throw new Error(`${parte} no tiene <a:clrScheme>`);
  zip.file(parte, nuevo);
  fs.writeFileSync(archivo, await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

function reportarNotas() {
  const expo = conteoNotas.filter((n) => !n.respaldo);
  const total = expo.reduce((a, n) => a + n.palabras, 0);
  const segundos = expo.reduce((a, n) => a + n.segundos, 0);
  conteoNotas.forEach((n, i) => console.log(
    `${String(i + 1).padStart(2)}  ${String(n.segundos || "").padStart(3)} s  ` +
    `${String(n.palabras).padStart(4)}  ${n.respaldo ? "(respaldo) " : ""}${n.titulo}`));
  console.log(`exposición: ${segundos} s; notas: ${total} palabras (tope ${MAX_PALABRAS_NOTAS})`);
  if (total > MAX_PALABRAS_NOTAS) {
    throw new Error(`las notas pasan de ${MAX_PALABRAS_NOTAS} palabras: recorta`);
  }
}

async function main() {
  [portada, politica, pregunta, historiaCausal, aperturas, canalizacion, estrategia,
    primeraEtapa, usoCuentas, bancaPrivada, gruposControl, denue, acceso, conclusiones,
    respaldoFinancieros, respaldoEfectosFijos, respaldoEmparejamiento, respaldoPotencia,
    respaldoGastoMedicion, respaldoProgramas, respaldoPreguntas, respaldoDesierto, respaldoFases]
    .forEach((f) => f());
  reportarNotas();
  await pres.writeFile({ fileName: SALIDA });
  await aplicarTema(SALIDA, TEMA);
  console.log(`deck en ${path.relative(RAIZ, SALIDA)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
