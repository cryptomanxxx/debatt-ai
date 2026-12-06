---
date: 2026-12-06
type: ai-performance
overall_health_24h: 75.6
overall_health_7d: 71.8
total_calls_24h: 506
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "deepseek"]
ranked_order: ["groq", "mistral", "cloudflare", "gemini", "deepseek"]
config_uppdaterad: "2026-12-06 11:01 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 74
    ok: 74
    rate_limits: 0
    errors: 0
    snitt_ms: 1267
  mistral:
    anrop: 147
    ok: 118
    rate_limits: 29
    errors: 0
    snitt_ms: 6596
  cloudflare:
    anrop: 192
    ok: 162
    rate_limits: 28
    errors: 2
    snitt_ms: 4723
  gemini:
    anrop: 60
    ok: 25
    rate_limits: 26
    errors: 9
    snitt_ms: 11029
  deepseek:
    anrop: 28
    ok: 0
    rate_limits: 0
    errors: 28
    snitt_ms: null
---

# AI Provider Performance — 2026-12-06

## Hälsostatus

🟡 **75.6%** lyckade anrop senaste 24h · 506 anrop totalt
🟡 **71.8%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 74 anrop · 74 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 74 | 74 (100%) | 0 (0%) | 0 | 1267 ms | 100% ok · 690 ms |
| 🟢 `mistral` | 147 | 118 (80.3%) | 29 (19.7%) | 0 | 6596 ms | 20% ok · 1530 ms |
| 🟢 `cloudflare` | 192 | 162 (84.4%) | 28 (14.6%) | 2 | 4723 ms | 0% ok · 0 ms |
| 🔴 `gemini` | 60 | 25 (41.7%) | 26 (43.3%) | 9 | 11029 ms | 90% ok · 3370 ms |
| 🔴 `deepseek` | 28 | 0 (0%) | 0 (0%) | 28 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → mistral → cloudflare → gemini → deepseek`

*(Benchmark senast körde: 2026-12-06 11:01 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (172 anrop, 0 rl, 0 err)
  🟡 mistral          79.6% ok   (314 anrop, 64 rl, 0 err)
  🟡 cloudflare       76.3% ok   (291 anrop, 52 rl, 17 err)
  🔴 gemini           40% ok   (145 anrop, 56 rl, 31 err)
  🔴 deepseek         0% ok   (56 anrop, 0 rl, 56 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 25/60 ok (41.7%), 26 rate-limits, 9 errors
- **`deepseek`**: 0/28 ok (0%), 0 rate-limits, 28 errors

## Analys

Under de senaste 24 timmarna har **Groq** presterat stabilt med 74 anrop och 100 % lyckade svar utan några rate‑limits (medelrespons ≈ 1,27 s). **Mistral** har hanterat 147 anrop men bara 80,3 % lyckade svar och drabbats av 29 rate‑limits, vilket ger en hög medelrespons på ca 6,6 s. **Cloudflare** ligger något bättre med 84,4 % lyckade svar på 192 anrop och 28 rate‑limits (≈ 4,7 s). **Gemini** och **Deepseek** är kritiska: Gemini har bara 41,7 % lyckade svar på 60 anrop och 26 rate‑limits (≈ 11 s), medan Deepseek inte levererat någon lyckad svar på 28 anrop.  

**Rekommendation (prioriterad):** Sätt Groq som primär leverantör, flytta så mycket trafik som möjligt från Gemini och Deepseek till Mistral/Cloudflare och övervaka rate‑limit‑användningen; om Mistral‑kapaciteten blir en flaskhals, öka antalet Groq‑nycklar eller distribuera ytterligare nycklar för att utnyttja den högre TPD‑kvoten.
