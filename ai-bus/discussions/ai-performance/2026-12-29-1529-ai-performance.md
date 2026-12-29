---
date: 2026-12-29
type: ai-performance
overall_health_24h: 73.4
overall_health_7d: 73.2
total_calls_24h: 533
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "cloudflare", "gemini", "deepseek"]
config_uppdaterad: "2026-12-29 10:07 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 77
    ok: 77
    rate_limits: 0
    errors: 0
    snitt_ms: 1184
  mistral:
    anrop: 149
    ok: 117
    rate_limits: 32
    errors: 0
    snitt_ms: 5392
  cloudflare:
    anrop: 212
    ok: 179
    rate_limits: 28
    errors: 5
    snitt_ms: 6071
  gemini:
    anrop: 60
    ok: 14
    rate_limits: 29
    errors: 17
    snitt_ms: 16490
  deepseek:
    anrop: 29
    ok: 0
    rate_limits: 0
    errors: 29
    snitt_ms: null
---

# AI Provider Performance — 2026-12-29

## Hälsostatus

🟡 **73.4%** lyckade anrop senaste 24h · 533 anrop totalt
🟡 **73.2%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 77 anrop · 77 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 77 | 77 (100%) | 0 (0%) | 0 | 1184 ms | 100% ok · 450 ms |
| 🟡 `mistral` | 149 | 117 (78.5%) | 32 (21.5%) | 0 | 5392 ms | 20% ok · 1050 ms |
| 🟢 `cloudflare` | 212 | 179 (84.4%) | 28 (13.2%) | 5 | 6071 ms | 0% ok · 0 ms |
| 🔴 `gemini` | 60 | 14 (23.3%) | 29 (48.3%) | 17 | 16490 ms | 90% ok · 1130 ms |
| 🔴 `deepseek` | 29 | 0 (0%) | 0 (0%) | 29 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → cloudflare → gemini → deepseek`

*(Benchmark senast körde: 2026-12-29 10:07 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (173 anrop, 0 rl, 0 err)
  🟡 mistral          79.9% ok   (293 anrop, 59 rl, 0 err)
  🟡 cloudflare       78.1% ok   (338 anrop, 54 rl, 20 err)
  🔴 gemini           37.2% ok   (129 anrop, 51 rl, 30 err)
  🔴 deepseek         0% ok   (49 anrop, 0 rl, 49 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 14/60 ok (23.3%), 29 rate-limits, 17 errors
- **`deepseek`**: 0/29 ok (0%), 0 rate-limits, 29 errors

## Analys

Under de senaste 24 timmarna har Groq levererat stabil prestanda med 77 anrop och 100 % lyckade svar utan rate‑limits (medel‑latens 1 184 ms). Mistral och Cloudflare presterar acceptabelt men visar tydliga flaskhalsar: Mistral har bara 78,5 % lyckade anrop och 32 rate‑limits (medel‑latens 5 392 ms), medan Cloudflare når 84,4 % utan fel men har 28 rate‑limits (medel‑latens 6 071 ms). Gemini och Deepseek är kritiska problemkällor – Gemini klarar endast 23,3 % av anropen med hög latens (16 490 ms) och 29 rate‑limits, och Deepseek misslyckas helt (0 % lyckade). **Rekommendation:** Prioritera att förstärka Groq‑kapaciteten (t.ex. fler nycklar) och minska beroendet av Gemini/Deepseek genom att omfördela trafik till Mistral och Cloudflare, samtidigt som du övervakar och justerar rate‑limit‑hanteringen för dessa två leverantörer.
