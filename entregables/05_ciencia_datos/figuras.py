"""Figuras y cifras de la presentación final de Ciencia de Datos Aplicada II.

Uso:
    uv run python entregables/05_ciencia_datos/figuras.py

No estima nada: lee las salidas de la batería (`outputs/tablas/`), el panel municipal, el Marco
Geoestadístico, el MANIFEST de descargas y la referencia de `did` de la app, y escribe
  - `outputs/figuras/ppii_*.png`: las figuras que el deck comparte con el de Tópicos de Política
    Pública II, con las mismas funciones de `entregables/06_politica_publica/figuras.py`;
  - `outputs/figuras/cdaii_*.png`: las tres propias (grupos de control, DENUE por distancia y acceso
    al cobro), en la misma paleta y a tamaño de lámina;
  - `entregables/05_ciencia_datos/cifras.json`: las cifras del deck de PPII más las de este, ya
    formateadas, para que `presentacion.js` no copie ninguna a mano.

El módulo de PPII carga este archivo para tomar el estilo, la paleta y los lectores; por eso lo de
arriba de "Deck de CDA II" no cambia de nombre. Las cifras que no están en `outputs/tablas/` van en
`EXTERNAS`, con su fuente.
"""

from __future__ import annotations

import importlib.util
import json
import logging
from pathlib import Path
from types import ModuleType

import geopandas as gpd  # noqa: F401  (lo usa el mapa de 06_politica_publica/figuras.py)
import matplotlib
import pandas as pd
from matplotlib import font_manager
from matplotlib.patches import Patch  # noqa: F401  (leyenda del mapa de PPII)

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
from matplotlib.lines import Line2D  # noqa: E402

from proyecto.utils.entregables import _num, _pct  # noqa: E402
from proyecto.utils.entregables_fase6 import CONTROLES  # noqa: E402
from proyecto.utils.io import FIGURAS, RAW, TABLAS, parametros, ruta  # noqa: E402

log = logging.getLogger(__name__)

DESTINO_CIFRAS = ruta("entregables", "05_ciencia_datos", "cifras.json")
SHP_MUNICIPIOS = RAW / "inegi_mg" / "mg_2024_integrado" / "conjunto_de_datos" / "00mun.shp"

# Paleta del deck (muestreada de la propuesta de Inferencia Causal).
FONDO = "#FAFAFA"
AZUL = "#0B5FFF"
AZUL_BANDA = "#D6E3FF"
TINTA = "#000000"
TINTA_2 = "#404040"
REJILLA = "#E3E3E3"
# Mapa: secuencial de un solo tono, de lo más antiguo (oscuro) a lo más reciente (claro).
MAPA = {
    "Ya tenía (Bansefi)": "#0A2A66",
    "2019–2022": AZUL,
    "2023": "#6F9BFF",
    "2024": "#A9C4FF",
    "Sin sucursal": "#ECEEF2",
}
DPI = 200
VENTANA_EVENTO = (-12, 11)


def _estilo() -> None:
    """Fuente y tinta comunes; Source Sans 3 si está en ~/Library/Fonts."""
    for ttf in (Path.home() / "Library" / "Fonts").glob("SourceSans3-*.ttf"):
        font_manager.fontManager.addfont(str(ttf))
    familia = "Source Sans 3"
    try:
        font_manager.findfont(familia, fallback_to_default=False)
    except ValueError:
        log.warning("Source Sans 3 no está instalada: las figuras usan la fuente por omisión")
        familia = "sans-serif"
    plt.rcParams.update(
        {
            "font.family": familia,
            "font.size": 13,
            "text.color": TINTA,
            "axes.labelcolor": TINTA,
            "axes.edgecolor": REJILLA,
            "xtick.color": TINTA_2,
            "ytick.color": TINTA_2,
            "axes.facecolor": FONDO,
            "figure.facecolor": FONDO,
            "savefig.facecolor": FONDO,
            "axes.spines.top": False,
            "axes.spines.right": False,
        }
    )


def _guardar(fig: plt.Figure, nombre: str) -> Path:
    FIGURAS.mkdir(parents=True, exist_ok=True)
    destino = FIGURAS / f"{nombre}.png"
    fig.savefig(destino, dpi=DPI, bbox_inches="tight", pad_inches=0.05)
    plt.close(fig)
    log.info("figura %s", destino)
    return destino


def _leer(nombre: str) -> pd.DataFrame:
    ruta_csv = TABLAS / f"{nombre}.csv"
    if not ruta_csv.exists():
        raise FileNotFoundError(f"falta {ruta_csv}: corre la batería antes de la presentación")
    return pd.read_csv(ruta_csv)


