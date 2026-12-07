---
id: 2026-12-07-003
title: "Förbättra felhantering i YouTube-transkript"
type: bug
severity: medium
risk: low
file: python/nyheter.py
status: pending
created: 2026-12-07
---

## Problem

Funktionen _hamta_transkript_via_vercel har en ofullständig rad (r) som kan orsaka syntaxfel. Detta kan göra det svårt att hämta YouTube-transkript korrekt.

## Föreslagen lösning

Ta bort den ofullständiga raden (r) och ersätt den med korrekt kod för att hämta transkript. Exempelvis: res = httpx.get(url, headers=headers, timeout=10)

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
