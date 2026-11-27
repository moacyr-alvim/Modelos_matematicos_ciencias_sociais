# -*- coding: utf-8 -*-
"""Dados e configuração da planilha da página de regressão (mesmos números de assets/reg-core.js)."""
X = [1940, 1950, 1960, 1970, 1980, 1991, 1996, 2000, 2010]
Y = [41.53, 45.51, 51.64, 53.46, 62.8, 65.78, 66.9, 70.4, 73.5]


def ajuste():
    n = len(X); mx = sum(X) / n; my = sum(Y) / n
    sxy = sum((x - mx) * (y - my) for x, y in zip(X, Y)); sxx = sum((x - mx) ** 2 for x in X)
    a = sxy / sxx; b = my - a * mx
    seq = sum((y - (a * x + b)) ** 2 for x, y in zip(X, Y)); seqm = sum((y - my) ** 2 for y in Y)
    return a, b, seq, seqm, (seqm - seq) / seqm, a * 1965 + b


def formulas():
    f = {}
    for i in range(2, 11):
        f[f"C{i}"] = f"=$H$1*A{i}+$H$2"
        f[f"D{i}"] = f"=B{i}-C{i}"
        f[f"E{i}"] = f"=D{i}^2"
    f["H1"] = "=INCLINAÇÃO(B2:B10;A2:A10)"
    f["H2"] = "=INTERCEPÇÃO(B2:B10;A2:A10)"
    f["H3"] = "=SOMA(E2:E10)"
    f["H4"] = "=CONT.NÚM(B2:B10)*VAR.P(B2:B10)"
    f["H5"] = "=(H4-H3)/H4"
    f["H6"] = "=H1*1965+H2"
    return f


def cfg_planilha():
    a, b, seq, seqm, r2, p65 = ajuste()
    dados = {"A1": "ano", "B1": "anos de vida", "C1": "estimativa", "D1": "erro", "E1": "erro ao quad.",
             "G1": "a*", "G2": "b*", "G3": "SEQ", "G4": "SEQ da média", "G5": "R²", "G6": "prev. 1965"}
    for i, (x, y) in enumerate(zip(X, Y), start=2):
        dados[f"A{i}"] = x; dados[f"B{i}"] = y
    sol = formulas()
    return {
        "titulo": "Mínimos quadrados na planilha",
        "colunas": 8, "linhas": 11, "dados": dados, "solucao": sol,
        "lacunas": list(sol.keys()),
        "rotulos": ["A1", "B1", "C1", "D1", "E1", "G1", "G2", "G3", "G4", "G5", "G6"],
        "alvos": {"H1": a, "H2": b, "H3": seq, "H4": seqm, "H5": r2, "H6": p65},
    }
