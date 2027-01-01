---
date: 2027-01-01
type: ai-performance
overall_health_24h: 65.7
overall_health_7d: 67.8
total_calls_24h: 381
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "gemini", "cloudflare", "deepseek"]
config_uppdaterad: "2027-01-01 10:22 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 84
    ok: 84
    rate_limits: 0
    errors: 0
    snitt_ms: 1150
  mistral:
    anrop: 125
    ok: 96
    rate_limits: 29
    errors: 0
    snitt_ms: 4137
  gemini:
    anrop: 51
    ok: 15
    rate_limits: 28
    errors: 8
    snitt_ms: 22469
  cloudflare:
    anrop: 85
    ok: 48
    rate_limits: 22
    errors: 15
    snitt_ms: 12262
  deepseek:
    anrop: 25
    ok: 0
    rate_limits: 0
    errors: 25
    snitt_ms: null
---

# AI Provider Performance — 2027-01-01

## Hälsostatus

🟡 **65.7%** lyckade anrop senaste 24h · 381 anrop totalt
🟡 **67.8%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 84 anrop · 84 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 84 | 84 (100%) | 0 (0%) | 0 | 1150 ms | 100% ok · 510 ms |
| 🟡 `mistral` | 125 | 96 (76.8%) | 29 (23.2%) | 0 | 4137 ms | 20% ok · 1010 ms |
| 🔴 `gemini` | 51 | 15 (29.4%) | 28 (54.9%) | 8 | 22469 ms | 100% ok · 3110 ms |
| 🟡 `cloudflare` | 85 | 48 (56.5%) | 22 (25.9%) | 15 | 12262 ms | 0% ok · 0 ms |
| 🔴 `deepseek` | 25 | 0 (0%) | 0 (0%) | 25 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → gemini → cloudflare → deepseek`

*(Benchmark senast körde: 2027-01-01 10:22 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (251 anrop, 0 rl, 0 err)
  🟡 mistral          78.1% ok   (324 anrop, 71 rl, 0 err)
  🔴 gemini           37.2% ok   (145 anrop, 62 rl, 29 err)
  🟡 cloudflare       53.3% ok   (195 anrop, 58 rl, 33 err)
  🔴 deepseek         0% ok   (61 anrop, 0 rl, 61 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 15/51 ok (29.4%), 28 rate-limits, 8 errors
- **`deepseek`**: 0/25 ok (0%), 0 rate-limits, 25 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 84 anrop och 100 % lyckade svar utan någon rate‑limit, men svarstiden ligger på 1 150 ms. Mistral levererade 125 anrop men bara 76,8 % lyckade och drabbades av 29 rate‑limits, med en genomsnittlig svarstid på 4 137 ms. Gemini och Cloudflare har betydligt sämre resultat: Gemini hade endast 29,4 % lyckade anrop och 28 rate‑limits (22 469 ms svarstid), medan Cloudflare nådde 56,5 % utan att nå 50 % ok‑gränsen (12 262 ms). Deepseek misslyckades helt (0 % ok) och bör undvikas helt tills problemet är löst.  

**Rekommendation (prioriterad):** fortsätt använda Groq som primär leverantör, flytta så mycket trafik som möjligt från Mistral till Groq; håll Gemini och Cloudflare som sekundära fallback‑alternativ och avaktivera Deepseek tills stabilitet återställs.