def _fila(t: pd.DataFrame, **filtro: str) -> pd.Series:
    sel = t
    for col, val in filtro.items():
        sel = sel[sel[col] == val]
    if len(sel) != 1:
        raise ValueError(f"se esperaba una fila para {filtro}, hay {len(sel)}")
    return sel.iloc[0]


def _categoria(g: int) -> str:
    """Categoría del mapa según G (trimestre de la primera sucursal, 2019T1 = 1, 0 = nunca)."""
    if g == 1:
        return "Ya tenía (Bansefi)"
    if 2 <= g <= 16:
        return "2019–2022"
    if 17 <= g <= 20:
        return "2023"
    if 21 <= g <= 24:
        return "2024"
    return "Sin sucursal"


# --- Deck de CDA II -----------------------------------------------------------------------------

MANIFEST = RAW / "MANIFEST.csv"
REFERENCIA_APP = ruta("app", "datos", "referencia_cs.csv")
Z90 = 1.645
TRES_KM = ("sucursal propia", "0–1 km", "1–2 km", "2–3 km")
CALENDARIO = "H1c solo municipios que alguna vez abren"

# Cifras que no están en outputs/tablas/ (no se estiman aquí; se citan).
EXTERNAS = {
    # IMCO (2022), "Banco del Bienestar a la deriva": costo de construcción de las sucursales en
    # 2020 y 2021, en millones de pesos de 2022 (apéndice de preguntas del trabajo final).
    "costo_construccion_mdp": 14290,
}


def _p(v: float) -> str:
    return "<0.001" if v < 0.001 else f"{v:.2f}"


def _cargar_ppii() -> ModuleType:
    """Módulo de figuras de PPII. Se carga al generar, no al importar: él carga este archivo."""
    archivo = ruta("entregables", "06_politica_publica", "figuras.py")
    spec = importlib.util.spec_from_file_location("figuras_ppii", archivo)
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    return modulo


def _ic90_pct(att: float, ee: float, media: float) -> tuple[float, float, float]:
    escala = 100 / abs(media)
    return att * escala, (att - Z90 * ee) * escala, (att + Z90 * ee) * escala


def _controles_privadas() -> pd.DataFrame:
    """Sucursales privadas con cada grupo de control de la Tabla 5 del trabajo final."""
    c = _leer("fase6_controles").query("resultado == 'sucursales_privado_pc'")
    filas = []
    for variante, nombre in CONTROLES:
        r = c[c["variante"].str.startswith(variante)].iloc[0]
        pct, bajo, alto = _ic90_pct(r["att"], r["ee"], r["media_base"])
        filas.append(
            {
                "nombre": nombre,
                "pct": pct,
                "bajo": bajo,
                "alto": alto,
                "destacado": variante == CALENDARIO,
            }
        )
    return pd.DataFrame(filas)


def fig_radios(d: pd.DataFrame) -> None:
    """DENUE: efecto en la actualización de 2024 por distancia, en establecimientos por mil hab."""
    x = list(range(len(d)))
    bajo, alto = d["att"] - Z90 * d["ee"], d["att"] + Z90 * d["ee"]
    falla = d["pre_wald_p"] < 0.05
    fig, ax = plt.subplots(figsize=(5.8, 3.55))
    ax.axvspan(-0.5, 3.5, color=AZUL_BANDA, alpha=0.6, linewidth=0, zorder=0)
    ax.text(1.5, alto.max(), "menos de 3 km", ha="center", va="top", fontsize=12, color=TINTA_2)
    ax.axhline(0, color=TINTA_2, linewidth=0.8, linestyle="--", zorder=1)
    ax.vlines(x, bajo, alto, color=TINTA, linewidth=1.6, zorder=2)
    for reprueba, relleno in ((False, AZUL), (True, FONDO)):
        sel = [i for i in x if falla.iloc[i] == reprueba]
        ax.plot(
            sel,
            d["att"].iloc[sel],
            "o",
            color=relleno,
            markeredgecolor=AZUL,
            markeredgewidth=1.6,
            markersize=8,
            zorder=3,
        )
    etiquetas = ["Con\nsucursal", *[b.replace(" km", "") for b in d["banda"].iloc[1:]]]
    ax.set_xticks(x, etiquetas)
    ax.set_xlim(-0.5, len(d) - 0.5)
    ax.set_xlabel("Vecinas sin sucursal, por km de distancia")
    ax.set_ylabel("Establecimientos por mil hab.")
    ax.legend(
        handles=[
            Line2D([], [], marker="o", linestyle="", color=AZUL, label="previos planos"),
            Line2D(
                [],
                [],
                marker="o",
                linestyle="",
                color=FONDO,
                markeredgecolor=AZUL,
                label="reprueba la pre-prueba",
            ),
        ],
        loc="upper right",
        frameon=False,
        fontsize=12,
    )
    ax.grid(axis="y", color=REJILLA, linewidth=0.6)
    ax.set_axisbelow(True)
    _guardar(fig, "cdaii_radios")


