---
id: 2026-12-28-001
title: "Optimera YouTube-transkript-hämtning"
type: perf
severity: medium
risk: low
file: python/nyheter.py
status: pending
created: 2026-12-28
---

## Problem

Den nuvarande implementeringen av _hamta_transkript_via_vercel() misslyckas tyst utan diagnostik när SECRET saknas. Detta gör felsökning omöjlig då alla 28 videor bara visar 'HTTP 401' utan att skilja på de två olika felorsakerna.

## Föreslagen lösning

Lägg till specifik felhantering som skiljer på de två olika 401-felorsakerna och visar relevanta felsökningsinstruktioner. Exempel:

```python
def _hamta_transkript_via_vercel(video_id: str) -> str:
    global _yt_401_diagnos_visad
    try:
        url = f"{_VERCEL_URL}/api/youtube-transcript?video_id={video_id}"
        headers = {}
        if _YT_SECRET:
            headers["x-proxy-secret"] = _YT_SECRET
        res = httpx.get(url, headers=headers, timeout=30)
        if res.status_code == 401:
            if not _YT_SECRET:
                print("FEL: YOUTUBE_PROXY_SECRET saknas i miljövariabler")
            else:
                print("FEL: Felaktigt YOUTUBE_PROXY_SECRET")
            _yt_401_diagnos_visad = True
            return ""
        res.raise_for_status()
        return res.text
    except Exception as e:
        print(f"Transkript-fel för {video_id}: {str(e)}")
        return ""
```

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
