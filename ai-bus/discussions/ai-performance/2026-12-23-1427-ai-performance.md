---
date: 2026-12-23
type: ai-performance
overall_health_24h: 63.4
overall_health_7d: 67.5
total_calls_24h: 366
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "cloudflare", "deepseek"]
ranked_order: ["groq", "mistral", "gemini", "cloudflare", "deepseek"]
config_uppdaterad: "2026-12-23 09:16 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 68
    ok: 68
    rate_limits: 0
    errors: 0
    snitt_ms: 1191
  mistral:
    anrop: 137
    ok: 109
    rate_limits: 28
    errors: 0
    snitt_ms: 5897
  gemini:
    anrop: 59
    ok: 19
    rate_limits: 24
    errors: 16
    snitt_ms: 12105
  cloudflare:
    anrop: 72
    ok: 33
    rate_limits: 24
    errors: 15
    snitt_ms: 14631
  deepseek:
    anrop: 25
    ok: 0
    rate_limits: 0
    errors: 25
    snitt_ms: null
---

# AI Provider Performance — 2026-12-23

## Hälsostatus

🟡 **63.4%** lyckade anrop senaste 24h · 366 anrop totalt
🟡 **67.5%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 68 anrop · 68 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 68 | 68 (100%) | 0 (0%) | 0 | 1191 ms | 100% ok · 530 ms |
| 🟡 `mistral` | 137 | 109 (79.6%) | 28 (20.4%) | 0 | 5897 ms | 20% ok · 1120 ms |
| 🔴 `gemini` | 59 | 19 (32.2%) | 24 (40.7%) | 16 | 12105 ms | 90% ok · 2510 ms |
| 🔴 `cloudflare` | 72 | 33 (45.8%) | 24 (33.3%) | 15 | 14631 ms | 0% ok · 0 ms |
| 🔴 `deepseek` | 25 | 0 (0%) | 0 (0%) | 25 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → gemini → cloudflare → deepseek`

*(Benchmark senast körde: 2026-12-23 09:16 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (181 anrop, 0 rl, 0 err)
  🟡 mistral          79% ok   (334 anrop, 66 rl, 4 err)
  🔴 gemini           37.1% ok   (151 anrop, 58 rl, 37 err)
  🟡 cloudflare       64.1% ok   (259 anrop, 68 rl, 25 err)
  🔴 deepseek         0% ok   (63 anrop, 0 rl, 63 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 19/59 ok (32.2%), 24 rate-limits, 16 errors
- **`cloudflare`**: 33/72 ok (45.8%), 24 rate-limits, 15 errors
- **`deepseek`**: 0/25 ok (0%), 0 rate-limits, 25 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 68 anrop och 100 % lyckade svar (ingen rate‑limit), men svarstiden är relativt hög (≈1,2 s). Mistral levererade 137 anrop men bara 79,6 % lyckade och drabbades av 28 rate‑limits, vilket förlängde medeltiden till nästan 6 s. Gemini och Cloudflare har betydligt sämre resultat – respektive 32,2 % och 45,8 % lyckade anrop med många rate‑limits och svarstider på 12–14 s. Deepseek har för närvarande 0 % lyckade anrop och bör undvikas.

**Rekommendation (prioriterad):** Använd Groq som primär leverantör, fall tillbaka till Mistral när Groq‑kapaciteten blir trång, och de‑aktivera både Gemini, Cloudflare och Deepseek tills deras felprocent och svarstider förbättras.
