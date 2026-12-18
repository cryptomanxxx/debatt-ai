---
date: 2026-12-18
type: ai-performance
overall_health_24h: 71.8
overall_health_7d: 65.8
total_calls_24h: 407
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "cloudflare", "gemini", "deepseek"]
config_uppdaterad: "2026-12-18 08:57 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 94
    ok: 94
    rate_limits: 0
    errors: 0
    snitt_ms: 1293
  mistral:
    anrop: 138
    ok: 108
    rate_limits: 30
    errors: 0
    snitt_ms: 5773
  cloudflare:
    anrop: 98
    ok: 67
    rate_limits: 22
    errors: 9
    snitt_ms: 9213
  gemini:
    anrop: 36
    ok: 11
    rate_limits: 21
    errors: 4
    snitt_ms: 27119
  deepseek:
    anrop: 24
    ok: 0
    rate_limits: 0
    errors: 24
    snitt_ms: null
---

# AI Provider Performance — 2026-12-18

## Hälsostatus

🟡 **71.8%** lyckade anrop senaste 24h · 407 anrop totalt
🟡 **65.8%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 94 anrop · 94 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 94 | 94 (100%) | 0 (0%) | 0 | 1293 ms | 100% ok · 600 ms |
| 🟡 `mistral` | 138 | 108 (78.3%) | 30 (21.7%) | 0 | 5773 ms | 20% ok · 970 ms |
| 🟡 `cloudflare` | 98 | 67 (68.4%) | 22 (22.4%) | 9 | 9213 ms | 100% ok · 3750 ms |
| 🔴 `gemini` | 36 | 11 (30.6%) | 21 (58.3%) | 4 | 27119 ms | 90% ok · 2800 ms |
| 🔴 `deepseek` | 24 | 0 (0%) | 0 (0%) | 24 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → cloudflare → gemini → deepseek`

*(Benchmark senast körde: 2026-12-18 08:57 UTC)*

## 7-Dagars Trend

```
  🟢 groq             98.4% ok   (193 anrop, 3 rl, 0 err)
  🟡 mistral          77.5% ok   (364 anrop, 82 rl, 0 err)
  🟡 cloudflare       59% ok   (200 anrop, 66 rl, 16 err)
  🔴 gemini           33.8% ok   (142 anrop, 68 rl, 26 err)
  🔴 deepseek         0% ok   (70 anrop, 0 rl, 70 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 11/36 ok (30.6%), 21 rate-limits, 4 errors
- **`deepseek`**: 0/24 ok (0%), 0 rate-limits, 24 errors

## Analys

Under de senaste 24 timmarna har Groq levererat stabil prestanda med 94 anrop och 100 % lyckade svar utan några rate‑limits (medel‑latens 1,3 s). Mistral presterade acceptabelt men hade 30 rate‑limits och en genomsnittlig svarstid på 5,8 s, vilket sänkte dess framgångsgrad till 78 %. Cloudflare och Gemini har betydligt sämre resultat – Cloudflare klarade endast 68 % av anropen med 22 rate‑limits och en latens på 9,2 s, medan Gemini nådde bara 30 % utan att återhämta sig från långa svarstider (27 s). Deepseek har för närvarande ingen fungerande trafik (0 % ok).  

**Rekommendation (prioriterad):** behåll Groq som primär leverantör, flytta så mycket trafik som möjligt från Gemini och Deepseek till Mistral (med övervakning av rate‑limits) och använd Cloudflare endast som sekundär fallback tills dess prestanda förbättras.
