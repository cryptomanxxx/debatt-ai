---
date: 2026-12-05
type: ai-performance
overall_health_24h: 66.6
overall_health_7d: 68.1
total_calls_24h: 382
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "gemini", "cloudflare", "deepseek"]
config_uppdaterad: "2026-12-05 11:16 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 77
    ok: 77
    rate_limits: 0
    errors: 0
    snitt_ms: 1259
  mistral:
    anrop: 138
    ok: 109
    rate_limits: 29
    errors: 0
    snitt_ms: 5957
  gemini:
    anrop: 63
    ok: 23
    rate_limits: 27
    errors: 13
    snitt_ms: 13647
  cloudflare:
    anrop: 77
    ok: 44
    rate_limits: 23
    errors: 10
    snitt_ms: 7545
  deepseek:
    anrop: 25
    ok: 0
    rate_limits: 0
    errors: 25
    snitt_ms: null
---

# AI Provider Performance — 2026-12-05

## Hälsostatus

🟡 **66.6%** lyckade anrop senaste 24h · 382 anrop totalt
🟡 **68.1%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 77 anrop · 77 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 77 | 77 (100%) | 0 (0%) | 0 | 1259 ms | 100% ok · 660 ms |
| 🟡 `mistral` | 138 | 109 (79%) | 29 (21%) | 0 | 5957 ms | 20% ok · 1000 ms |
| 🔴 `gemini` | 63 | 23 (36.5%) | 27 (42.9%) | 13 | 13647 ms | 100% ok · 4410 ms |
| 🟡 `cloudflare` | 77 | 44 (57.1%) | 23 (29.9%) | 10 | 7545 ms | 0% ok · 0 ms |
| 🔴 `deepseek` | 25 | 0 (0%) | 0 (0%) | 25 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → gemini → cloudflare → deepseek`

*(Benchmark senast körde: 2026-12-05 11:16 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (240 anrop, 0 rl, 0 err)
  🟢 mistral          80.2% ok   (328 anrop, 65 rl, 0 err)
  🔴 gemini           38.5% ok   (169 anrop, 74 rl, 30 err)
  🟡 cloudflare       53.3% ok   (182 anrop, 60 rl, 25 err)
  🔴 deepseek         0% ok   (58 anrop, 0 rl, 58 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 23/63 ok (36.5%), 27 rate-limits, 13 errors
- **`deepseek`**: 0/25 ok (0%), 0 rate-limits, 25 errors

## Analys

Under de senaste 24 timmarna har Groq levererat stabil prestanda med 77 anrop och 100 % lyckade svar utan några rate‑limits (medel‑latens 1 259 ms). Mistral presterade acceptabelt med 138 anrop men bara 79 % lyckade svar och 29 rate‑limits, vilket förlängde svarstiden till ca 5,9 s. Gemini och Cloudflare har betydligt sämre resultat: Gemini har endast 36,5 % lyckade anrop (27 rate‑limits) och en medel‑latens på 13,6 s, medan Cloudflare ligger på 57,1 % lyckade svar med 23 rate‑limits och 7,5 s latens. Deepseek är helt otillgänglig (0 % lyckade anrop).  

**Rekommendation (prioriterad):** Fortsätt att prioritera Groq som primär leverantör, flytta så mycket trafik som möjligt från Mistral till Groq (utan att överskrida den uppskattade TPD‑kvoten på ~144 k). Sätt in en sekundär fallback på Mistral med strikt throttling, och undvik Gemini, Cloudflare och Deepseek tills deras stabilitet förbättras.
