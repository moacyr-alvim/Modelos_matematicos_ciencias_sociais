import numpy as np
import matplotlib.pyplot as plt

# Duas caminhadas aleatórias INDEPENDENTES: cada uma soma passos sorteados, e uma não tem nada a ver com a outra.
rng = np.random.default_rng(2026)
N, n = 5000, 50                       # 5000 pares de séries, 50 passos cada
passos_x = rng.normal(size=(N, n))
passos_y = rng.normal(size=(N, n))

def r2(x, y):
    """R² da reta de y em x: o quadrado da correlação."""
    ########### complete: calcule a correlação c = np.corrcoef(x, y)[0, 1] e devolva c ao quadrado ##########
    return 0.0

# --- 1. Níveis: as séries são as somas acumuladas dos passos
########### complete: some os passos ao longo de cada linha (passos_x.cumsum(axis=1)) ##########
X = passos_x
Y = passos_y
r2_niveis = np.array([r2(x, y) for x, y in zip(X, Y)])

# --- 2. Variações: olhamos para os próprios passos (a diferença entre dois pontos seguidos)
r2_variacoes = np.array([r2(dx, dy) for dx, dy in zip(passos_x, passos_y)])

print("séries sem nenhuma relação, R² da regressão de uma na outra")
print(f"  nos níveis:    R² médio = {r2_niveis.mean():.3f}   R² > 0,25 em {100 * (r2_niveis > 0.25).mean():.0f}% dos pares   R² > 0,5 em {100 * (r2_niveis > 0.5).mean():.0f}%")
print(f"  nas variações: R² médio = {r2_variacoes.mean():.3f}   R² > 0,25 em {100 * (r2_variacoes > 0.25).mean():.0f}% dos pares   R² > 0,5 em {100 * (r2_variacoes > 0.5).mean():.0f}%")

# --- Figuras: um par de exemplo e os histogramas de R²
fig, ax = plt.subplots(1, 3, figsize=(12, 3.8))
ax[0].plot(X[0], color="#1f4fd8", label="X"); ax[0].plot(Y[0], color="#c8401f", label="Y")
ax[0].set_title(f"um par independente (R² = {r2_niveis[0]:.2f})"); ax[0].legend(); ax[0].set_xlabel("passo")
bins = np.linspace(0, 1, 21)
ax[1].hist(r2_niveis, bins=bins, color="#1f4fd8"); ax[1].set_title("R² nos níveis"); ax[1].set_xlabel("R²"); ax[1].set_ylabel("pares")
ax[2].hist(r2_variacoes, bins=bins, color="#19794f"); ax[2].set_title("R² nas variações"); ax[2].set_xlabel("R²")
plt.tight_layout()
plt.show()
