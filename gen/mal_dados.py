# -*- coding: utf-8 -*-
"""Configuração da planilha da página de Malthus (mesmas contas de assets/malthus-core.js)."""
R, K, P0, A0, ANO0, T = 0.03, 100.0, 1000.0, 2000.0, 2020, 100
ULT = 2 + T      # última linha de dados (t = 100): linha 102


def finais():
    pop = P0 * (1 + R) ** T
    ali = A0 + K * T
    return ali - pop, ali / pop


def cfg_planilha():
    dados = {"A1": "ano", "B1": "população", "C1": "alimentos", "D1": "excesso", "E1": "por pessoa",
             "G1": "parâmetros", "G2": "r", "G3": "k", "G4": "P0", "G5": "A0",
             "H2": R, "H3": K, "H4": P0, "H5": A0, "G8": "excesso final", "G9": "por pessoa final"}
    for i in range(T + 1):
        dados[f"A{2 + i}"] = ANO0 + i
    sol = {"B2": "=H4", "C2": "=H5"}
    for lin in range(2, ULT + 1):
        sol[f"D{lin}"] = f"=C{lin}-B{lin}"
        sol[f"E{lin}"] = f"=C{lin}/B{lin}"
        if lin >= 3:
            sol[f"B{lin}"] = f"=B{lin-1}+$H$2*B{lin-1}"
            sol[f"C{lin}"] = f"=C{lin-1}+$H$3"
    sol["H8"] = f"=D{ULT}"
    sol["H9"] = f"=E{ULT}"
    exc, pp = finais()
    return {
        "titulo": "Malthus na planilha", "colunas": 8, "linhas": ULT, "dados": dados, "solucao": sol,
        "lacunas": list(sol.keys()), "copiar": True,
        "rotulos": ["A1", "B1", "C1", "D1", "E1", "G1", "G2", "G3", "G4", "G5", "G8", "G9"],
        "alvos": {"H8": exc, "H9": pp, f"B{ULT}": P0 * (1 + R) ** T, f"C{ULT}": A0 + K * T},
    }
