---
date: 2026-12-31
type: ai-performance
overall_health_24h: 69.3
overall_health_7d: 67
total_calls_24h: 408
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "gemini", "cloudflare", "deepseek"]
config_uppdaterad: "2026-12-31 09:55 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 91
    ok: 91
    rate_limits: 0
    errors: 0
    snitt_ms: 1174
  mistral:
    anrop: 133
    ok: 105
    rate_limits: 28
    errors: 0
    snitt_ms: 5544
  gemini:
    anrop: 56
    ok: 24
    rate_limits: 23
    errors: 9
    snitt_ms: 12557
  cloudflare:
    anrop: 96
    ok: 56
    rate_limits: 22
    errors: 18
    snitt_ms: 7123
  deepseek:
    anrop: 22
    ok: 0
    rate_limits: 0
    errors: 22
    snitt_ms: null
---

# AI Provider Performance — 2026-12-31

## Hälsostatus

🟡 **69.3%** lyckade anrop senaste 24h · 408 anrop totalt
🟡 **67%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 91 anrop · 91 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 91 | 91 (100%) | 0 (0%) | 0 | 1174 ms | 100% ok · 490 ms |
| 🟡 `mistral` | 133 | 105 (78.9%) | 28 (21.1%) | 0 | 5544 ms | 30% ok · 950 ms |
| 🔴 `gemini` | 56 | 24 (42.9%) | 23 (41.1%) | 9 | 12557 ms | 100% ok · 1130 ms |
| 🟡 `cloudflare` | 96 | 56 (58.3%) | 22 (22.9%) | 18 | 7123 ms | 0% ok · 0 ms |
| 🔴 `deepseek` | 22 | 0 (0%) | 0 (0%) | 22 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → gemini → cloudflare → deepseek`

*(Benchmark senast körde: 2026-12-31 09:55 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (238 anrop, 0 rl, 0 err)
  🟡 mistral          78.4% ok   (342 anrop, 74 rl, 0 err)
  🔴 gemini           34.9% ok   (149 anrop, 60 rl, 37 err)
  🟡 cloudflare       52.4% ok   (185 anrop, 64 rl, 24 err)
  🔴 deepseek         0% ok   (64 anrop, 0 rl, 64 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 24/56 ok (42.9%), 23 rate-limits, 9 errors
- **`deepseek`**: 0/22 ok (0%), 0 rate-limits, 22 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 91 anrop och 100 % lyckade svar utan någon rate‑limit, men svarstiden ligger på 1 174 ms. Mistral levererade 133 anrop men bara 78,9 % lyckades och drabbades av 28 rate‑limits, vilket förlängde svarstiden till 5 544 ms. Gemini och Cloudflare visar betydligt sämre tillförlitlighet (42,9 % respektive 58,3 % lyckade svar) och hög latens (12 557 ms respektive 7 123 ms), medan Deepseek helt misslyckades med alla 22 anrop. **Rekommendation:** prioritera Groq som primär leverantör, använd Mistral som sekundär fallback och avaktivera Gemini samt Deepseek tills deras stabilitet förbättras.
