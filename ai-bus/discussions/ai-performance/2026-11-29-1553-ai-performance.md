---
date: 2026-11-29
type: ai-performance
overall_health_24h: 21.4
overall_health_7d: 21.4
total_calls_24h: 1000
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "mistral", "deepseek"]
ranked_order: ["groq", "gemini", "cloudflare", "mistral", "deepseek"]
config_uppdaterad: "2026-11-29 11:06 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 75
    ok: 75
    rate_limits: 0
    errors: 0
    snitt_ms: 1188
  gemini:
    anrop: 68
    ok: 23
    rate_limits: 35
    errors: 10
    snitt_ms: 16526
  cloudflare:
    anrop: 159
    ok: 116
    rate_limits: 35
    errors: 8
    snitt_ms: 4509
  mistral:
    anrop: 661
    ok: 0
    rate_limits: 0
    errors: 661
    snitt_ms: null
  deepseek:
    anrop: 36
    ok: 0
    rate_limits: 0
    errors: 36
    snitt_ms: null
---

# AI Provider Performance — 2026-11-29

## Hälsostatus

🔴 **21.4%** lyckade anrop senaste 24h · 1000 anrop totalt
🔴 **21.4%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 75 anrop · 75 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 75 | 75 (100%) | 0 (0%) | 0 | 1188 ms | 100% ok · 650 ms |
| 🔴 `gemini` | 68 | 23 (33.8%) | 35 (51.5%) | 10 | 16526 ms | 100% ok · 1010 ms |
| 🟡 `cloudflare` | 159 | 116 (73%) | 35 (22%) | 8 | 4509 ms | 0% ok · 0 ms |
| 🔴 `mistral` | 661 | 0 (0%) | 0 (0%) | 661 | – | 0% ok · 0 ms |
| 🔴 `deepseek` | 36 | 0 (0%) | 0 (0%) | 36 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → gemini → cloudflare → mistral → deepseek`

*(Benchmark senast körde: 2026-11-29 11:06 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (75 anrop, 0 rl, 0 err)
  🔴 gemini           33.8% ok   (68 anrop, 35 rl, 10 err)
  🟡 cloudflare       73% ok   (159 anrop, 35 rl, 8 err)
  🔴 mistral          0% ok   (661 anrop, 0 rl, 661 err)
  🔴 deepseek         0% ok   (36 anrop, 0 rl, 36 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 23/68 ok (33.8%), 35 rate-limits, 10 errors
- **`mistral`**: 0/661 ok (0%), 0 rate-limits, 661 errors
- **`deepseek`**: 0/36 ok (0%), 0 rate-limits, 36 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 75 anrop och 100 % lyckade svar (median ≈ 1,2 s) utan någon rate‑limit. Gemini har däremot haft stora problem: endast 33,8 % av 68 anrop lyckades och 35 förfrågningar träffade rate‑limit, med en genomsnittlig svarstid på 16,5 s. Cloudflare ligger mitt emellan med 73 % framgång på 159 anrop men också 35 rate‑limits och svarstid runt 4,5 s. Både Mistral (661 anrop) och Deepseek (36 anrop) har 0 % lyckade svar och saknar mätbara svarstider, vilket gör dem oacceptabla för produktionsbruk.

**Rekommendation (prioriterad):** 1️⃣ Fortsätt använda Groq som primär leverantör. 2️⃣ Om extra kapacitet behövs, byt fallback‑trafik till Cloudflare snarare än Gemini. 3️⃣ Undvik Mistral och Deepseek helt tills deras stabilitet återställs. 4️⃣ Övervaka Gemini‑kvoten noggrant och planera en eventuell nyckel‑expansion om den ska behållas i fallback‑kedjan.
