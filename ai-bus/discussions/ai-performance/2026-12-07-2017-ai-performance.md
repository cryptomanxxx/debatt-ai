---
date: 2026-12-07
type: ai-performance
overall_health_24h: 65.7
overall_health_7d: 73.4
total_calls_24h: 302
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "cloudflare", "gemini", "deepseek"]
config_uppdaterad: "2026-12-07 12:14 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 59
    ok: 59
    rate_limits: 0
    errors: 0
    snitt_ms: 1335
  mistral:
    anrop: 85
    ok: 65
    rate_limits: 20
    errors: 0
    snitt_ms: 6580
  cloudflare:
    anrop: 90
    ok: 57
    rate_limits: 16
    errors: 17
    snitt_ms: 8943
  gemini:
    anrop: 45
    ok: 14
    rate_limits: 17
    errors: 14
    snitt_ms: 14835
  deepseek:
    anrop: 18
    ok: 0
    rate_limits: 0
    errors: 18
    snitt_ms: null
---

# AI Provider Performance — 2026-12-07

## Hälsostatus

🟡 **65.7%** lyckade anrop senaste 24h · 302 anrop totalt
🟡 **73.4%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 59 anrop · 59 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 59 | 59 (100%) | 0 (0%) | 0 | 1335 ms | 100% ok · 720 ms |
| 🟡 `mistral` | 85 | 65 (76.5%) | 20 (23.5%) | 0 | 6580 ms | 20% ok · 1070 ms |
| 🟡 `cloudflare` | 90 | 57 (63.3%) | 16 (17.8%) | 17 | 8943 ms | 0% ok · 0 ms |
| 🔴 `gemini` | 45 | 14 (31.1%) | 17 (37.8%) | 14 | 14835 ms | 100% ok · 2220 ms |
| 🔴 `deepseek` | 18 | 0 (0%) | 0 (0%) | 18 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → cloudflare → gemini → deepseek`

*(Benchmark senast körde: 2026-12-07 12:14 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (157 anrop, 0 rl, 0 err)
  🟡 mistral          79.3% ok   (304 anrop, 63 rl, 0 err)
  🟡 cloudflare       79.7% ok   (349 anrop, 50 rl, 21 err)
  🔴 gemini           38.7% ok   (124 anrop, 51 rl, 25 err)
  🔴 deepseek         0% ok   (52 anrop, 0 rl, 52 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 14/45 ok (31.1%), 17 rate-limits, 14 errors
- **`deepseek`**: 0/18 ok (0%), 0 rate-limits, 18 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 59 anrop och 100 % lyckade svar utan några rate‑limits (medel‑latens 1 335 ms). Mistral och Cloudflare har haft betydande problem: Mistral klarade endast 76,5 % av 85 anrop och drabbades av 20 rate‑limits (6 580 ms), medan Cloudflare nådde bara 63,3 % av 90 anrop med 16 rate‑limits (8 943 ms). Gemini och Deepseek är kritiska flaskhalsar – Gemini levererade bara 31,1 % av 45 anrop (17 rate‑limits, 14 835 ms) och Deepseek misslyckades helt (0 % av 18 anrop). **Rekommendation:** prioritera att förstärka kapaciteten för Gemini (t.ex. öka kvoten eller byta till en alternativ nyckel) och, om möjligt, fasa ut Deepseek tills en pålitligare leverantör finns, samtidigt som du behåller Groq som primär fallback.
