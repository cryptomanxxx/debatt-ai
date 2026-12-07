---
id: 2026-12-07-005
title: "Förbättra felhantering i YouTube-transkript"
type: bug
severity: medium
risk: low
file: python/nyheter.py
status: pending
created: 2026-12-07
---

## Problem

Funktionen _hamta_transkript_via_vercel har ingen felhantering för att hantera fel som kan uppstå när transkript hämtas via Vercel-proxy. Detta kan göra det svårt att felsöka problem som uppstår när transkript inte hämtas korrekt.

## Föreslagen lösning

Lägg till felhantering och loggning för att hantera fel som kan uppstå när transkript hämtas via Vercel-proxy. Exempelvis: try { res = httpx.get(url, headers=headers, timeout=10); } catch (error) { logFel('Fel vid hämtning av YouTube-transkript', error); }

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