def _acceso_65() -> pd.DataFrame:
    a = _leer("fase6_accesibilidad")
    return a[(a["cota"] == "central") & (a["poblacion_tipo"] == "65 y más")]


def fig_acceso(a: pd.DataFrame) -> None:
    """% de adultos de 65 años o más a 10 km o menos de una sucursal del banco, por corte."""
    series = [
        ("nacional", "todas", "Nacional", TINTA),
        ("marginacion", "Muy alto", "Marginación muy alta", AZUL),
    ]
    cortes = sorted(a["corte"].unique())
    x = list(range(len(cortes)))
    fig, ax = plt.subplots(figsize=(5.8, 3.55))
    for tipo, grupo, nombre, color in series:
        s = a[(a["grupo_tipo"] == tipo) & (a["grupo"] == grupo)].set_index("corte")
        y = s.loc[cortes, "pct_a_10km"].to_numpy()
        ax.plot(x, y, "o-", color=color, linewidth=2.2, markersize=6, zorder=3)
        ax.text(x[-1] + 0.15, y[-1], f"{y[-1]:.0f}%", va="center", fontsize=13, color=color)
        ax.text(
            x[0] - 0.15, y[0], f"{y[0]:.0f}%", va="center", ha="right", fontsize=13, color=color
        )
        ax.text(x[0], y[0] + 5, nombre, fontsize=13, color=color)
    ax.set_xticks(x, [c.replace("Q", "T") for c in cortes])
    ax.set_xlim(-0.7, len(cortes) - 0.3)
    ax.set_ylim(0, 105)
    ax.set_ylabel("% de los 65+ a 10 km o menos")
    ax.grid(axis="y", color=REJILLA, linewidth=0.6)
    ax.set_axisbelow(True)
    _guardar(fig, "cdaii_acceso")


# --- Cifras propias -----------------------------------------------------------------------------


def _cifras_canalizacion(t: pd.DataFrame) -> dict:
    manifest = pd.read_csv(MANIFEST)
    ref = pd.read_csv(REFERENCIA_APP)
    return {
        "n_fuentes": str(manifest["fuente"].nunique()),
        "n_archivos": _num(len(manifest), 0),
        "n_especificaciones": str(len(t)),
        "ref_attgt": _num((ref["tipo"] == "attgt").sum(), 0),
        "ref_dinamico": _num((ref["tipo"] == "dinamico").sum(), 0),
    }


def _cifras_controles() -> dict:
    priv = _controles_privadas()
    c = _leer("fase6_controles")
    cal = c[c["variante"] == CALENDARIO].set_index("resultado")
    deriva = _leer("poder_inyectado_diagnostico").set_index("diseno")

    def de(resultado: str) -> tuple[str, str]:
        r = cal.loc[resultado]
        return _pct(r["efecto_pct"]), f"{r['cota_pct']:.1f}%"

    (cp, cpc), (cb, cbc), (ce, cec) = (de(f"sucursales_{s}_pc") for s in ("privado", "bm", "eacp"))
    return {
        "ctrl_min": _pct(priv["pct"].min()),
        "ctrl_max": _pct(priv["pct"].max()),
        "ctrl_n": str(len(priv)),
        "cal_priv_pct": cp,
        "cal_priv_cota": cpc,
        "cal_bm_pct": cb,
        "cal_bm_cota": cbc,
        "cal_eacp_pct": ce,
        "cal_eacp_cota": cec,
        "cal_tratadas": _num(cal.loc["sucursales_privado_pc", "tratadas"], 0),
        "cal_controles": _num(cal.loc["sucursales_privado_pc", "controles"], 0),
        "falsos_positivos_nunca": f"{100 * deriva.loc['barajadas_entre_tratadas', 'falsos_positivos']:.0f}%",
        "inyectado_chico": f"±{_leer('poder_inyectado_calibrado')['pct'].min():g}%",
    }


