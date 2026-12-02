# Presentación final de Ciencia de Datos Aplicada II

Deck de 14 láminas para 12 minutos (más 9 de respaldo después de "Gracias") sobre el proyecto, con un
solo presentador: política, pregunta y mérito, historia causal, aperturas, **datos y canalización**
(fuentes con hash, Parquet, paneles, Callaway y Sant'Anna en R y en TypeScript validado contra `did`,
app), estrategia, primera etapa, uso de las cuentas, banca privada, grupos de control, DENUE, acceso
al cobro y conclusiones con el enlace a la app. Formato **.pptx para importar a Google Slides**, con
notas del presentador en cada lámina. Mismo estilo que el deck de PPII (`../06_politica_publica/`):
Lora y Source Sans 3, fondo `FAFAFA`, azul `0B5FFF`. Firma: Andrés Álvarez Flores.

```bash
make presentacion-cdaii
```

1. `figuras.py` no estima nada. Carga el módulo de figuras de PPII (que a su vez toma de aquí el
   estilo y los lectores), regenera las `ppii_*` que comparten los dos decks y dibuja tres propias:
   `cdaii_controles` (sucursales privadas con seis grupos de control), `cdaii_radios` (DENUE por
   distancia a la sucursal) y `cdaii_acceso` (adultos de 65 o más a 10 km o menos). Escribe
   `cifras.json` con las cifras de PPII más las de este deck. Las únicas escritas a mano están en
   `EXTERNAS` (aquí y en el de PPII), cada una con su fuente.
2. `presentacion.js` (pptxgenjs) arma `presentacion_cdaii.pptx`. El diagrama causal, la canalización
   y las tablas son formas nativas, editables en Slides. Imprime segundos y palabras de las notas
   por lámina y falla si las de la exposición pasan de 1,500.

**Importar a Google Slides:** Archivo → Importar diapositivas (o subir el .pptx a Drive y abrirlo
con Slides). Las notas llegan. Si Slides no reconoce "Source Sans 3", seleccionar todo y asignarla.

**PDF de revisión** (LibreOffice, con el `fonts.conf` del deck de PPII):

```bash
FONTCONFIG_FILE=$PWD/entregables/06_politica_publica/fonts.conf SAL_USE_VCLPLUGIN=svp soffice -env:UserInstallation=file:///tmp/lo_cdaii --headless --convert-to pdf --outdir entregables/05_ciencia_datos entregables/05_ciencia_datos/presentacion_cdaii.pptx
```

Requisitos: `uv`, Node ≥ 18 y, para el PDF, LibreOffice. `node_modules/`, el .pptx y el PDF no se
versionan; `make` corre `npm ci` la primera vez.

## Tiempos

| # | Lámina | s | Palabras |
|---|---|---|---|
| 1 | Portada | 15 | 43 |
| 2 | De Bansefi al Banco del Bienestar | 40 | 80 |
| 3 | Pregunta y mérito | 45 | 95 |
| 4 | Historia causal | 55 | 102 |
| 5 | Aperturas escalonadas | 35 | 62 |
| 6 | Datos y canalización | 75 | 156 |
| 7 | Estrategia empírica | 70 | 126 |
| 8 | Primera etapa | 35 | 44 |
| 9 | ¿Se usan las cuentas? | 40 | 69 |
| 10 | Banca privada: ni atrae ni desplaza | 50 | 86 |
| 11 | ¿Depende del grupo de control? | 55 | 93 |
| 12 | El DENUE sube cerca de la sucursal | 55 | 110 |
| 13 | El cobro quedó más cerca | 45 | 85 |
| 14 | Conclusiones | 40 | 75 |
| | **Total** | **655 (10:55)** | **1,226** |

Respaldo (no cuenta en el tiempo; base: `docs/contexto/preguntas_defensa.md`): otros resultados
financieros, ¿por qué no TWFE?, emparejamiento y balance, ¿falta de potencia?, ¿gasto o medición?,
¿programas o conveniencia?, preguntas de evaluación, desierto bancario y más allá de la banca.

## De dónde sale cada cifra

