---
date: 2026-12-11
type: ai-performance
overall_health_24h: 69.6
overall_health_7d: 73.8
total_calls_24h: 407
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "cloudflare", "gemini", "deepseek"]
config_uppdaterad: "2026-12-11 18:44 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 78
    ok: 78
    rate_limits: 0
    errors: 0
    snitt_ms: 1192
  mistral:
    anrop: 131
    ok: 104
    rate_limits: 27
    errors: 0
    snitt_ms: 4881
  cloudflare:
    anrop: 105
    ok: 75
    rate_limits: 24
    errors: 6
    snitt_ms: 10061
  gemini:
    anrop: 67
    ok: 25
    rate_limits: 26
    errors: 16
    snitt_ms: 12005
  deepseek:
    anrop: 24
    ok: 0
    rate_limits: 0
    errors: 24
    snitt_ms: null
---

# AI Provider Performance — 2026-12-11

## Hälsostatus

🟡 **69.6%** lyckade anrop senaste 24h · 407 anrop totalt
🟡 **73.8%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 78 anrop · 78 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 78 | 78 (100%) | 0 (0%) | 0 | 1192 ms | 100% ok · 680 ms |
| 🟡 `mistral` | 131 | 104 (79.4%) | 27 (20.6%) | 0 | 4881 ms | 20% ok · 900 ms |
| 🟡 `cloudflare` | 105 | 75 (71.4%) | 24 (22.9%) | 6 | 10061 ms | 0% ok · 0 ms |
| 🔴 `gemini` | 67 | 25 (37.3%) | 26 (38.8%) | 16 | 12005 ms | 90% ok · 3890 ms |
| 🔴 `deepseek` | 24 | 0 (0%) | 0 (0%) | 24 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → cloudflare → gemini → deepseek`

*(Benchmark senast körde: 2026-12-11 18:44 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (207 anrop, 0 rl, 0 err)
  🟡 mistral          79.6% ok   (314 anrop, 64 rl, 0 err)
  🟡 cloudflare       75.4% ok   (276 anrop, 54 rl, 14 err)
  🔴 gemini           47.9% ok   (144 anrop, 56 rl, 19 err)
  🔴 deepseek         0% ok   (54 anrop, 0 rl, 54 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 25/67 ok (37.3%), 26 rate-limits, 16 errors
- **`deepseek`**: 0/24 ok (0%), 0 rate-limits, 24 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 78 anrop och 100 % lyckade svar (ingen rate‑limit) och en genomsnittlig svarstid på 1,2 s. Mistral levererade 131 anrop men bara 79 % lyckade och drabbades av 27 rate‑limits, vilket förlängde svarstiden till nästan 5 s. Cloudflare och Gemini har betydligt lägre framgångsgrad (71 % respektive 37 %) och långa svarstider (10 s respektive 12 s), medan Deepseek helt misslyckades (0 % ok). **Rekommendation:** prioritera Groq som primär leverantör, använd Mistral som sekundär fallback och minska beroendet av Gemini samt Deepseek tills deras felprocent förbättras.
