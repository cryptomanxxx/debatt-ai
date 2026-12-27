---
date: 2026-12-27
type: ai-performance
overall_health_24h: 69.5
overall_health_7d: 70.2
total_calls_24h: 353
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "cloudflare", "mistral", "gemini", "deepseek"]
config_uppdaterad: "2026-12-27 09:33 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 72
    ok: 72
    rate_limits: 0
    errors: 0
    snitt_ms: 1237
  cloudflare:
    anrop: 121
    ok: 77
    rate_limits: 23
    errors: 21
    snitt_ms: 7087
  mistral:
    anrop: 110
    ok: 89
    rate_limits: 21
    errors: 0
    snitt_ms: 5399
  gemini:
    anrop: 28
    ok: 6
    rate_limits: 21
    errors: 1
    snitt_ms: 14844
  deepseek:
    anrop: 20
    ok: 0
    rate_limits: 0
    errors: 20
    snitt_ms: null
---

# AI Provider Performance — 2026-12-27

## Hälsostatus

🟡 **69.5%** lyckade anrop senaste 24h · 353 anrop totalt
🟡 **70.2%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 72 anrop · 72 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 72 | 72 (100%) | 0 (0%) | 0 | 1237 ms | 100% ok · 440 ms |
| 🟡 `cloudflare` | 121 | 77 (63.6%) | 23 (19%) | 21 | 7087 ms | 100% ok · 2960 ms |
| 🟢 `mistral` | 110 | 89 (80.9%) | 21 (19.1%) | 0 | 5399 ms | 20% ok · 1000 ms |
| 🔴 `gemini` | 28 | 6 (21.4%) | 21 (75%) | 1 | 14844 ms | 90% ok · 1570 ms |
| 🔴 `deepseek` | 20 | 0 (0%) | 0 (0%) | 20 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → cloudflare → mistral → gemini → deepseek`

*(Benchmark senast körde: 2026-12-27 09:33 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (218 anrop, 0 rl, 0 err)
  🟡 cloudflare       63.5% ok   (315 anrop, 54 rl, 61 err)
  🟡 mistral          79.6% ok   (284 anrop, 58 rl, 0 err)
  🔴 gemini           43.9% ok   (123 anrop, 52 rl, 17 err)
  🔴 deepseek         0% ok   (54 anrop, 0 rl, 54 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 6/28 ok (21.4%), 21 rate-limits, 1 errors
- **`deepseek`**: 0/20 ok (0%), 0 rate-limits, 20 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 72 anrop och 100 % lyckade svar (latens ca 1,2 s). Cloudflare och Mistral visar betydande problem: endast 63,6 % respektive 80,9 % av anropen lyckas och båda har över 20 rate‑limit‑händelser, med svarstider på 7–5 sekunder. Gemini är kritisk med bara 21,4 % lyckade anrop och extrem latens (≈14,8 s), medan Deepseek helt misslyckas (0 % ok). **Rekommendation:** prioritera Groq som primär leverantör, flytta så mycket trafik som möjligt från Gemini och Deepseek till Cloudflare (med övervakning av rate‑limits) och överväg att öka antalet Groq‑nycklar för att undvika framtida kvottrösklar.
