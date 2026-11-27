# -*- coding: utf-8 -*-
"""Gera planilhas/regressao-linear.xlsx (rodar: cd gen && python3 xlsx_regressao.py).

H1 e H2 são NÚMEROS (palpites) para o Solver variar; as fórmulas exatas ficam em J1 e J2.
Os nomes de função são gravados em inglês (o Excel mostra em português automaticamente)."""
import pathlib
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.chart import ScatterChart, Reference, Series
from reg_dados import X, Y, ajuste

wb = Workbook(); ws = wb.active; ws.title = "Regressão"
neg = Font(bold=True); azul = PatternFill("solid", fgColor="DCE6FF")
for c, t in zip("ABCDE", ["ano", "anos de vida", "estimativa", "erro", "erro ao quadrado"]):
    ws[f"{c}1"] = t; ws[f"{c}1"].font = neg
for i, (x, y) in enumerate(zip(X, Y), start=2):
    ws[f"A{i}"] = x; ws[f"B{i}"] = y
    ws[f"C{i}"] = f"=$H$1*A{i}+$H$2"; ws[f"D{i}"] = f"=B{i}-C{i}"; ws[f"E{i}"] = f"=D{i}^2"
rot = {"G1": "a (palpite, o Solver varia)", "G2": "b (palpite, o Solver varia)", "G3": "SEQ (minimizar)",
       "G4": "SEQ da média", "G5": "R²", "G6": "previsão 1965", "I1": "a* exato", "I2": "b* exato", "I3": "R² (RQUAD)"}
for k, v in rot.items():
    ws[k] = v; ws[k].font = neg
ws["H1"] = 0.5; ws["H2"] = -900
ws["H3"] = "=SUM(E2:E10)"
ws["H4"] = "=COUNT(B2:B10)*VARP(B2:B10)"
ws["H5"] = "=(H4-H3)/H4"
ws["H6"] = "=H1*1965+H2"
ws["J1"] = "=SLOPE(B2:B10,A2:A10)"; ws["J2"] = "=INTERCEPT(B2:B10,A2:A10)"; ws["J3"] = "=RSQ(B2:B10,A2:A10)"
for k in ("H1", "H2"): ws[k].fill = azul
ws["G8"] = "Solver: minimizar H3, variando H1:H2 (método GRG Não Linear). Compare com J1 e J2."
for col, w in zip("ABCDEFGHIJ", [8, 13, 12, 10, 16, 3, 26, 12, 12, 12]): ws.column_dimensions[col].width = w
ch = ScatterChart(); ch.title = "Expectativa de vida"; ch.style = 13
ch.x_axis.title = "ano"; ch.y_axis.title = "anos"
dados = Series(Reference(ws, min_col=2, min_row=2, max_row=10), Reference(ws, min_col=1, min_row=2, max_row=10), title="observado")
dados.marker.symbol = "circle"; dados.graphicalProperties.line.noFill = True
est = Series(Reference(ws, min_col=3, min_row=2, max_row=10), Reference(ws, min_col=1, min_row=2, max_row=10), title="reta")
est.marker.symbol = "none"
ch.series.append(dados); ch.series.append(est); ch.height = 8; ch.width = 14
ch.x_axis.scaling.min = 1930; ch.x_axis.scaling.max = 2020
ws.add_chart(ch, "G10")
out = pathlib.Path(__file__).resolve().parent.parent / "planilhas" / "regressao-linear.xlsx"
wb.save(out); print("escrito:", out)
