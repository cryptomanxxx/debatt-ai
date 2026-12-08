---
date: 2026-12-08
type: ai-performance
overall_health_24h: 80.3
overall_health_7d: 75.3
total_calls_24h: 597
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "cloudflare", "gemini", "deepseek"]
config_uppdaterad: "2026-12-08 13:45 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 85
    ok: 85
    rate_limits: 0
    errors: 0
    snitt_ms: 1322
  mistral:
    anrop: 165
    ok: 138
    rate_limits: 27
    errors: 0
    snitt_ms: 9342
  cloudflare:
    anrop: 264
    ok: 234
    rate_limits: 26
    errors: 4
    snitt_ms: 4819
  gemini:
    anrop: 45
    ok: 13
    rate_limits: 24
    errors: 8
    snitt_ms: 25809
  deepseek:
    anrop: 26
    ok: 0
    rate_limits: 0
    errors: 26
    snitt_ms: null
---

# AI Provider Performance — 2026-12-08

## Hälsostatus

🟢 **80.3%** lyckade anrop senaste 24h · 597 anrop totalt
🟡 **75.3%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 85 anrop · 85 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 85 | 85 (100%) | 0 (0%) | 0 | 1322 ms | 100% ok · 670 ms |
| 🟢 `mistral` | 165 | 138 (83.6%) | 27 (16.4%) | 0 | 9342 ms | 20% ok · 1610 ms |
| 🟢 `cloudflare` | 264 | 234 (88.6%) | 26 (9.8%) | 4 | 4819 ms | 0% ok · 0 ms |
| 🔴 `gemini` | 45 | 13 (28.9%) | 24 (53.3%) | 8 | 25809 ms | 90% ok · 3520 ms |
| 🔴 `deepseek` | 26 | 0 (0%) | 0 (0%) | 26 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → cloudflare → gemini → deepseek`

*(Benchmark senast körde: 2026-12-08 13:45 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (144 anrop, 0 rl, 0 err)
  🟢 mistral          80.6% ok   (289 anrop, 56 rl, 0 err)
  🟢 cloudflare       83% ok   (399 anrop, 47 rl, 21 err)
  🔴 gemini           29.6% ok   (98 anrop, 47 rl, 22 err)
  🔴 deepseek         0% ok   (49 anrop, 0 rl, 49 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 13/45 ok (28.9%), 24 rate-limits, 8 errors
- **`deepseek`**: 0/26 ok (0%), 0 rate-limits, 26 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 85 anrop och 100 % lyckade svar (ingen rate‑limit) men en relativt hög svarstid på 1,3 s. Mistral och Cloudflare har hög volym (165 respektive 264 anrop) men lider av betydande rate‑limits (27 respektive 26) och långa svarstider (9,3 s respektive 4,8 s). Gemini har kritiskt låg tillförlitlighet (endast 28,9 % lyckade svar) och extremt lång svarstid (≈25,8 s), medan Deepseek helt misslyckas (0 % lyckade svar). **Rekommendation:** prioritera Groq som primär leverantör, flytta så mycket trafik som möjligt från Gemini och Deepseek till Mistral eller Cloudflare (med extra rate‑limit‑hantering) och övervaka Mistrals svarstider för eventuella optimeringar.