Todas pasan por `cifras.json`. Tablas en `outputs/tablas/` salvo que se diga otra cosa. Las que
comparte con PPII tienen su origen en `../06_politica_publica/README.md`.

| Cifra en el deck | Lámina | Origen |
|---|---|---|
| 540 y 3,149 sucursales; 62% sin banca múltiple; 1,457 contra 500 | 2, 5 | como en PPII |
| Meta 2,744; 1,873 terminadas y 922 operando; Azteca +7.6%; Brasil ≈+10% | 2, 3 | `EXTERNAS` de `06_politica_publica/figuras.py` |
| 21 fuentes y 1,024 archivos con hash | 6 | `data/raw/MANIFEST.csv` |
| 77 especificaciones | 6 | `tabla_final.csv` (filas) |
| 828 ATT(g,t) y 124 efectos por evento validados contra `did` | 6 | `app/datos/referencia_cs.csv` |
| ±5% ≈ 132 sucursales | 7 | `config/parametros.yaml` y `desc_soporte_comun.csv` |
| +2.00 (ee 0.08) y +3,284 tarjetas | 8 | `tabla_final.csv`, `fase4_bancarizacion.csv` |
| +1,316 contratos, +6.2 créditos; 0.5 contra 61 por 100 cuentas | 9, 14 | `uso_resumen.csv`; `app/public/datos/uso.json` |
| +0.7% (cota ±2.4%), banca múltiple −0.2%, EACP +1.5% | 10 | `tabla_final.csv` (principal) |
| Seis grupos de control: −1.9% a +2.3% | 11 | `fase6_controles.csv` (Tabla 5 del trabajo final) |
| Solo por calendario: privadas −1.9%, banca múltiple −0.2% (1.9%), EACP −3.3% (7.0%); 1,248 contra 209 | 11, 14, R7 | `fase6_controles.csv` (H1c) |
| Deriva de los nunca tratados +1.9% (27% de falsos positivos) | 11, R2, R4 | `poder_inyectado_diagnostico.csv` |
| DENUE +10.4%; 1,106 contra 21,719 | 12, 14 | `tabla_final.csv` (localidad, principal) |
| 93%–98% del aumento a menos de 3 km; efectos por banda | 12 | `fase6_radios_estab_emprendimiento_pc.csv` |
| "no se distingue entre gasto y medición" | 12, 14, R5 | `fase6_lectura_denue.csv` (texto) |
| Censos −0.9% (±4.0%) | 12, R5 | `tabla_final.csv` (`ce`) |
| 9.5 → 2.9 km; 68% → 92%; marginación muy alta 26% → 78% | 13 | `fase6_accesibilidad.csv` (central, 65 y más) |
| ENIF: cuenta para apoyos 63% → 91% | 13 | `fase6_enif_apoyos.csv` |
| Respaldo de PPII (efectos fijos, balance, desierto, fases 2 y 3, financieros) | R1–R3, R8, R9 | como en PPII |
| Inyectado: ±5% se detecta 90%–98%; ±2.8%, 44%–72%; HonestDiD ±6% | R4 | `poder_inyectado_calibrado.csv`, `rob_honest_*` |
| Comercio +7.9%, manufactura +18.2%, placebo de cabeceras −2.7% (ee 8.5%), sin apertura +10.4% | R5 | `fase6_resumen.csv` |
| Tercil alto − bajo de 65+: 1.0 puntos (p = 0.82) | R5 | `fase6_dosis_estab_emprendimiento_pc.csv` |
| Retiros 0.54 contra 0.02 por beneficiario y bimestre | R6 | `fase6_cobro_local.csv` |
| 2.5 millones de 65+ acercados; ~5,800 pesos por persona | R6 | `fase6_accesibilidad.csv` y `EXTERNAS` (IMCO 2022: 14,290 millones) |
| Hogares con programas +2.1 puntos (p = 0.01) | R6 | `fase2_resumen.csv` (`pct_hog_programas`) |
| Ponderado +1.6%, anticipación +0.6%, dos años −0.6% (466) | R7 | `rev_preguntas_financiero.csv` |
| Corresponsales −0.4% (cota 1.6%) | R7 | `tabla_final.csv` (secundaria) |
