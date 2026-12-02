---
date: 2026-12-02
type: ai-performance
overall_health_24h: 69
overall_health_7d: 46.7
total_calls_24h: 383
total_calls_7d: 1000
groq_nycklar_konfigurerade: 9 + kanal-nyckel
problem_providers: ["gemini", "cloudflare", "deepseek"]
ranked_order: ["groq", "gemini", "cloudflare", "mistral", "deepseek"]
config_uppdaterad: "2026-12-01 20:00 UTC"
order_source: "provider_config"
providers_24h:
  groq:
    anrop: 102
    ok: 102
    rate_limits: 0
    errors: 0
    snitt_ms: 1164
  gemini:
    anrop: 69
    ok: 23
    rate_limits: 31
    errors: 15
    snitt_ms: 10324
  cloudflare:
    anrop: 81
    ok: 42
    rate_limits: 26
    errors: 13
    snitt_ms: 13732
  mistral:
    anrop: 109
    ok: 93
    rate_limits: 16
    errors: 0
    snitt_ms: 7337
  deepseek:
    anrop: 16
    ok: 0
    rate_limits: 0
    errors: 16
    snitt_ms: null
---

# AI Provider Performance — 2026-12-02

## Hälsostatus

🟡 **69%** lyckade anrop senaste 24h · 383 anrop totalt
🔴 **46.7%** lyckade anrop senaste 7 dagar · 1000 anrop totalt

## Groq-nycklar

| Rotationsnycklar konfigurerade | Kanal-nyckel | Notis |
|---|---|---|
| **9** | ✅ konfigurerad | TPD-kvoten (~144k) gäller sannolikt per Groq-konto, inte per nyckel — flera nycklar ger ingen garanterad linjär kapacitetsökning |

**Groq (alla nycklar sammanlagt, 24h):** 102 anrop · 102 (100%) OK · 0 (0%) rate-limits · 0 fel

## Per-Provider Statistik (24h)

| Provider | Anrop (24h) | OK | Rate-limits | Errors | Snitt-latens | Senaste benchmark |
|---|---|---|---|---|---|---|
| 🟢 `groq` | 102 | 102 (100%) | 0 (0%) | 0 | 1164 ms | 100% ok · 770 ms |
| 🔴 `gemini` | 69 | 23 (33.3%) | 31 (44.9%) | 15 | 10324 ms | 100% ok · 1100 ms |
| 🟡 `cloudflare` | 81 | 42 (51.9%) | 26 (32.1%) | 13 | 13732 ms | 0% ok · 0 ms |
| 🟢 `mistral` | 109 | 93 (85.3%) | 16 (14.7%) | 0 | 7337 ms | 20% ok · 900 ms |
| 🔴 `deepseek` | 16 | 0 (0%) | 0 (0%) | 16 | – | 0% ok · 0 ms |

## Nuvarande Fallback-ordning

`groq → gemini → cloudflare → mistral → deepseek`

*(Benchmark senast körde: 2026-12-01 20:00 UTC)*

## 7-Dagars Trend

```
  🟢 groq             100% ok   (120 anrop, 0 rl, 0 err)
  🔴 gemini           30.4% ok   (92 anrop, 48 rl, 16 err)
  🟡 cloudflare       74.1% ok   (274 anrop, 40 rl, 31 err)
  🔴 mistral          23% ok   (461 anrop, 20 rl, 335 err)
  🔴 deepseek         0% ok   (32 anrop, 0 rl, 32 err)
```

## ⚠️ Problemleverantörer

- **`gemini`**: 23/69 ok (33.3%), 31 rate-limits, 15 errors
- **`cloudflare`**: 42/81 ok (51.9%), 26 rate-limits, 13 errors
- **`deepseek`**: 0/16 ok (0%), 0 rate-limits, 16 errors

## Analys

Under de senaste 24 timmarna har Groq presterat stabilt med 102 anrop och 100 % lyckade svar utan någon rate‑limit, men svarstiden är relativt hög (≈1,2 s). Gemini och Cloudflare har betydligt sämre resultat: Gemini lyckades bara 33 % av 69 anrop och drabbades av 31 rate‑limits med en genomsnittlig svarstid på 10 s, medan Cloudflare nådde 52 % framgång på 81 anrop och hade 26 rate‑limits samt 13,7 s svarstid. Mistral ligger däremellan med 85 % lyckade svar på 109 anrop och 16 rate‑limits (≈7,3 s), medan Deepseek helt misslyckades (0 % av 16 anrop). **Rekommendation:** prioritera Groq som primär leverantör, använd Mistral som sekundär fallback och avaktivera Gemini samt Cloudflare tills deras rate‑limit‑ och latensproblem är åtgärdade.
