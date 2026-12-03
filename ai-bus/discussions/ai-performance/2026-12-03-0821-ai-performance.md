---
date: 2026-12-03
type: ai-performance
overall_health_24h: 69
overall_health_7d: 57.4
total_calls_24h: 387
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "cloudflare", "deepseek"]
ranked_order: ["groq", "gemini", "cloudflare", "mistral", "deepseek"]
config_uppdaterad: "2026-12-03 01:09 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 97
    ok: 97
    rate_limits: 0
    errors: 0
    snitt_ms: 1213
  gemini:
    anrop: 60
    ok: 18
    rate_limits: 34
    errors: 8
    snitt_ms: 15553
  cloudflare:
    anrop: 73
    ok: 37
    rate_limits: 26
    errors: 10
    snitt_ms: 13643
  mistral:
    anrop: 125
    ok: 106
    rate_limits: 19
    errors: 0
    snitt_ms: 7413
  deepseek:
    anrop: 19
    ok: 0
    rate_limits: 0
    errors: 19
    snitt_ms: null
---

# AI Provider Performance — 2026-12-03

## Hälsostatus

🟡 **69%** lyckade anrop senaste 24h · 387 anrop totalt
🟡 **57.4%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 97 anrop · 97 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 97 | 97 (100%) | 0 (0%) | 0 | 1213 ms | 100% ok · 700 ms |
| 🔴 `gemini` | 60 | 18 (30%) | 34 (56.7%) | 8 | 15553 ms | 100% ok · 780 ms |
| 🟡 `cloudflare` | 73 | 37 (50.7%) | 26 (35.6%) | 10 | 13643 ms | 0% ok · 0 ms |
| 🟢 `mistral` | 125 | 106 (84.8%) | 19 (15.2%) | 0 | 7413 ms | 20% ok · 930 ms |
| 🔴 `deepseek` | 19 | 0 (0%) | 0 (0%) | 19 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → gemini → cloudflare → mistral → deepseek`

*(Benchmark senast körde: 2026-12-03 01:09 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (204 anrop, 0 rl, 0 err)
  🔴 gemini           30.4% ok   (148 anrop, 79 rl, 24 err)
  🔴 cloudflare       46.7% ok   (169 anrop, 67 rl, 23 err)
  🟡 mistral          56.7% ok   (413 anrop, 44 rl, 135 err)
  🔴 deepseek         0% ok   (45 anrop, 0 rl, 45 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 18/60 ok (30%), 34 rate-limits, 8 errors
- **`cloudflare`**: 37/73 ok (50.7%), 26 rate-limits, 10 errors
- **`deepseek`**: 0/19 ok (0%), 0 rate-limits, 19 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 97 anrop och 100 % lyckade svar (ingen rate‑limit) men med en genomsnittlig svarstid på 1 213 ms. Gemini har däremot haft allvarliga problem: endast 30 % av 60 anrop lyckades och 34 rate‑limits uppstod, vilket resulterade i en mycket hög medel‑latens på 15 553 ms. Cloudflare ligger mitt emellan med 73 anrop, 50,7 % lyckade svar och 26 rate‑limits (13 643 ms), medan Mistral visar relativt goda resultat (84,8 % av 125 anrop, 19 rate‑limits, 7 413 ms). Deepseek har för närvarande ingen fungerande trafik (0 % lyckade svar). **Rekommendation:** Prioritera Groq som primär leverantör, använd Mistral som sekundär fallback och håll Gemini samt Cloudflare som reserv tills deras rate‑limit‑kapacitet förbättras; undvik Deepseek tills problemet är löst.
