# -*- coding: utf-8 -*-
"""Gera planilhas/correlacao.xlsx (rodar: cd gen && python3 xlsx_correlacao.py).  Dados SINTÉTICOS."""
import pathlib
from openpyxl import Workbook
from openpyxl.styles import Font
from openpyxl.chart import ScatterChart, Reference, Series
from corr_dados import dados_mensais, N

wb = Workbook(); ws = wb.active; ws.title = "Correlação"
neg = Font(bold=True); U = N + 1
for c, t in zip("ABCDEF", ["mês", "temperatura", "sorvetes (mil)", "afogamentos", "resíduo sorvetes", "resíduo afogamentos"]):
    ws[f"{c}1"] = t; ws[f"{c}1"].font = neg
for m, T, S, A in dados_mensais():
    lin = m + 1
    ws[f"A{lin}"], ws[f"B{lin}"], ws[f"C{lin}"], ws[f"D{lin}"] = m, T, S, A
    ws[f"E{lin}"] = f"=C{lin}-($H$3*B{lin}+$H$4)"; ws[f"F{lin}"] = f"=D{lin}-($H$5*B{lin}+$H$6)"
rot = {"G1": "r (sorvetes × afogamentos)", "G2": "R²", "G3": "sorvetes em T: inclinação", "G4": "sorvetes em T: intercepto",
       "G5": "afogamentos em T: inclinação", "G6": "afogamentos em T: intercepto", "G7": "r parcial (controlando T)",
       "G9": "Dados inventados para a aula."}
for k, v in rot.items(): ws[k] = v
ws["H1"] = f"=CORREL(C2:C{U},D2:D{U})"; ws["H2"] = f"=RSQ(D2:D{U},C2:C{U})"
ws["H3"] = f"=SLOPE(C2:C{U},B2:B{U})"; ws["H4"] = f"=INTERCEPT(C2:C{U},B2:B{U})"
ws["H5"] = f"=SLOPE(D2:D{U},B2:B{U})"; ws["H6"] = f"=INTERCEPT(D2:D{U},B2:B{U})"
ws["H7"] = f"=CORREL(E2:E{U},F2:F{U})"
for col, w in zip("ABCDEFGH", [7, 12, 14, 12, 16, 18, 30, 12]): ws.column_dimensions[col].width = w
ch = ScatterChart(); ch.title = "Afogamentos por sorvetes (dados inventados)"; ch.style = 13
ch.x_axis.title = "sorvetes (mil)"; ch.y_axis.title = "afogamentos"
s = Series(Reference(ws, min_col=4, min_row=2, max_row=U), Reference(ws, min_col=3, min_row=2, max_row=U), title="meses")
s.marker.symbol = "circle"; s.graphicalProperties.line.noFill = True; ch.series.append(s); ch.height = 8; ch.width = 14
ws.add_chart(ch, "G11")
out = pathlib.Path(__file__).resolve().parent.parent / "planilhas" / "correlacao.xlsx"
wb.save(out); print("escrito:", out)
