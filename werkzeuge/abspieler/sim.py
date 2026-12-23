import math
def dauer(n, B):
    k, rate, t = 0.0, 0.5, 0
    BR = max(24, B * 20)
    while k < n - 1:
        soll = B
        rate += (soll - rate) * (0.06 if soll > rate else 0.12)
        if abs(rate - soll) < 0.02: rate = soll
        eff = min(rate, max(0.3, B * math.sqrt(max(0, n - k) / BR)))
        k += eff; t += 1
    return t / 60 + 0.03
