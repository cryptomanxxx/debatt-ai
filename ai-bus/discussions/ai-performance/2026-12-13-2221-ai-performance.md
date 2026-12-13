---
date: 2026-12-13
type: ai-performance
overall_health_24h: 73.3
overall_health_7d: 71.7
total_calls_24h: 406
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "cloudflare", "mistral", "gemini", "deepseek"]
config_uppdaterad: "2026-12-13 16:45 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 69
    ok: 69
    rate_limits: 0
    errors: 0
    snitt_ms: 1262
  cloudflare:
    anrop: 115
    ok: 85
    rate_limits: 20
    errors: 10
    snitt_ms: 9078
  mistral:
    anrop: 133
    ok: 107
    rate_limits: 24
    errors: 2
    snitt_ms: 9118
  gemini:
    anrop: 52
    ok: 24
    rate_limits: 19
    errors: 9
    snitt_ms: 16590
  deepseek:
    anrop: 20
    ok: 0
    rate_limits: 0
    errors: 20
    snitt_ms: null
---

# AI Provider Performance — 2026-12-13

## Hälsostatus

🟡 **73.3%** lyckade anrop senaste 24h · 406 anrop totalt
🟡 **71.7%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 69 anrop · 69 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 69 | 69 (100%) | 0 (0%) | 0 | 1262 ms | 100% ok · 620 ms |
| 🟡 `cloudflare` | 115 | 85 (73.9%) | 20 (17.4%) | 10 | 9078 ms | 100% ok · 3850 ms |
| 🟢 `mistral` | 133 | 107 (80.5%) | 24 (18%) | 2 | 9118 ms | 20% ok · 1110 ms |
| 🔴 `gemini` | 52 | 24 (46.2%) | 19 (36.5%) | 9 | 16590 ms | 100% ok · 810 ms |
| 🔴 `deepseek` | 20 | 0 (0%) | 0 (0%) | 20 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → cloudflare → mistral → gemini → deepseek`

*(Benchmark senast körde: 2026-12-13 16:45 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (211 anrop, 0 rl, 0 err)
  🟡 cloudflare       66.8% ok   (247 anrop, 56 rl, 26 err)
  🟡 mistral          79.2% ok   (327 anrop, 66 rl, 2 err)
  🔴 gemini           49.6% ok   (141 anrop, 55 rl, 16 err)
  🔴 deepseek         0% ok   (57 anrop, 0 rl, 57 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 24/52 ok (46.2%), 19 rate-limits, 9 errors
- **`deepseek`**: 0/20 ok (0%), 0 rate-limits, 20 errors

## Analys

Under de senaste 24 timmarna har **Groq** levererat stabil prestanda med 69 anrop och 100 % lyckade svar (ingen rate‑limit) men en relativt hög svarstid på 1 262 ms. **Cloudflare** och **Mistral** visar betydligt lägre andel lyckade anrop (73,9 % respektive 80,5 %) och drabbas av 20 respektive 24 rate‑limits, med svarstider kring 9 s. **Gemini** är den svagaste länken – endast 46,2 % av 52 anrop lyckas och 19 rate‑limits uppstår, med en genomsnittlig svarstid på 16,6 s. **Deepseek** misslyckas helt (0 % av 20 anrop) och bör betraktas som otillgänglig.

**Rekommendation (högsta prioritet):** Flytta trafik från Gemini och Deepseek till Groq så mycket som möjligt och övervaka Cloudflare‑ och Mistral‑kapaciteten för att undvika ytterligare rate‑limits. Om Groq‑kvoten (≈144 k per konto) börjar bli en flaskhals, planera för att skala upp antalet Groq‑nycklar eller inför en sekundär fallback (t.ex. Cloudflare) med striktare throttling.
