---
date: 2026-12-25
type: ai-performance
overall_health_24h: 68.9
overall_health_7d: 67.3
total_calls_24h: 386
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "gemini", "cloudflare", "deepseek"]
config_uppdaterad: "2026-12-25 09:36 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 86
    ok: 86
    rate_limits: 0
    errors: 0
    snitt_ms: 1173
  mistral:
    anrop: 128
    ok: 99
    rate_limits: 29
    errors: 0
    snitt_ms: 5282
  gemini:
    anrop: 61
    ok: 27
    rate_limits: 22
    errors: 12
    snitt_ms: 24569
  cloudflare:
    anrop: 84
    ok: 52
    rate_limits: 23
    errors: 9
    snitt_ms: 9648
  deepseek:
    anrop: 24
    ok: 0
    rate_limits: 0
    errors: 24
    snitt_ms: null
---

# AI Provider Performance — 2026-12-25

## Hälsostatus

🟡 **68.9%** lyckade anrop senaste 24h · 386 anrop totalt
🟡 **67.3%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 86 anrop · 86 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 86 | 86 (100%) | 0 (0%) | 0 | 1173 ms | 100% ok · 510 ms |
| 🟡 `mistral` | 128 | 99 (77.3%) | 29 (22.7%) | 0 | 5282 ms | 40% ok · 940 ms |
| 🔴 `gemini` | 61 | 27 (44.3%) | 22 (36.1%) | 12 | 24569 ms | 90% ok · 2420 ms |
| 🟡 `cloudflare` | 84 | 52 (61.9%) | 23 (27.4%) | 9 | 9648 ms | 0% ok · 0 ms |
| 🔴 `deepseek` | 24 | 0 (0%) | 0 (0%) | 24 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → gemini → cloudflare → deepseek`

*(Benchmark senast körde: 2026-12-25 09:36 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (227 anrop, 0 rl, 0 err)
  🟡 mistral          78.1% ok   (343 anrop, 75 rl, 0 err)
  🔴 gemini           37.6% ok   (165 anrop, 61 rl, 42 err)
  🟡 cloudflare       57.4% ok   (197 anrop, 64 rl, 20 err)
  🔴 deepseek         0% ok   (64 anrop, 0 rl, 64 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 27/61 ok (44.3%), 22 rate-limits, 12 errors
- **`deepseek`**: 0/24 ok (0%), 0 rate-limits, 24 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 86 anrop och 100 % lyckade svar (ingen rate‑limit) men en relativt hög svarstid på 1 173 ms. Mistral har hanterat flest anrop (128) men bara 77,3 % klarade utan fel och drabbades av 29 rate‑limits, vilket förlänger svarstiden till 5 282 ms. Gemini och Cloudflare visar betydande problem: Gemini lyckas endast i 44,3 % av 61 anrop med 22 rate‑limits och en genomsnittlig svarstid på 24 569 ms, medan Cloudflare har 61,9 % lyckade anrop (23 rate‑limits) och 9 648 ms svarstid. Deepseek har för närvarande 0 % lyckade anrop och bör undvikas helt.

**Rekommendation (prioriterad):** Använd Groq som primär leverantör, fall tillbaka till Mistral vid hög belastning och håll Gemini, Cloudflare samt Deepseek i reserv‑ eller avstängningsläge tills deras fel- och latensnivåer förbättras.
