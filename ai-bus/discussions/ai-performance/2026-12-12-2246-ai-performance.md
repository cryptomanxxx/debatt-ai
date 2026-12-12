---
date: 2026-12-12
type: ai-performance
overall_health_24h: 69.4
overall_health_7d: 70
total_calls_24h: 415
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "gemini", "cloudflare", "deepseek"]
config_uppdaterad: "2026-12-12 17:27 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 67
    ok: 67
    rate_limits: 0
    errors: 0
    snitt_ms: 1296
  mistral:
    anrop: 139
    ok: 108
    rate_limits: 31
    errors: 0
    snitt_ms: 5542
  gemini:
    anrop: 62
    ok: 33
    rate_limits: 25
    errors: 4
    snitt_ms: 10981
  cloudflare:
    anrop: 121
    ok: 80
    rate_limits: 25
    errors: 16
    snitt_ms: 7163
  deepseek:
    anrop: 26
    ok: 0
    rate_limits: 0
    errors: 26
    snitt_ms: null
---

# AI Provider Performance — 2026-12-12

## Hälsostatus

🟡 **69.4%** lyckade anrop senaste 24h · 415 anrop totalt
🟡 **70%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 67 anrop · 67 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 67 | 67 (100%) | 0 (0%) | 0 | 1296 ms | 100% ok · 710 ms |
| 🟡 `mistral` | 139 | 108 (77.7%) | 31 (22.3%) | 0 | 5542 ms | 40% ok · 1090 ms |
| 🟡 `gemini` | 62 | 33 (53.2%) | 25 (40.3%) | 4 | 10981 ms | 100% ok · 840 ms |
| 🟡 `cloudflare` | 121 | 80 (66.1%) | 25 (20.7%) | 16 | 7163 ms | 0% ok · 0 ms |
| 🔴 `deepseek` | 26 | 0 (0%) | 0 (0%) | 26 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → gemini → cloudflare → deepseek`

*(Benchmark senast körde: 2026-12-12 17:27 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (211 anrop, 0 rl, 0 err)
  🟡 mistral          78.3% ok   (323 anrop, 70 rl, 0 err)
  🔴 gemini           48.2% ok   (164 anrop, 62 rl, 23 err)
  🟡 cloudflare       65.1% ok   (238 anrop, 61 rl, 22 err)
  🔴 deepseek         0% ok   (61 anrop, 0 rl, 61 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 33/62 ok (53.2%), 25 rate-limits, 4 errors
- **`deepseek`**: 0/26 ok (0%), 0 rate-limits, 26 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 67 anrop och 100 % lyckade svar (latens 1,3 s) och utan några rate‑limits. Mistral levererade 139 anrop men bara 77,7 % lyckades och drabbades av 31 rate‑limits, vilket förlängde svarstiden till 5,5 s. Gemini och Cloudflare har båda under 70 % lyckade anrop (53,2 % respektive 66,1 %) och hög latens (10,9 s respektive 7,2 s), medan Deepseek helt misslyckades med alla 26 anrop. **Rekommendation:** prioritera Groq som primär leverantör, använd Mistral som sekundär fallback och avaktivera Gemini, Cloudflare och Deepseek tills deras stabilitet förbättras.
