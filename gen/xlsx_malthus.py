# -*- coding: utf-8 -*-
"""Gera planilhas/malthus.xlsx (rodar: cd gen && python3 xlsx_malthus.py)."""
import pathlib
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill
from openpyxl.chart import ScatterChart, Reference, Series
from mal_dados import R, K, P0, A0, ANO0, ULT

wb = Workbook(); ws = wb.active; ws.title = "Malthus"
neg = Font(bold=True); azul = PatternFill("solid", fgColor="DCE6FF")
for c, t in zip("ABCDE", ["ano", "população", "alimentos", "excesso", "por pessoa"]):
    ws[f"{c}1"] = t; ws[f"{c}1"].font = neg
for lin in range(2, ULT + 1):
    ws[f"A{lin}"] = ANO0 + lin - 2
    ws[f"B{lin}"] = "=H4" if lin == 2 else f"=B{lin-1}+$H$2*B{lin-1}"
    ws[f"C{lin}"] = "=H5" if lin == 2 else f"=C{lin-1}+$H$3"
    ws[f"D{lin}"] = f"=C{lin}-B{lin}"; ws[f"E{lin}"] = f"=C{lin}/B{lin}"
for k, v in {"G1": "parâmetros", "G2": "r (taxa de crescimento da população)", "G3": "k (alimento a mais por ano)", "G4": "P0", "G5": "A0",
             "G8": "excesso final", "G9": "por pessoa final", "G11": "Atingir meta: Dados > Teste de Hipóteses > Atingir Meta,",
             "G12": "definir H8 para 0, alterando H2 (ou H3)."}.items():
    ws[k] = v
ws["G1"].font = neg
ws["H2"], ws["H3"], ws["H4"], ws["H5"] = R, K, P0, A0
for k in ("H2", "H3", "H4", "H5"): ws[k].fill = azul
ws["H8"] = f"=D{ULT}"; ws["H9"] = f"=E{ULT}"
for col, w in zip("ABCDEFGHI", [8, 12, 12, 12, 12, 3, 36, 12, 12]): ws.column_dimensions[col].width = w
ch = ScatterChart(); ch.title = "Modelo de Malthus"; ch.style = 13; ch.x_axis.title = "ano"; ch.y_axis.title = "indivíduos / alimentos"
x = Reference(ws, min_col=1, min_row=2, max_row=ULT)
for col, nome in ((2, "população"), (3, "alimentos")):
    s = Series(Reference(ws, min_col=col, min_row=2, max_row=ULT), x, title=nome); s.marker.symbol = "none"; ch.series.append(s)
ch.height = 9; ch.width = 16; ch.x_axis.scaling.min = 2020; ch.x_axis.scaling.max = 2120
ws.add_chart(ch, "G14")
out = pathlib.Path(__file__).resolve().parent.parent / "planilhas" / "malthus.xlsx"
wb.save(out); print("escrito:", out)