def _cifras_denue(radios: pd.DataFrame) -> dict:
    cerca = radios[radios["banda"].isin(TRES_KM)]
    res = _leer("fase6_resumen")
    placebo = _fila(res, bloque="C6")
    manuf = _fila(res, bloque="C1", resultado="estab_s3133_pc")
    comercio = _fila(res, bloque="C1", resultado="estab_s46_pc")
    sin_apertura = _fila(res, bloque="C3b")
    dosis = _leer("fase6_dosis_estab_emprendimiento_pc").set_index("variante")
    lectura = _leer("fase6_lectura_denue")["lectura"].unique()
    if len(lectura) != 1:
        raise ValueError(f"se esperaba una sola lectura del DENUE, hay {list(lectura)}")
    return {
        "radios_3km_sin": f"{cerca['pct_del_total_sin_ponderar'].sum():.0f}%",
        "radios_3km_pond": f"{cerca['pct_del_total'].sum():.0f}%",
        "radios_propia_pond": f"{cerca.iloc[0]['pct_del_total']:.0f}%",
        "denue_lectura": lectura[0],
        "placebo_cab_pct": _pct(placebo["efecto_pct"]),
        "placebo_cab_ee": f"{100 * placebo['ee'] / placebo['media_base']:.1f}%",
        "manuf_pct": _pct(manuf["efecto_pct"]),
        "comercio_pct": _pct(comercio["efecto_pct"]),
        "comercio_wald_p": _p(comercio["pre_wald_p"]),
        "sin_apertura_pct": _pct(sin_apertura["efecto_pct"]),
        "sin_apertura_wald_p": f"{sin_apertura['pre_wald_p']:.2f}",
        "dosis_dif": _num(dosis.loc["T3", "dif_pct_vs_t1"], 1),
        "dosis_p": f"{dosis.loc['T3', 'p_dif']:.2f}",
    }


def _cifras_acceso(a: pd.DataFrame) -> dict:
    def valor(tipo: str, grupo: str, corte: str, col: str) -> float:
        return float(_fila(a, grupo_tipo=tipo, grupo=grupo, corte=corte)[col])

    nac_19 = _fila(a, grupo_tipo="nacional", corte="2019Q1")
    nac_24 = _fila(a, grupo_tipo="nacional", corte="2024Q4")
    acercados = nac_24["poblacion"] * (nac_24["pct_a_10km"] - nac_19["pct_a_10km"]) / 100
    cotas = _leer("fase6_accesibilidad").query(
        "poblacion_tipo == '65 y más' and grupo_tipo == 'nacional' and corte == '2019Q1'"
    )
    enif = _leer("fase6_enif_apoyos").query("tamano_localidad == 'nacional'").set_index("anio")
    cobro = _leer("fase6_cobro_local").set_index("grupo")["tx_por_beneficiario_bimestre"]
    return {
        "acceso_km_2019": _num(nac_19["km_media"], 1),
        "acceso_km_2024": _num(nac_24["km_media"], 1),
        "acceso_km_2019_min": _num(cotas["km_media"].min(), 1),
        "acceso_km_2019_max": _num(cotas["km_media"].max(), 1),
        "acceso_10_2019": f"{nac_19['pct_a_10km']:.0f}%",
        "acceso_10_2024": f"{nac_24['pct_a_10km']:.0f}%",
        "acceso_muy_alta_2019": f"{valor('marginacion', 'Muy alto', '2019Q1', 'pct_a_10km'):.0f}%",
        "acceso_muy_alta_2024": f"{valor('marginacion', 'Muy alto', '2024Q4', 'pct_a_10km'):.0f}%",
        "acceso_rural_2019": f"{valor('tamano', 'menos de 2,500', '2019Q1', 'pct_a_10km'):.0f}%",
        "acceso_rural_2024": f"{valor('tamano', 'menos de 2,500', '2024Q4', 'pct_a_10km'):.0f}%",
        "acercados_millones": f"{acercados / 1e6:.1f}",
        "costo_por_persona": _num(
            round(EXTERNAS["costo_construccion_mdp"] * 1e6 / acercados, -2), 0
        ),
        "costo_construccion_mdp": _num(EXTERNAS["costo_construccion_mdp"], 0),
        "enif_cuenta_2021": f"{enif.loc[2021, 'pct_cuenta_para_apoyos']:.0f}%",
        "enif_cuenta_2024": f"{enif.loc[2024, 'pct_cuenta_para_apoyos']:.0f}%",
        "retiros_abrio": f"{cobro['tratado_2022_2024']:.2f}",
        "retiros_sin": f"{cobro['sin_apertura']:.2f}",
    }


