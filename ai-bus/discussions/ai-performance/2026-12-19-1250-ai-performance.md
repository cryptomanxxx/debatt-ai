---
date: 2026-12-19
type: ai-performance
overall_health_24h: 69.5
overall_health_7d: 72
total_calls_24h: 391
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "cloudflare", "deepseek"]
ranked_order: ["groq", "mistral", "gemini", "cloudflare", "deepseek"]
config_uppdaterad: "2026-12-19 08:43 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 83
    ok: 83
    rate_limits: 0
    errors: 0
    snitt_ms: 1291
  mistral:
    anrop: 147
    ok: 118
    rate_limits: 29
    errors: 0
    snitt_ms: 6959
  gemini:
    anrop: 47
    ok: 20
    rate_limits: 26
    errors: 1
    snitt_ms: 22324
  cloudflare:
    anrop: 63
    ok: 34
    rate_limits: 26
    errors: 3
    snitt_ms: 11544
  deepseek:
    anrop: 27
    ok: 0
    rate_limits: 0
    errors: 27
    snitt_ms: null
---

# AI Provider Performance — 2026-12-19

## Hälsostatus

🟡 **69.5%** lyckade anrop senaste 24h · 391 anrop totalt
🟡 **72%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 83 anrop · 83 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 83 | 83 (100%) | 0 (0%) | 0 | 1291 ms | 100% ok · 540 ms |
| 🟢 `mistral` | 147 | 118 (80.3%) | 29 (19.7%) | 0 | 6959 ms | 20% ok · 1610 ms |
| 🔴 `gemini` | 47 | 20 (42.6%) | 26 (55.3%) | 1 | 22324 ms | 100% ok · 870 ms |
| 🟡 `cloudflare` | 63 | 34 (54%) | 26 (41.3%) | 3 | 11544 ms | 0% ok · 0 ms |
| 🔴 `deepseek` | 27 | 0 (0%) | 0 (0%) | 27 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → gemini → cloudflare → deepseek`

*(Benchmark senast körde: 2026-12-19 08:43 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (217 anrop, 0 rl, 0 err)
  🟡 mistral          79.3% ok   (338 anrop, 70 rl, 0 err)
  🔴 gemini           42.1% ok   (114 anrop, 56 rl, 10 err)
  🟡 cloudflare       67.9% ok   (224 anrop, 53 rl, 19 err)
  🔴 deepseek         0% ok   (58 anrop, 0 rl, 58 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 20/47 ok (42.6%), 26 rate-limits, 1 errors
- **`cloudflare`**: 34/63 ok (54%), 26 rate-limits, 3 errors
- **`deepseek`**: 0/27 ok (0%), 0 rate-limits, 27 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 83 anrop och 100 % lyckade svar (ingen rate‑limit) och en medel‑latens på 1 291 ms. Mistral levererade 147 anrop men bara 80,3 % klarade, med 29 rate‑limits och en hög latens på 7 959 ms. Gemini och Cloudflare har betydligt sämre resultat – Gemini lyckades endast 42,6 % av 47 anrop (26 rate‑limits, 22 324 ms) och Cloudflare 54 % av 63 anrop (26 rate‑limits, 11 544 ms). Deepseek har för närvarande 0 % framgång och bör undvikas helt.

**Rekommendation (prioriterad):** 1️⃣ Fortsätt använda Groq som huvudprovider. 2️⃣ Använd Mistral som sekundär fallback men övervaka rate‑limit‑situationen. 3️⃣ Inaktivera Gemini, Cloudflare och Deepseek tills deras tillförlitlighet förbättras.
