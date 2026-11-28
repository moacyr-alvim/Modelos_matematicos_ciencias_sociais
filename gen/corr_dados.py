# -*- coding: utf-8 -*-
"""Dados (SINTÉTICOS, inventados para a aula) e configuração da planilha da página de correlação."""
import math, random
import numpy as np

N = 24


def dados_mensais():
    random.seed(2026)
    rows = []
    for m in range(1, N + 1):
        T = round(25 + 4 * math.sin(2 * math.pi * (m - 10) / 12) + random.gauss(0, 0.8), 1)
        S = round(40 + 6 * (T - 25) + random.gauss(0, 4), 0)
        A = round(10 + 1.5 * (T - 25) + random.gauss(0, 1.6), 0)
        rows.append((m, T, int(S), int(A)))
    return rows


def resultados():
    a = np.array(dados_mensais(), dtype=float)
    T, S, A = a[:, 1], a[:, 2], a[:, 3]
    r = np.corrcoef(S, A)[0, 1]
    bs, cs = np.polyfit(T, S, 1); ba, ca = np.polyfit(T, A, 1)
    rp = np.corrcoef(S - (bs * T + cs), A - (ba * T + ca))[0, 1]
    return {"H1": r, "H2": r * r, "H3": bs, "H4": cs, "H5": ba, "H6": ca, "H7": rp}


def cfg_planilha():
    dados = {"A1": "mês", "B1": "temperatura", "C1": "sorvetes", "D1": "afogamentos", "E1": "resíduo sorv.", "F1": "resíduo afog.",
             "G1": "r (sorv. × afog.)", "G2": "R²", "G3": "sorv. em T: inclin.", "G4": "sorv. em T: interc.",
             "G5": "afog. em T: inclin.", "G6": "afog. em T: interc.", "G7": "r parcial"}
    for m, T, S, A in dados_mensais():
        lin = m + 1
        dados[f"A{lin}"] = m; dados[f"B{lin}"] = T; dados[f"C{lin}"] = S; dados[f"D{lin}"] = A
    U = N + 1
    sol = {
        "H1": f"=CORREL(C2:C{U};D2:D{U})", "H2": f"=RQUAD(D2:D{U};C2:C{U})",
        "H3": f"=INCLINAÇÃO(C2:C{U};B2:B{U})", "H4": f"=INTERCEPÇÃO(C2:C{U};B2:B{U})",
        "H5": f"=INCLINAÇÃO(D2:D{U};B2:B{U})", "H6": f"=INTERCEPÇÃO(D2:D{U};B2:B{U})",
        "H7": f"=CORREL(E2:E{U};F2:F{U})",
    }
    for lin in range(2, U + 1):
        sol[f"E{lin}"] = f"=C{lin}-($H$3*B{lin}+$H$4)"
        sol[f"F{lin}"] = f"=D{lin}-($H$5*B{lin}+$H$6)"
    return {
        "titulo": "Controlando a temperatura na planilha", "colunas": 8, "linhas": U, "dados": dados, "solucao": sol,
        "lacunas": list(sol.keys()), "copiar": True,
        "rotulos": ["A1", "B1", "C1", "D1", "E1", "F1"] + [f"G{i}" for i in range(1, 8)],
        "alvos": resultados(),
    }


if __name__ == "__main__":
    for k, v in resultados().items():
        print(k, round(v, 4))
