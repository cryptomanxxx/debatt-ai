---
date: 2026-12-16
type: ai-performance
overall_health_24h: 66.1
overall_health_7d: 69.9
total_calls_24h: 492
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "cloudflare", "deepseek"]
ranked_order: ["groq", "mistral", "gemini", "cloudflare", "deepseek"]
config_uppdaterad: "2026-12-15 22:16 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 144
    ok: 144
    rate_limits: 0
    errors: 0
    snitt_ms: 1301
  mistral:
    anrop: 179
    ok: 145
    rate_limits: 34
    errors: 0
    snitt_ms: 5389
  gemini:
    anrop: 58
    ok: 13
    rate_limits: 31
    errors: 14
    snitt_ms: 9039
  cloudflare:
    anrop: 62
    ok: 12
    rate_limits: 42
    errors: 8
    snitt_ms: 36301
  deepseek:
    anrop: 32
    ok: 0
    rate_limits: 0
    errors: 32
    snitt_ms: null
---

# AI Provider Performance — 2026-12-16

## Hälsostatus

🟡 **66.1%** lyckade anrop senaste 24h · 492 anrop totalt
🟡 **69.9%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 144 anrop · 144 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 144 | 144 (100%) | 0 (0%) | 0 | 1301 ms | 100% ok · 680 ms |
| 🟢 `mistral` | 179 | 145 (81%) | 34 (19%) | 0 | 5389 ms | 20% ok · 870 ms |
| 🔴 `gemini` | 58 | 13 (22.4%) | 31 (53.4%) | 14 | 9039 ms | 100% ok · 2280 ms |
| 🔴 `cloudflare` | 62 | 12 (19.4%) | 42 (67.7%) | 8 | 36301 ms | 0% ok · 0 ms |
| 🔴 `deepseek` | 32 | 0 (0%) | 0 (0%) | 32 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → gemini → cloudflare → deepseek`

*(Benchmark senast körde: 2026-12-15 22:16 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (269 anrop, 0 rl, 0 err)
  🟢 mistral          81.2% ok   (325 anrop, 61 rl, 0 err)
  🔴 gemini           35.1% ok   (114 anrop, 55 rl, 19 err)
  🟡 cloudflare       52.1% ok   (213 anrop, 80 rl, 22 err)
  🔴 deepseek         0% ok   (57 anrop, 0 rl, 57 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 13/58 ok (22.4%), 31 rate-limits, 14 errors
- **`cloudflare`**: 12/62 ok (19.4%), 42 rate-limits, 8 errors
- **`deepseek`**: 0/32 ok (0%), 0 rate-limits, 32 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 144 anrop och 100 % lyckade svar utan några rate‑limits (medel‑latens 1,3 s). Mistral levererade 179 anrop men bara 81 % lyckades och drabbades av 34 rate‑limits, vilket ökade svarstiden till ca 5,4 s. Gemini och Cloudflare har kritiska problem: Gemini klarade endast 22,4 % av 58 anrop och fick 31 rate‑limits (9,0 s svarstid), medan Cloudflare bara nådde 19,4 % av 62 anrop med 42 rate‑limits och en medel‑latens på 36 s. Deepseek har för närvarande ingen fungerande trafik (0 % lyckade anrop). **Rekommendation:** prioritera Groq som primär leverantör, använd Mistral som sekundär fallback och avaktivera Gemini, Cloudflare och Deepseek tills deras stabilitet förbättras.
