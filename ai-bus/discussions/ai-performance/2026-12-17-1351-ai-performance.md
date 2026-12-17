---
date: 2026-12-17
type: ai-performance
overall_health_24h: 65.9
overall_health_7d: 64.5
total_calls_24h: 382
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "gemini", "cloudflare", "deepseek"]
config_uppdaterad: "2026-12-17 08:59 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 67
    ok: 67
    rate_limits: 0
    errors: 0
    snitt_ms: 1450
  mistral:
    anrop: 137
    ok: 106
    rate_limits: 31
    errors: 0
    snitt_ms: 5201
  gemini:
    anrop: 60
    ok: 21
    rate_limits: 29
    errors: 10
    snitt_ms: 15125
  cloudflare:
    anrop: 82
    ok: 51
    rate_limits: 24
    errors: 7
    snitt_ms: 12552
  deepseek:
    anrop: 26
    ok: 0
    rate_limits: 0
    errors: 26
    snitt_ms: null
---

# AI Provider Performance — 2026-12-17

## Hälsostatus

🟡 **65.9%** lyckade anrop senaste 24h · 382 anrop totalt
🟡 **64.5%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 67 anrop · 67 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 67 | 67 (100%) | 0 (0%) | 0 | 1450 ms | 100% ok · 730 ms |
| 🟡 `mistral` | 137 | 106 (77.4%) | 31 (22.6%) | 0 | 5201 ms | 20% ok · 970 ms |
| 🔴 `gemini` | 60 | 21 (35%) | 29 (48.3%) | 10 | 15125 ms | 100% ok · 1830 ms |
| 🟡 `cloudflare` | 82 | 51 (62.2%) | 24 (29.3%) | 7 | 12552 ms | 100% ok · 3170 ms |
| 🔴 `deepseek` | 26 | 0 (0%) | 0 (0%) | 26 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → gemini → cloudflare → deepseek`

*(Benchmark senast körde: 2026-12-17 08:59 UTC)*

## 7-Dagars Trend

```
  🟢 groq             98.7% ok   (234 anrop, 3 rl, 0 err)
  🟡 mistral          78.9% ok   (375 anrop, 79 rl, 0 err)
  🔴 gemini           29.7% ok   (145 anrop, 73 rl, 29 err)
  🔴 cloudflare       40.6% ok   (155 anrop, 77 rl, 15 err)
  🔴 deepseek         0% ok   (72 anrop, 0 rl, 72 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 21/60 ok (35%), 29 rate-limits, 10 errors
- **`deepseek`**: 0/26 ok (0%), 0 rate-limits, 26 errors

## Analys

Under de senaste 24 timmarna har Groq levererat stabil prestanda med 67 anrop och 100 % lyckade svar utan några rate‑limits (medel‑latens 1 450 ms). Mistral presterade acceptabelt men har en hög rate‑limit‑träff (31) och endast 77,4 % lyckade anrop (medel‑latens 5 201 ms). Gemini och Cloudflare visar betydande problem: Gemini har bara 35 % lyckade anrop och 29 rate‑limits (medel‑latens 15 125 ms), medan Cloudflare ligger på 62,2 % lyckade anrop med 24 rate‑limits (medel‑latens 12 552 ms). Deepseek är helt otillgänglig (0 % lyckade anrop).  

**Rekommendation (prioriterad):** behåll Groq som primär leverantör, flytta så mycket trafik som möjligt från Gemini och Deepseek till Mistral (med övervakning av rate‑limits), och använd Cloudflare endast som sekundär fallback tills dess stabilitet förbättras.
