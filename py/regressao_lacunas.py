import numpy as np
import matplotlib.pyplot as plt

# Expectativa de vida ao nascer no Brasil (IBGE)
x = np.array([1940, 1950, 1960, 1970, 1980, 1991, 1996, 2000, 2010], dtype=float)
y = np.array([41.53, 45.51, 51.64, 53.46, 62.8, 65.78, 66.9, 70.4, 73.5])
n = len(y)

def seq_media(m):
    """Soma dos erros ao quadrado do modelo y_i = m."""
    ########### complete: some os quadrados dos erros (y_i - m) ##########
    return 0.0

def seq_reta(a, b):
    """Soma dos erros ao quadrado do modelo y_i = a x_i + b."""
    ########### complete: some os quadrados dos erros y_i - (a x_i + b) ##########
    return 0.0

# --- 1. Modelo da média: a SEQ é uma parábola em m, com vértice em y-barra
print("modelo da média")
for m in (50.0, y.mean(), 70.0):
    print(f"  m = {m:8.4f}   SEQ = {seq_media(m):9.3f}")
print(f"  soma dos erros em m = y-barra: {np.sum(y - y.mean()):.2e}")

# --- 2. Reta de mínimos quadrados, pelas fórmulas do texto
########### complete: a* = (soma de x y - (soma de x)(soma de y)/n) / (soma de x^2 - (soma de x)^2 / n) ##########
a_star = 0.5     # palpite no lugar da fórmula
########### complete: b* = y-barra - a* x-barra ##########
b_star = -900.0  # palpite no lugar da fórmula
seq = seq_reta(a_star, b_star)
seqm = seq_media(y.mean())
########### complete: R2 = (SEQM - SEQ) / SEQM ##########
r2 = 0.0
print("\nreta de mínimos quadrados")
print(f"  a* = {a_star:.6f}   b* = {b_star:.4f}   SEQ = {seq:.4f}   R2 = {r2:.6f}")

# --- 3. Previsões: as duas perguntas da abertura da seção
y1965 = a_star * 1965 + b_star
ano82 = (82 - b_star) / a_star
print(f"  previsao 1965: {y1965:.2f} anos")
print(f"  82 anos em {ano82:.1f}")

# --- 4. Um "Solver" caseiro: varre uma grade de (a, b) e fica com o par de menor SEQ
As = np.linspace(0.40, 0.56, 161)
Bs = np.linspace(-1000, -760, 241)
SEQ = np.array([[seq_reta(a, b) for b in Bs] for a in As])
i, j = np.unravel_index(SEQ.argmin(), SEQ.shape)
print("\nbusca em grade (Solver caseiro)")
print(f"  a = {As[i]:.3f}   b = {Bs[j]:.1f}   SEQ = {SEQ[i, j]:.3f}")
print(f"  (o ótimo exato tem SEQ = {seq:.3f}: a grade chega perto, mas o par (a, b) pode diferir bastante,")
print("   porque a e b se compensam e o vale da SEQ é comprido: vários pares quase empatam)")

# --- Figuras
fig, ax = plt.subplots(1, 2, figsize=(11, 4.2))
xs = np.linspace(1930, 2030, 2)
ax[0].plot(x, y, "ko", label="dados")
ax[0].plot(xs, a_star * xs + b_star, color="#1f4fd8", lw=2, label=f"reta ótima (R² = {r2:.4f})")
ax[0].axhline(y.mean(), color="gray", ls="--", label="modelo da média")
ax[0].plot(x, a_star * x + b_star, ".", color="#1f4fd8")
for xi, yi in zip(x, y):
    ax[0].plot([xi, xi], [yi, a_star * xi + b_star], color="#c8401f", lw=1.5)
ax[0].set_xlabel("ano"); ax[0].set_ylabel("expectativa de vida (anos)"); ax[0].legend(); ax[0].set_title("Os dados e a reta")

cs = ax[1].contour(Bs, As, np.log10(SEQ + 1e-9), levels=18, cmap="viridis")
ax[1].plot(b_star, a_star, "r*", ms=12, label="ótimo (fórmulas)")
ax[1].plot(Bs[j], As[i], "wx", ms=8, label="melhor da grade")
ax[1].set_xlabel("b"); ax[1].set_ylabel("a"); ax[1].set_title("log10 SEQ(a, b): um vale estreito e comprido")
ax[1].legend(loc="upper right")
plt.tight_layout()
plt.show()
