"""Roda todos os arquivos de py/ do jeito que o worker faz (mesmo PRELUDE do pyworker.js).

Uso:  python3 tests/run_python_cells.py
Verifica: cada arquivo executa sem erro, gera figuras PNG válidas e (nas soluções) os números esperados.
"""
import base64, contextlib, io, pathlib, re, sys

import numpy as np

root = pathlib.Path(__file__).resolve().parent.parent
js = (root / "assets" / "pyworker.js").read_text(encoding="utf-8")
prelude = re.search(r"const PRELUDE = `(.*?)`;", js, re.S).group(1)

pre_ns = {}
exec(prelude, pre_ns)                      # igual ao pyodide.runPython(PRELUDE)

fails = 0
def check(name, ok, info=""):
    global fails
    print(("ok   " if ok else "FALHA"), name, info)
    fails += (not ok)

def rodar(nome):
    code = (root / "py" / nome).read_text(encoding="utf-8")
    ns = {"__name__": "__main__"}          # espaço de nomes limpo a cada execução
    buf = io.StringIO()
    with contextlib.redirect_stdout(buf):
        exec(compile(code, "<exec>", "exec"), ns)
    figs = pre_ns["_take_figs"]()
    return buf.getvalue(), figs

def numeros(saida, rotulo):
    m = re.search(rotulo + r".*?max\|?u?\|? = ([-+0-9.eE]+)", saida)
    return float(m.group(1)) if m else None

for nome in sorted(p.name for p in (root / "py").glob("*.py")):
    saida, figs = rodar(nome)
    png_ok = bool(figs) and all(base64.b64decode(f)[:8] == b"\x89PNG\r\n\x1a\n" for f in figs)
    check(f"{nome}: executa e gera figura PNG", png_ok, f"({len(figs)} fig)")
    print("     " + saida.strip().replace("\n", "\n     "))

# valores esperados da solução de regressão
s, _ = rodar("regressao_solucao.py")
g = lambda r: float(re.search(r, s).group(1))
check("regressão: a* ≈ 0,470183", abs(g(r"a\* = ([-0-9.]+)") - 0.470183) < 1e-5)
check("regressão: b* ≈ −870,70", abs(g(r"b\* = ([-0-9.]+)") + 870.7027) < 1e-3)
check("regressão: SEQ ≈ 14,0813", abs(g(r"SEQ = ([0-9.]+)\s+R2") - 14.0813) < 1e-3)
check("regressão: R² ≈ 0,986395", abs(g(r"R2 = ([0-9.]+)") - 0.986395) < 1e-5)
check("regressão: previsão para 1965 ≈ 53,21", abs(g(r"previsao 1965: ([0-9.]+)") - 53.21) < 0.01)
check("regressão: 82 anos em ≈ 2026,2", abs(g(r"82 anos em ([0-9.]+)") - 2026.2) < 0.05)

# versão com lacunas deve rodar mesmo incompleta (e dar R² ruim: a falta aparece)
s, _ = rodar("regressao_lacunas.py")
check("regressao_lacunas roda com o código incompleto", True)

# Malthus: solução e versão com lacunas
s, _ = rodar("malthus_solucao.py")
check("malthus: recorrência = fórmula explícita", "recorrência = fórmula explícita? True" in s)
check("malthus: primeiro ano de falta = 2097", "falta de comida: 2097" in s)
check("malthus: tempo de dobra ≈ 23,45", abs(float(re.search(r"dobra a cada ([0-9.]+) anos", s).group(1)) - 23.45) < 0.01)
check("malthus: atingir meta dá r ≈ 2,516%", abs(float(re.search(r"r = ([0-9.]+)%", s).group(1)) - 2.516) < 0.001)
check("malthus: atingir meta dá k ≈ 172,2", abs(float(re.search(r"k = ([0-9.]+)  \(era", s).group(1)) - 172.2) < 0.05)
check("malthus: conferência do atingir meta", "True e True" in s)
s, _ = rodar("malthus_lacunas.py")
check("malthus_lacunas roda com o código incompleto (e acusa o erro)", "fórmula explícita? False" in s)

# Correlação: regressão espúria
s, _ = rodar("correlacao_solucao.py")
mn = re.search(r"nos níveis:\s+R² médio = ([0-9.]+)\s+R² > 0,25 em (\d+)% dos pares\s+R² > 0,5 em (\d+)%", s)
mv = re.search(r"nas variações:\s+R² médio = ([0-9.]+)\s+R² > 0,25 em (\d+)%", s)
check("correlação: R² médio dos níveis ≈ 0,24", abs(float(mn.group(1)) - 0.24) < 0.03, mn.group(0))
check("correlação: R² > 0,5 em cerca de 1/6 dos pares (níveis)", 12 <= int(mn.group(3)) <= 21)
check("correlação: nas variações o R² médio é ≈ 0,02", float(mv.group(1)) < 0.04)
s, _ = rodar("correlacao_lacunas.py")
check("correlacao_lacunas roda com o código incompleto", "R² médio = 0.000" in s)

print("\nfalhas:", fails)
sys.exit(1 if fails else 0)
