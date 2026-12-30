---
date: 2026-12-30
type: ai-performance
overall_health_24h: 66.8
overall_health_7d: 73.2
total_calls_24h: 389
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["cloudflare", "gemini", "deepseek"]
ranked_order: ["groq", "mistral", "cloudflare", "gemini", "deepseek"]
config_uppdaterad: "2026-12-30 10:00 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 80
    ok: 80
    rate_limits: 0
    errors: 0
    snitt_ms: 1100
  mistral:
    anrop: 143
    ok: 113
    rate_limits: 30
    errors: 0
    snitt_ms: 6844
  cloudflare:
    anrop: 73
    ok: 41
    rate_limits: 26
    errors: 6
    snitt_ms: 19962
  gemini:
    anrop: 57
    ok: 20
    rate_limits: 24
    errors: 13
    snitt_ms: 23367
  deepseek:
    anrop: 27
    ok: 0
    rate_limits: 0
    errors: 27
    snitt_ms: null
---

# AI Provider Performance — 2026-12-30

## Hälsostatus

🟡 **66.8%** lyckade anrop senaste 24h · 389 anrop totalt
🟡 **73.2%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 80 anrop · 80 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 80 | 80 (100%) | 0 (0%) | 0 | 1100 ms | 100% ok · 450 ms |
| 🟡 `mistral` | 143 | 113 (79%) | 30 (21%) | 0 | 6844 ms | 20% ok · 970 ms |
| 🟡 `cloudflare` | 73 | 41 (56.2%) | 26 (35.6%) | 6 | 19962 ms | 0% ok · 0 ms |
| 🔴 `gemini` | 57 | 20 (35.1%) | 24 (42.1%) | 13 | 23367 ms | 90% ok · 3040 ms |
| 🔴 `deepseek` | 27 | 0 (0%) | 0 (0%) | 27 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → cloudflare → gemini → deepseek`

*(Benchmark senast körde: 2026-12-30 10:00 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (191 anrop, 0 rl, 0 err)
  🟡 mistral          78.8% ok   (297 anrop, 63 rl, 0 err)
  🟢 cloudflare       80.2% ok   (318 anrop, 52 rl, 11 err)
  🔴 gemini           33.3% ok   (126 anrop, 54 rl, 30 err)
  🔴 deepseek         0% ok   (54 anrop, 0 rl, 54 err)
```

## ⚠️ Problemleverantörer

- **`cloudflare`**: 41/73 ok (56.2%), 26 rate-limits, 6 errors
- **`gemini`**: 20/57 ok (35.1%), 24 rate-limits, 13 errors
- **`deepseek`**: 0/27 ok (0%), 0 rate-limits, 27 errors

## Analys

Under de senaste 24 timmarna har Groq levererat stabil prestanda med 80 anrop och 100 % framgång utan någon rate‑limit, men svarstiden ligger på ca 1,1 s. Mistral presterade rimligt med 79 % lyckade anrop men drabbades av 30 rate‑limits och en hög medel‑latens på 6,8 s. Cloudflare och Gemini har båda under 60 % lyckade anrop (56,2 % respektive 35,1 %) och långa svarstider (≈20 s respektive 23 s), medan Deepseek inte levererade några fungerande svar alls. **Rekommendation:** prioritera Groq som primär leverantör, håll Mistral som sekundär fallback och avaktivera Cloudflare, Gemini och Deepseek tills deras tillförlitlighet förbättras.
