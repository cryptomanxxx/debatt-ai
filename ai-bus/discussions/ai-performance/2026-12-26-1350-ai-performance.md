---
date: 2026-12-26
type: ai-performance
overall_health_24h: 70
overall_health_7d: 69.8
total_calls_24h: 493
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "cloudflare", "mistral", "gemini", "deepseek"]
config_uppdaterad: "2026-12-26 09:11 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 88
    ok: 88
    rate_limits: 0
    errors: 0
    snitt_ms: 1209
  cloudflare:
    anrop: 185
    ok: 123
    rate_limits: 22
    errors: 40
    snitt_ms: 4215
  mistral:
    anrop: 130
    ok: 102
    rate_limits: 28
    errors: 0
    snitt_ms: 4209
  gemini:
    anrop: 62
    ok: 30
    rate_limits: 25
    errors: 7
    snitt_ms: 13978
  deepseek:
    anrop: 25
    ok: 0
    rate_limits: 0
    errors: 25
    snitt_ms: null
---

# AI Provider Performance — 2026-12-26

## Hälsostatus

🟡 **70%** lyckade anrop senaste 24h · 493 anrop totalt
🟡 **69.8%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 88 anrop · 88 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 88 | 88 (100%) | 0 (0%) | 0 | 1209 ms | 100% ok · 490 ms |
| 🟡 `cloudflare` | 185 | 123 (66.5%) | 22 (11.9%) | 40 | 4215 ms | 100% ok · 3440 ms |
| 🟡 `mistral` | 130 | 102 (78.5%) | 28 (21.5%) | 0 | 4209 ms | 20% ok · 950 ms |
| 🔴 `gemini` | 62 | 30 (48.4%) | 25 (40.3%) | 7 | 13978 ms | 100% ok · 800 ms |
| 🔴 `deepseek` | 25 | 0 (0%) | 0 (0%) | 25 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → cloudflare → mistral → gemini → deepseek`

*(Benchmark senast körde: 2026-12-26 09:11 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (223 anrop, 0 rl, 0 err)
  🟡 cloudflare       63.2% ok   (277 anrop, 53 rl, 49 err)
  🟡 mistral          78% ok   (296 anrop, 65 rl, 0 err)
  🔴 gemini           45.8% ok   (142 anrop, 52 rl, 25 err)
  🔴 deepseek         0% ok   (56 anrop, 0 rl, 56 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 30/62 ok (48.4%), 25 rate-limits, 7 errors
- **`deepseek`**: 0/25 ok (0%), 0 rate-limits, 25 errors

## Analys

Under de senaste 24 timmarna har Groq levererat stabil prestanda med 88 anrop och 100 % lyckade svar (ingen rate‑limit) och en genomsnittlig svarstid på 1 209 ms. Cloudflare och Mistral visar märkbara problem: Cloudflare har bara 66,5 % lyckade anrop och 22 rate‑limits (4 215 ms), medan Mistral ligger på 78,5 % lyckade anrop med 28 rate‑limits (4 209 ms). Gemini är kritisk med endast 48,4 % lyckade anrop och 25 rate‑limits samt en hög svarstid på 13 978 ms, och DeepSeek har helt misslyckats (0 % lyckade). **Rekommendation:** prioritera Groq som primär leverantör, flytta så mycket trafik som möjligt från Gemini och DeepSeek till Cloudflare (med övervakning) och håll Mistral som sekundär fallback tills dess stabilitet förbättras.
