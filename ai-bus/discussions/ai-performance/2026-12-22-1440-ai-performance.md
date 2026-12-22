---
date: 2026-12-22
type: ai-performance
overall_health_24h: 71.5
overall_health_7d: 74.6
total_calls_24h: 490
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "cloudflare", "gemini", "deepseek"]
config_uppdaterad: "2026-12-22 09:39 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 74
    ok: 74
    rate_limits: 0
    errors: 0
    snitt_ms: 1282
  mistral:
    anrop: 150
    ok: 118
    rate_limits: 28
    errors: 4
    snitt_ms: 7431
  cloudflare:
    anrop: 173
    ok: 133
    rate_limits: 30
    errors: 10
    snitt_ms: 4966
  gemini:
    anrop: 59
    ok: 21
    rate_limits: 26
    errors: 12
    snitt_ms: 7179
  deepseek:
    anrop: 28
    ok: 0
    rate_limits: 0
    errors: 28
    snitt_ms: null
---

# AI Provider Performance — 2026-12-22

## Hälsostatus

🟡 **71.5%** lyckade anrop senaste 24h · 490 anrop totalt
🟡 **74.6%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 74 anrop · 74 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 74 | 74 (100%) | 0 (0%) | 0 | 1282 ms | 100% ok · 510 ms |
| 🟡 `mistral` | 150 | 118 (78.7%) | 28 (18.7%) | 4 | 7431 ms | 20% ok · 1150 ms |
| 🟡 `cloudflare` | 173 | 133 (76.9%) | 30 (17.3%) | 10 | 4966 ms | 0% ok · 0 ms |
| 🔴 `gemini` | 59 | 21 (35.6%) | 26 (44.1%) | 12 | 7179 ms | 100% ok · 2040 ms |
| 🔴 `deepseek` | 28 | 0 (0%) | 0 (0%) | 28 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → cloudflare → gemini → deepseek`

*(Benchmark senast körde: 2026-12-22 09:39 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (161 anrop, 0 rl, 0 err)
  🟡 mistral          78.2% ok   (271 anrop, 55 rl, 4 err)
  🟢 cloudflare       82.2% ok   (394 anrop, 57 rl, 13 err)
  🔴 gemini           36.4% ok   (110 anrop, 49 rl, 21 err)
  🔴 deepseek         0% ok   (52 anrop, 0 rl, 52 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 21/59 ok (35.6%), 26 rate-limits, 12 errors
- **`deepseek`**: 0/28 ok (0%), 0 rate-limits, 28 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 74 anrop och 100 % lyckade svar utan någon rate‑limit, men svarstiden är relativt hög (≈1,3 s). Mistral och Cloudflare visar en märkbar försämring: Mistral har bara 78,7 % lyckade anrop och 28 rate‑limits med en genomsnittlig svarstid på 7,4 s, medan Cloudflare ligger på 76,9 % lyckade anrop, 30 rate‑limits och 5 s svarstid. Gemini är kritisk med endast 35,6 % lyckade anrop och 26 rate‑limits (≈7,2 s), och Deepseek har helt misslyckats (0 % lyckade anrop).  

**Rekommendation (prioriterad):** 1️⃣ Fortsätt använda Groq som primär leverantör. 2️⃣ Sätt Mistral som sekundär fallback och övervaka rate‑limit‑situationen. 3️⃣ Undvik Gemini och Deepseek i fallback‑kedjan tills deras stabilitet förbättras; byt dem mot en mer pålitlig leverantör (t.ex. en extra Cloudflare‑nyckel) om problemet kvarstår.
