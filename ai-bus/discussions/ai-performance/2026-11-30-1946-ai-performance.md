---
date: 2026-11-30
type: ai-performance
overall_health_24h: 14.9
overall_health_7d: 26.5
total_calls_24h: 654
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["cloudflare", "gemini", "mistral", "deepseek"]
ranked_order: ["groq", "cloudflare", "gemini", "mistral", "deepseek"]
config_uppdaterad: "2026-11-30 12:27 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 70
    ok: 70
    rate_limits: 0
    errors: 0
    snitt_ms: 1234
  cloudflare:
    anrop: 40
    ok: 7
    rate_limits: 28
    errors: 5
    snitt_ms: 13430
  gemini:
    anrop: 52
    ok: 17
    rate_limits: 29
    errors: 6
    snitt_ms: 16061
  mistral:
    anrop: 440
    ok: 0
    rate_limits: 0
    errors: 440
    snitt_ms: null
  deepseek:
    anrop: 29
    ok: 0
    rate_limits: 0
    errors: 29
    snitt_ms: null
---

# AI Provider Performance — 2026-11-30

## Hälsostatus

🔴 **14.9%** lyckade anrop senaste 24h · 654 anrop totalt
🔴 **26.5%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 70 anrop · 70 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 70 | 70 (100%) | 0 (0%) | 0 | 1234 ms | 100% ok · 650 ms |
| 🔴 `cloudflare` | 40 | 7 (17.5%) | 28 (70%) | 5 | 13430 ms | 0% ok · 0 ms |
| 🔴 `gemini` | 52 | 17 (32.7%) | 29 (55.8%) | 6 | 16061 ms | 100% ok · 780 ms |
| 🔴 `mistral` | 440 | 0 (0%) | 0 (0%) | 440 | – | 0% ok · 0 ms |
| 🔴 `deepseek` | 29 | 0 (0%) | 0 (0%) | 29 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → cloudflare → gemini → mistral → deepseek`

*(Benchmark senast körde: 2026-11-30 12:27 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (74 anrop, 0 rl, 0 err)
  🟡 cloudflare       76.7% ok   (215 anrop, 39 rl, 11 err)
  🔴 gemini           28.4% ok   (67 anrop, 42 rl, 6 err)
  🔴 mistral          0% ok   (578 anrop, 0 rl, 578 err)
  🔴 deepseek         0% ok   (40 anrop, 0 rl, 40 err)
```

## ⚠️ Problemleverantörer

- **`cloudflare`**: 7/40 ok (17.5%), 28 rate-limits, 5 errors
- **`gemini`**: 17/52 ok (32.7%), 29 rate-limits, 6 errors
- **`mistral`**: 0/440 ok (0%), 0 rate-limits, 440 errors
- **`deepseek`**: 0/29 ok (0%), 0 rate-limits, 29 errors

## Analys

Under de senaste 24 timmarna har Groq levererat stabil prestanda med 70 anrop och 100 % lyckade svar utan någon rate‑limit, men svarstiden är relativt hög (≈1,2 s). Cloudflare och Gemini har kraftigt försämrad tillgänglighet – endast 17,5 % respektive 32,7 % av anropen lyckas och båda drabbas av många rate‑limits, vilket ger svarstider på över 13 s. Mistral och Deepseek har ingen funktionell kapacitet alls (0 % lyckade anrop) och bör betraktas som helt otillgängliga. **Prioriterad rekommendation:** flytta så mycket trafik som möjligt till Groq, minska beroendet av Cloudflare och Gemini genom att justera fallback‑ordningen, och avaktivera Mistral samt Deepseek tills deras stabilitet återställs.
