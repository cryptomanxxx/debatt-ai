---
date: 2026-12-04
type: ai-performance
overall_health_24h: 70.1
overall_health_7d: 68
total_calls_24h: 289
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "cloudflare", "deepseek"]
ranked_order: ["groq", "mistral", "gemini", "cloudflare", "deepseek"]
config_uppdaterad: "2026-12-04 03:38 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 86
    ok: 86
    rate_limits: 0
    errors: 0
    snitt_ms: 1181
  mistral:
    anrop: 90
    ok: 72
    rate_limits: 18
    errors: 0
    snitt_ms: 8290
  gemini:
    anrop: 46
    ok: 18
    rate_limits: 17
    errors: 11
    snitt_ms: 13046
  cloudflare:
    anrop: 36
    ok: 16
    rate_limits: 15
    errors: 5
    snitt_ms: 36473
  deepseek:
    anrop: 16
    ok: 0
    rate_limits: 0
    errors: 16
    snitt_ms: null
---

# AI Provider Performance — 2026-12-04

## Hälsostatus

🟡 **70.1%** lyckade anrop senaste 24h · 289 anrop totalt
🟡 **68%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 86 anrop · 86 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 86 | 86 (100%) | 0 (0%) | 0 | 1181 ms | 100% ok · 640 ms |
| 🟢 `mistral` | 90 | 72 (80%) | 18 (20%) | 0 | 8290 ms | 30% ok · 1110 ms |
| 🔴 `gemini` | 46 | 18 (39.1%) | 17 (37%) | 11 | 13046 ms | 100% ok · 3350 ms |
| 🔴 `cloudflare` | 36 | 16 (44.4%) | 15 (41.7%) | 5 | 36473 ms | 0% ok · 0 ms |
| 🔴 `deepseek` | 16 | 0 (0%) | 0 (0%) | 16 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → gemini → cloudflare → deepseek`

*(Benchmark senast körde: 2026-12-04 03:38 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (234 anrop, 0 rl, 0 err)
  🟢 mistral          83% ok   (324 anrop, 55 rl, 0 err)
  🔴 gemini           35.7% ok   (168 anrop, 82 rl, 26 err)
  🟡 cloudflare       50% ok   (190 anrop, 67 rl, 28 err)
  🔴 deepseek         0% ok   (51 anrop, 0 rl, 51 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 18/46 ok (39.1%), 17 rate-limits, 11 errors
- **`cloudflare`**: 16/36 ok (44.4%), 15 rate-limits, 5 errors
- **`deepseek`**: 0/16 ok (0%), 0 rate-limits, 16 errors

## Analys

Under de senaste 24 timmarna har **Groq** presterat stabilt med 86 anrop och 100 % lyckade svar (ingen rate‑limit) och en medel‑latens på 1 181 ms. **Mistral** levererade 90 anrop men bara 80 % utan fel och drabbades av 18 rate‑limits, vilket förlängde svarstiden till 8,29 s. **Gemini**, **Cloudflare** och **Deepseek** har betydligt sämre resultat: Gemini klarade endast 39 % av anropen (17 rate‑limits, 13 s latens), Cloudflare 44 % (15 rate‑limits, 36 s latens) och Deepseek misslyckades med alla 16 anrop.  

**Rekommendation (prioriterad):** fortsätt att prioritera Groq som primär leverantör, flytta så mycket trafik som möjligt från Mistral till Groq (utnyttja de extra nycklarna), och avaktivera Gemini, Cloudflare och Deepseek tills deras stabilitet förbättras.
