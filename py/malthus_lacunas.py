import numpy as np
import matplotlib.pyplot as plt

# Modelo de Malthus: população geométrica, alimentos aritméticos (valores do texto)
r, k, P0, A0 = 0.03, 100.0, 1000.0, 2000.0
T = 100                      # t = 0 é 2020, t = 100 é 2120
t = np.arange(T + 1)

def pop(r, t):
    """População no ano t: P0 (1 + r)^t."""
    ########### complete: P0 (1 + r) elevado a t ##########
    return np.zeros_like(t * 1.0)       # (palpite: zero)

def alim(k, t):
    """Alimentos no ano t: A0 + k t."""
    ########### complete: A0 + k t ##########
    return np.zeros_like(t * 1.0)       # (palpite: zero)

# --- 1. A recorrência e a fórmula explícita são o mesmo modelo
P = [P0]
for _ in range(T):
    P.append(P[-1] + r * P[-1])          # P_{t+1} = P_t + r P_t
print("recorrência = fórmula explícita?", np.allclose(P, pop(r, t)))

# --- 2. Primeiro ano com falta de comida (população maior que os alimentos)
def primeiro_cruzamento(r, k):
    ########### complete: os anos em que a população passa dos alimentos ##########
    faltou = np.where(t < 0)[0]
    return int(faltou[0]) if len(faltou) else None

tc = primeiro_cruzamento(r, k)
print(f"primeiro ano com falta de comida: {2020 + tc if tc is not None else 'nenhum'}   (alimento por pessoa em 2120: {alim(k, T) / pop(r, T):.3f})")
print(f"a população dobra a cada {np.log(2) / np.log(1 + r):.2f} anos")

# --- 3. "Atingir meta" caseiro: bisseção.  Queremos adiar o problema para 2120,
#        isto é, população = alimentos em t = 100.  f(x) muda de sinal em [lo, hi].
def atingir_meta(f, lo, hi, passos=60):
    for _ in range(passos):
        meio = (lo + hi) / 2
        ########### complete: se f muda de sinal entre lo e meio, o zero está em baixo (hi = meio); senão, lo = meio ##########
        hi = meio
    return (lo + hi) / 2

lacuna_r = lambda x: pop(x, T) - alim(k, T)       # varia r, mantém k
lacuna_k = lambda x: pop(r, T) - alim(x, T)       # varia k, mantém r
r_novo = atingir_meta(lacuna_r, 0.0, r)
k_novo = atingir_meta(lacuna_k, k, 300.0)
print("\natingir meta: o problema só aparece em 2120")
print(f"  opção 1, reduzir a taxa de crescimento:  r = {100 * r_novo:.3f}%  (era 3%, cai {100 * (1 - r_novo / r):.1f}%)")
print(f"  opção 2, aumentar a produção de comida: k = {k_novo:.1f}  (era 100, sobe {100 * (k_novo / k - 1):.1f}%)")
print(f"  conferência: sem falta antes de 2120? {primeiro_cruzamento(r_novo, k) is None or primeiro_cruzamento(r_novo, k) >= T}"
      f" e {primeiro_cruzamento(r, k_novo) is None or primeiro_cruzamento(r, k_novo) >= T}")

# --- Figuras
anos = 2020 + t
fig, ax = plt.subplots(1, 2, figsize=(11, 4.2), sharey=True)
ax[0].plot(anos, pop(r, t), color="#1f4fd8", lw=2, label=f"população, r = 3%")
ax[0].plot(anos, pop(r_novo, t), color="#1f4fd8", lw=2, ls="--", label=f"população, r = {100 * r_novo:.2f}%")
ax[0].plot(anos, alim(k, t), color="#19794f", lw=2, label="alimentos, k = 100")
ax[0].set_title("Adiar reduzindo a taxa de crescimento"); ax[0].legend(); ax[0].set_xlabel("ano")
ax[1].plot(anos, pop(r, t), color="#1f4fd8", lw=2, label="população, r = 3%")
ax[1].plot(anos, alim(k, t), color="#19794f", lw=2, label="alimentos, k = 100")
ax[1].plot(anos, alim(k_novo, t), color="#19794f", lw=2, ls="--", label=f"alimentos, k = {k_novo:.0f}")
ax[1].set_title("Adiar aumentando a produção de comida"); ax[1].legend(); ax[1].set_xlabel("ano")
ax[0].set_ylabel("indivíduos / unidades de alimento")
plt.tight_layout()
plt.show()
