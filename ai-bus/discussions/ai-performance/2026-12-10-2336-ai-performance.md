---
date: 2026-12-10
type: ai-performance
overall_health_24h: 76
overall_health_7d: 76.2
total_calls_24h: 481
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "gemini", "cloudflare", "deepseek"]
config_uppdaterad: "2026-12-10 17:22 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 81
    ok: 81
    rate_limits: 0
    errors: 0
    snitt_ms: 1338
  mistral:
    anrop: 145
    ok: 114
    rate_limits: 31
    errors: 0
    snitt_ms: 5861
  gemini:
    anrop: 64
    ok: 36
    rate_limits: 25
    errors: 3
    snitt_ms: 5751
  cloudflare:
    anrop: 165
    ok: 133
    rate_limits: 24
    errors: 8
    snitt_ms: 6349
  deepseek:
    anrop: 24
    ok: 0
    rate_limits: 0
    errors: 24
    snitt_ms: null
---

# AI Provider Performance — 2026-12-10

## Hälsostatus

🟡 **76%** lyckade anrop senaste 24h · 481 anrop totalt
🟡 **76.2%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 81 anrop · 81 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 81 | 81 (100%) | 0 (0%) | 0 | 1338 ms | 100% ok · 720 ms |
| 🟡 `mistral` | 145 | 114 (78.6%) | 31 (21.4%) | 0 | 5861 ms | 20% ok · 860 ms |
| 🟡 `gemini` | 64 | 36 (56.3%) | 25 (39.1%) | 3 | 5751 ms | 100% ok · 1840 ms |
| 🟢 `cloudflare` | 165 | 133 (80.6%) | 24 (14.5%) | 8 | 6349 ms | 0% ok · 0 ms |
| 🔴 `deepseek` | 24 | 0 (0%) | 0 (0%) | 24 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → gemini → cloudflare → deepseek`

*(Benchmark senast körde: 2026-12-10 17:22 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (192 anrop, 0 rl, 0 err)
  🟢 mistral          81.1% ok   (328 anrop, 62 rl, 0 err)
  🟡 gemini           51.2% ok   (123 anrop, 48 rl, 12 err)
  🟡 cloudflare       78.2% ok   (294 anrop, 47 rl, 17 err)
  🔴 deepseek         0% ok   (48 anrop, 0 rl, 48 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 36/64 ok (56.3%), 25 rate-limits, 3 errors
- **`deepseek`**: 0/24 ok (0%), 0 rate-limits, 24 errors

## Analys

Under de senaste 24 timmarna har Groq levererat stabil prestanda med 81 anrop och 100 % lyckade svar utan någon rate‑limit, men svarstiden är relativt hög (≈1,3 s). Mistral och Cloudflare visar rimlig tillgänglighet (78,6 % respektive 80,6 % ok) men drabbas av betydande rate‑limits och långa svarstider (≈5,8 s respektive 6,3 s). Gemini och Deepseek är kritiska: Gemini har bara 56,3 % lyckade anrop och 25 rate‑limits, medan Deepseek misslyckas helt (0 % ok). **Rekommendation:** prioritera Groq som primär leverantör, flytta så mycket trafik som möjligt från Gemini och Deepseek till Mistral/Cloudflare och övervaka rate‑limit‑gränserna för att eventuellt lägga till fler Groq‑nycklar eller öka kvoten.
