---
date: 2026-12-15
type: ai-performance
overall_health_24h: 72.6
overall_health_7d: 72.1
total_calls_24h: 326
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["cloudflare", "gemini", "deepseek"]
ranked_order: ["groq", "cloudflare", "mistral", "gemini", "deepseek"]
config_uppdaterad: "2026-12-14 18:03 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 87
    ok: 87
    rate_limits: 0
    errors: 0
    snitt_ms: 1322
  cloudflare:
    anrop: 76
    ok: 42
    rate_limits: 27
    errors: 7
    snitt_ms: 15860
  mistral:
    anrop: 99
    ok: 82
    rate_limits: 17
    errors: 0
    snitt_ms: 7285
  gemini:
    anrop: 42
    ok: 22
    rate_limits: 16
    errors: 4
    snitt_ms: 15089
  deepseek:
    anrop: 17
    ok: 0
    rate_limits: 0
    errors: 17
    snitt_ms: null
---

# AI Provider Performance — 2026-12-15

## Hälsostatus

🟡 **72.6%** lyckade anrop senaste 24h · 326 anrop totalt
🟡 **72.1%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 87 anrop · 87 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 87 | 87 (100%) | 0 (0%) | 0 | 1322 ms | 100% ok · 740 ms |
| 🟡 `cloudflare` | 76 | 42 (55.3%) | 27 (35.5%) | 7 | 15860 ms | 100% ok · 4160 ms |
| 🟢 `mistral` | 99 | 82 (82.8%) | 17 (17.2%) | 0 | 7285 ms | 20% ok · 1060 ms |
| 🟡 `gemini` | 42 | 22 (52.4%) | 16 (38.1%) | 4 | 15089 ms | 100% ok · 2910 ms |
| 🔴 `deepseek` | 17 | 0 (0%) | 0 (0%) | 17 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → cloudflare → mistral → gemini → deepseek`

*(Benchmark senast körde: 2026-12-14 18:03 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (210 anrop, 0 rl, 0 err)
  🟡 cloudflare       65.4% ok   (260 anrop, 66 rl, 24 err)
  🟢 mistral          80.4% ok   (317 anrop, 60 rl, 2 err)
  🟡 gemini           51.1% ok   (137 anrop, 52 rl, 15 err)
  🔴 deepseek         0% ok   (54 anrop, 0 rl, 54 err)
```

## ⚠️ Problemleverantörer

- **`cloudflare`**: 42/76 ok (55.3%), 27 rate-limits, 7 errors
- **`gemini`**: 22/42 ok (52.4%), 16 rate-limits, 4 errors
- **`deepseek`**: 0/17 ok (0%), 0 rate-limits, 17 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 87 anrop, 100 % lyckade svar och en genomsnittlig svarstid på 1,3 s utan några rate‑limits. Cloudflare och Gemini har däremot haft stora problem: endast 55 % respektive 52 % av anropen lyckades och båda drabbades av många rate‑limits, vilket har lett till svarstider på över 15 s. Mistral ligger mitt emellan med 83 % lyckade anrop och 7 s svarstid, medan Deepseek helt misslyckades (0 % ok). **Rekommendation:** prioritera Groq som primär leverantör, håll Mistral som sekundär fallback och de‑aktivera Cloudflare och Gemini tills deras rate‑limit‑kapacitet kan ökas; Deepseek bör tas bort tills problemet är åtgärdat.
