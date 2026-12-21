---
date: 2026-12-21
type: ai-performance
overall_health_24h: 63.8
overall_health_7d: 76.3
total_calls_24h: 277
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["cloudflare", "gemini", "deepseek"]
ranked_order: ["groq", "cloudflare", "mistral", "gemini", "deepseek"]
config_uppdaterad: "2026-12-21 09:49 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 80
    ok: 80
    rate_limits: 0
    errors: 0
    snitt_ms: 1329
  cloudflare:
    anrop: 26
    ok: 0
    rate_limits: 26
    errors: 0
    snitt_ms: null
  mistral:
    anrop: 101
    ok: 79
    rate_limits: 22
    errors: 0
    snitt_ms: 6453
  gemini:
    anrop: 47
    ok: 17
    rate_limits: 20
    errors: 10
    snitt_ms: 18256
  deepseek:
    anrop: 22
    ok: 0
    rate_limits: 0
    errors: 22
    snitt_ms: null
---

# AI Provider Performance — 2026-12-21

## Hälsostatus

🟡 **63.8%** lyckade anrop senaste 24h · 277 anrop totalt
🟡 **76.3%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 80 anrop · 80 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 80 | 80 (100%) | 0 (0%) | 0 | 1329 ms | 100% ok · 500 ms |
| 🔴 `cloudflare` | 26 | 0 (0%) | 26 (100%) | 0 | – | 0% ok · 0 ms |
| 🟡 `mistral` | 101 | 79 (78.2%) | 22 (21.8%) | 0 | 6453 ms | 20% ok · 980 ms |
| 🔴 `gemini` | 47 | 17 (36.2%) | 20 (42.6%) | 10 | 18256 ms | 90% ok · 2900 ms |
| 🔴 `deepseek` | 22 | 0 (0%) | 0 (0%) | 22 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → cloudflare → mistral → gemini → deepseek`

*(Benchmark senast körde: 2026-12-21 09:49 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (181 anrop, 0 rl, 0 err)
  🟢 cloudflare       84.1% ok   (389 anrop, 54 rl, 8 err)
  🟡 mistral          77.9% ok   (253 anrop, 56 rl, 0 err)
  🔴 gemini           41.1% ok   (107 anrop, 50 rl, 13 err)
  🔴 deepseek         0% ok   (52 anrop, 0 rl, 52 err)
```

## ⚠️ Problemleverantörer

- **`cloudflare`**: 0/26 ok (0%), 26 rate-limits, 0 errors
- **`gemini`**: 17/47 ok (36.2%), 20 rate-limits, 10 errors
- **`deepseek`**: 0/22 ok (0%), 0 rate-limits, 22 errors

## Analys

Under de senaste 24 timmarna har Groq levererat stabil prestanda med 80 anrop, 100 % lyckade svar och en genomsnittlig svarstid på 1 329 ms utan några rate‑limits. Mistral presterade acceptabelt (78 % lyckade anrop) men drabbades av 22 rate‑limits och en hög svarstid på 6 453 ms. Både Cloudflare och Gemini har allvarliga problem: Cloudflare har 100 % misslyckade anrop och 26 rate‑limits, medan Gemini bara lyckas med 36 % av anropen och har en extrem svarstid på 18 256 ms. Deepseek har ingen funktionell kapacitet (0 % lyckade anrop).  

**Rekommendation (prioriterad):** 1️⃣ Fortsätt använda Groq som primär leverantör. 2️⃣ Använd Mistral som sekundär fallback med övervakning av rate‑limits. 3️⃣ Inaktivera Cloudflare, Gemini och Deepseek tills deras stabilitet återställs eller ersätt dem med alternativa leverantörer.
