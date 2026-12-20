---
date: 2026-12-20
type: ai-performance
overall_health_24h: 76.6
overall_health_7d: 75
total_calls_24h: 465
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "cloudflare", "gemini", "deepseek"]
config_uppdaterad: "2026-12-20 08:48 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 88
    ok: 88
    rate_limits: 0
    errors: 0
    snitt_ms: 1339
  mistral:
    anrop: 125
    ok: 98
    rate_limits: 27
    errors: 0
    snitt_ms: 4982
  cloudflare:
    anrop: 162
    ok: 136
    rate_limits: 25
    errors: 1
    snitt_ms: 4266
  gemini:
    anrop: 53
    ok: 25
    rate_limits: 25
    errors: 3
    snitt_ms: 16684
  deepseek:
    anrop: 25
    ok: 0
    rate_limits: 0
    errors: 25
    snitt_ms: null
---

# AI Provider Performance — 2026-12-20

## Hälsostatus

🟡 **76.6%** lyckade anrop senaste 24h · 465 anrop totalt
🟡 **75%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 88 anrop · 88 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 88 | 88 (100%) | 0 (0%) | 0 | 1339 ms | 100% ok · 510 ms |
| 🟡 `mistral` | 125 | 98 (78.4%) | 27 (21.6%) | 0 | 4982 ms | 20% ok · 920 ms |
| 🟢 `cloudflare` | 162 | 136 (84%) | 25 (15.4%) | 1 | 4266 ms | 0% ok · 0 ms |
| 🔴 `gemini` | 53 | 25 (47.2%) | 25 (47.2%) | 3 | 16684 ms | 100% ok · 1820 ms |
| 🔴 `deepseek` | 25 | 0 (0%) | 0 (0%) | 25 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → cloudflare → gemini → deepseek`

*(Benchmark senast körde: 2026-12-20 08:48 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (211 anrop, 0 rl, 0 err)
  🟡 mistral          79.3% ok   (300 anrop, 62 rl, 0 err)
  🟡 cloudflare       77.1% ok   (280 anrop, 54 rl, 10 err)
  🔴 gemini           47.7% ok   (109 anrop, 52 rl, 5 err)
  🔴 deepseek         0% ok   (56 anrop, 0 rl, 56 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 25/53 ok (47.2%), 25 rate-limits, 3 errors
- **`deepseek`**: 0/25 ok (0%), 0 rate-limits, 25 errors

## Analys

Under de senaste 24 timmarna har Groq levererat stabil prestanda med 88 anrop och 100 % lyckade svar utan någon rate‑limit, men svarstiden är relativt hög (≈1,3 s). Mistral och Cloudflare har båda haft en del rate‑limits (27 respektive 25) och längre svarstider (≈5 s respektive 4,3 s), vilket ger en ok‑grad på 78 % respektive 84 %. Gemini presterar dåligt med endast 47 % lyckade svar och extremt lång svarstid (≈16,7 s), och Deepseek har helt misslyckats (0 % ok). **Rekommendation:** prioritera Groq som primär leverantör, använd Mistral som sekundär fallback och undvik Gemini samt Deepseek tills deras stabilitet förbättras.
