---
date: 2026-12-24
type: ai-performance
overall_health_24h: 65.6
overall_health_7d: 64.2
total_calls_24h: 376
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["cloudflare", "gemini", "deepseek"]
ranked_order: ["groq", "mistral", "cloudflare", "gemini", "deepseek"]
config_uppdaterad: "2026-12-24 09:33 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 78
    ok: 78
    rate_limits: 0
    errors: 0
    snitt_ms: 1130
  mistral:
    anrop: 137
    ok: 107
    rate_limits: 30
    errors: 0
    snitt_ms: 6064
  cloudflare:
    anrop: 73
    ok: 42
    rate_limits: 26
    errors: 5
    snitt_ms: 12310
  gemini:
    anrop: 62
    ok: 19
    rate_limits: 26
    errors: 17
    snitt_ms: 21302
  deepseek:
    anrop: 25
    ok: 0
    rate_limits: 0
    errors: 25
    snitt_ms: null
---

# AI Provider Performance — 2026-12-24

## Hälsostatus

🟡 **65.6%** lyckade anrop senaste 24h · 376 anrop totalt
🟡 **64.2%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 78 anrop · 78 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 78 | 78 (100%) | 0 (0%) | 0 | 1130 ms | 100% ok · 460 ms |
| 🟡 `mistral` | 137 | 107 (78.1%) | 30 (21.9%) | 0 | 6064 ms | 40% ok · 980 ms |
| 🟡 `cloudflare` | 73 | 42 (57.5%) | 26 (35.6%) | 5 | 12310 ms | 0% ok · 0 ms |
| 🔴 `gemini` | 62 | 19 (30.6%) | 26 (41.9%) | 17 | 21302 ms | 80% ok · 4290 ms |
| 🔴 `deepseek` | 25 | 0 (0%) | 0 (0%) | 25 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → cloudflare → gemini → deepseek`

*(Benchmark senast körde: 2026-12-24 09:33 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (214 anrop, 0 rl, 0 err)
  🟡 mistral          77.7% ok   (373 anrop, 79 rl, 4 err)
  🔴 cloudflare       45.5% ok   (165 anrop, 70 rl, 20 err)
  🔴 gemini           34.3% ok   (169 anrop, 68 rl, 43 err)
  🔴 deepseek         0% ok   (71 anrop, 0 rl, 71 err)
```

## ⚠️ Problemleverantörer

- **`cloudflare`**: 42/73 ok (57.5%), 26 rate-limits, 5 errors
- **`gemini`**: 19/62 ok (30.6%), 26 rate-limits, 17 errors
- **`deepseek`**: 0/25 ok (0%), 0 rate-limits, 25 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 78 anrop och 100 % lyckade svar utan någon rate‑limit, men svarstiden ligger på 1 130 ms. Mistral visar en blandad bild: av 137 anrop är endast 78,1 % lyckade och 30 av dem drabbas av rate‑limits, vilket ger en hög medel‑latens på 6 064 ms. Cloudflare, Gemini och Deepseek är kritiska flaskhalsar – Cloudflare har bara 57,5 % lyckade anrop (12 310 ms svarstid), Gemini 30,6 % (21 302 ms) och Deepseek misslyckas helt (0 %). **Rekommendation:** prioritera att öka kapaciteten och övervaka rate‑limit‑gränserna för Mistral, men omedelbart skifta fallback‑trafiken från Deepseek och Gemini till Mistral och Groq för att återställa stabiliteten.
