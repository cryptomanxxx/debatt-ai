---
id: 2026-12-15-005
title: "Saknad felhantering för RSS-proxy"
type: bug
severity: low
risk: low
file: python/nyheter.py
status: pending
created: 2026-12-15
---

## Problem

Fel vid användning av RSS-proxy visas inte i loggarna, vilket kan gömma problem med nyhetshämtning.

## Föreslagen lösning

Lägg till felhantering och loggning för RSS-proxy-anropen.

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
