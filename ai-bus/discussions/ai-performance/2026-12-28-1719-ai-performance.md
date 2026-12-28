---
date: 2026-12-28
type: ai-performance
overall_health_24h: 70.8
overall_health_7d: 72.3
total_calls_24h: 298
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "gemini", "cloudflare", "deepseek"]
config_uppdaterad: "2026-12-28 10:29 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 59
    ok: 59
    rate_limits: 0
    errors: 0
    snitt_ms: 1221
  mistral:
    anrop: 106
    ok: 84
    rate_limits: 22
    errors: 0
    snitt_ms: 5936
  gemini:
    anrop: 46
    ok: 20
    rate_limits: 18
    errors: 8
    snitt_ms: 24573
  cloudflare:
    anrop: 64
    ok: 43
    rate_limits: 19
    errors: 2
    snitt_ms: 9545
  deepseek:
    anrop: 16
    ok: 0
    rate_limits: 0
    errors: 16
    snitt_ms: null
---

# AI Provider Performance — 2026-12-28

## Hälsostatus

🟡 **70.8%** lyckade anrop senaste 24h · 298 anrop totalt
🟡 **72.3%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 59 anrop · 59 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 59 | 59 (100%) | 0 (0%) | 0 | 1221 ms | 100% ok · 580 ms |
| 🟡 `mistral` | 106 | 84 (79.2%) | 22 (20.8%) | 0 | 5936 ms | 20% ok · 1030 ms |
| 🔴 `gemini` | 46 | 20 (43.5%) | 18 (39.1%) | 8 | 24573 ms | 90% ok · 1320 ms |
| 🟡 `cloudflare` | 64 | 43 (67.2%) | 19 (29.7%) | 2 | 9545 ms | 0% ok · 0 ms |
| 🔴 `deepseek` | 16 | 0 (0%) | 0 (0%) | 16 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → gemini → cloudflare → deepseek`

*(Benchmark senast körde: 2026-12-28 10:29 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (195 anrop, 0 rl, 0 err)
  🟢 mistral          80.3% ok   (274 anrop, 54 rl, 0 err)
  🔴 gemini           48.8% ok   (127 anrop, 48 rl, 17 err)
  🟡 cloudflare       68.3% ok   (344 anrop, 51 rl, 58 err)
  🔴 deepseek         0% ok   (45 anrop, 0 rl, 45 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 20/46 ok (43.5%), 18 rate-limits, 8 errors
- **`deepseek`**: 0/16 ok (0%), 0 rate-limits, 16 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 59 anrop och 100 % lyckade svar utan några rate‑limits (medel‑latens 1,2 s). Mistral levererade 106 anrop men bara 79 % lyckades och drabbades av 22 rate‑limits, vilket förlängde svarstiden till ca 6 s. Gemini och Deepseek har tydliga problem: Gemini klarade endast 43 % av 46 anrop och hade 18 rate‑limits samt mycket hög latens (≈24 s), medan Deepseek misslyckades med samtliga 16 anrop.  

**Rekommendation (i prioriteringsordning):** 1️⃣ Fortsätt använda Groq som primär leverantör. 2️⃣ Använd Mistral som sekundär fallback men övervaka rate‑limit‑användning och överväg att minska anropsfrekvensen. 3️⃣ Undvik Gemini och Deepseek tills deras stabilitet förbättras; byt till Cloudflare endast om Groq och Mistral blir otillgängliga.
