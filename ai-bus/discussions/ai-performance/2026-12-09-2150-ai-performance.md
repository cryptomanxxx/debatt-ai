---
date: 2026-12-09
type: ai-performance
overall_health_24h: 77.5
overall_health_7d: 78.1
total_calls_24h: 397
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "cloudflare", "gemini", "deepseek"]
config_uppdaterad: "2026-12-09 15:37 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 65
    ok: 65
    rate_limits: 0
    errors: 0
    snitt_ms: 1318
  mistral:
    anrop: 138
    ok: 115
    rate_limits: 23
    errors: 0
    snitt_ms: 9807
  cloudflare:
    anrop: 122
    ok: 97
    rate_limits: 16
    errors: 9
    snitt_ms: 8072
  gemini:
    anrop: 45
    ok: 23
    rate_limits: 15
    errors: 7
    snitt_ms: 18791
  deepseek:
    anrop: 17
    ok: 0
    rate_limits: 0
    errors: 17
    snitt_ms: null
---

# AI Provider Performance — 2026-12-09

## Hälsostatus

🟡 **77.5%** lyckade anrop senaste 24h · 397 anrop totalt
🟡 **78.1%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 65 anrop · 65 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 65 | 65 (100%) | 0 (0%) | 0 | 1318 ms | 100% ok · 750 ms |
| 🟢 `mistral` | 138 | 115 (83.3%) | 23 (16.7%) | 0 | 9807 ms | 20% ok · 1010 ms |
| 🟡 `cloudflare` | 122 | 97 (79.5%) | 16 (13.1%) | 9 | 8072 ms | 0% ok · 0 ms |
| 🟡 `gemini` | 45 | 23 (51.1%) | 15 (33.3%) | 7 | 18791 ms | 80% ok · 3080 ms |
| 🔴 `deepseek` | 17 | 0 (0%) | 0 (0%) | 17 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → cloudflare → gemini → deepseek`

*(Benchmark senast körde: 2026-12-09 15:37 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (149 anrop, 0 rl, 0 err)
  🟢 mistral          83% ok   (306 anrop, 52 rl, 0 err)
  🟢 cloudflare       84.7% ok   (378 anrop, 45 rl, 13 err)
  🔴 gemini           39.6% ok   (96 anrop, 42 rl, 16 err)
  🔴 deepseek         0% ok   (46 anrop, 0 rl, 46 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 23/45 ok (51.1%), 15 rate-limits, 7 errors
- **`deepseek`**: 0/17 ok (0%), 0 rate-limits, 17 errors

## Analys

Under de senaste 24 timmarna har Groq levererat stabil prestanda med 65 anrop och 100 % lyckade svar utan någon rate‑limit, men svarstiden ligger på 1 318 ms. Mistral och Cloudflare visar en högre belastning – respektive 138 och 122 anrop – med svarsfrekvenser på 83,3 % och 79,5 % samt betydande rate‑limits (23 respektive 16) och långa svarstider (9 807 ms respektive 8 072 ms). Gemini presterar dåligt med bara 51,1 % lyckade anrop och 15 rate‑limits, vilket ger en genomsnittlig svarstid på 18 791 ms, medan Deepseek är helt otillgänglig (0 % ok). **Rekommendation:** prioritera Groq som primär leverantör, håll Mistral som sekundär fallback och avaktivera Gemini samt Deepseek tills deras tillgänglighet förbättras.