def _cifras_preguntas(t: pd.DataFrame) -> dict:
    rev = _leer("rev_preguntas_financiero").query("resultado == 'sucursales_privado_pc'")
    rev = rev.set_index("variante")
    corr = _fila(
        t, variante="secundaria", panel="municipio_trim", resultado="corresponsales_total_pc"
    )
    eic = _fila(_leer("fase2_resumen"), panel="municipio_eic", resultado="pct_hog_programas")

    def par(variante: str) -> tuple[str, str]:
        r = rev.loc[variante]
        return _pct(r["efecto_pct"]), f"{r['cota_pct']:.1f}%"

    (pp, ppc), (ap, apc), (dp, dpc) = (
        par(v)
        for v in (
            "ponderado por población adulta",
            "anticipación de dos trimestres",
            "promedio e = 0…8, composición fija",
        )
    )
    return {
        "pond_pct": pp,
        "pond_cota": ppc,
        "antic2_pct": ap,
        "antic2_cota": apc,
        "dos_anios_pct": dp,
        "dos_anios_cota": dpc,
        "dos_anios_n": _num(rev.loc["promedio e = 0…8, composición fija", "tratadas"], 0),
        "corresp_pct": _pct(corr["efecto_pct"]),
        "corresp_cota": f"{corr['cota_equivalencia_pct']:.1f}%",
        "eic_programas": _num(eic["valor"], 1),
        "eic_programas_wald_p": f"{eic['pre_wald_p']:.2f}",
    }


# --- Generación ---------------------------------------------------------------------------------


def _figuras_ppii(ppii: ModuleType, t: pd.DataFrame, sesoi: float) -> dict:
    """Las figuras compartidas con PPII; devuelve lo que sus cifras necesitan."""
    priv = _fila(t, variante="principal", panel="municipio_trim", resultado="sucursales_privado_pc")
    het = _leer("het_q")
    suc = ppii._sucursales_por_trimestre()
    ppii.fig_sucursales(suc)
    mapa = ppii.fig_mapa()
    ppii.fig_ecuacion()
    ppii.fig_evento("primera_etapa_sucursales_total_pc", "ppii_evento_primera_etapa")
    ppii.fig_evento(
        "sucursales_privado_pc",
        "ppii_evento_privadas",
        banda=sesoi / 100 * priv["media_base"],
        etiqueta_banda=f"±{sesoi:g}% de la media previa",
    )
    ppii._forest(
        ppii._filas_financieras(t), "ppii_efectos_financieros", (4.7, 3.85), (-9, 9), banda=sesoi
    )
    razon = ppii._creditos_por_100_cuentas()
    ppii.fig_uso(razon)
    ppii.fig_balance(_leer("desc_soporte_comun"))
    ppii._forest(ppii._filas_estimadores(), "ppii_estimadores", (4.75, 4.0), (-6, 15), banda=sesoi)
    ppii._forest(ppii._filas_heterogeneidad(het), "ppii_heterogeneidad", (4.9, 3.6), (-12, 20))
    dec = ppii._decaimiento()
    return {
        **ppii._cifras_planteamiento(t, suc, mapa, razon),
        **ppii._cifras_financieras(t, sesoi),
        **ppii._cifras_validez(t),
        **ppii._cifras_poder(),
        **ppii._cifras_uso(),
        **ppii._cifras_actividad(t, dec, het),
        **ppii._cifras_respaldo(het),
        **ppii._het_pct(het),
    }


def generar() -> Path:
    ppii = _cargar_ppii()
    ppii._estilo()
    sesoi = float(parametros()["estimacion"]["sesoi_pct"])
    t = _leer("tabla_final")
    compartidas = _figuras_ppii(ppii, t, sesoi)

    ppii._forest(_controles_privadas(), "cdaii_controles", (4.4, 3.45), (-9, 13), banda=sesoi)
    radios = _leer("fase6_radios_estab_emprendimiento_pc")
    fig_radios(radios)
    acceso = _acceso_65()
    fig_acceso(acceso)

    datos = {
        **compartidas,
        **_cifras_canalizacion(t),
        **_cifras_controles(),
        **_cifras_denue(radios),
        **_cifras_acceso(acceso),
        **_cifras_preguntas(t),
    }
    DESTINO_CIFRAS.write_text(
        json.dumps(datos, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    log.info("cifras en %s", DESTINO_CIFRAS)
    return DESTINO_CIFRAS


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    generar()
