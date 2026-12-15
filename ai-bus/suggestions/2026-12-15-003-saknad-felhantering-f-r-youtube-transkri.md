---
id: 2026-12-15-003
title: "Saknad felhantering för YouTube-transkript"
type: bug
severity: low
risk: low
file: python/nyheter.py
status: pending
created: 2026-12-15
---

## Problem

Fel vid hämtning av YouTube-transkript visas bara en gång per körning, vilket gör felsökning svår. Detta kan gömma viktiga fel som upprepas.

## Föreslagen lösning

Lägg till mer detaljerad felhantering och loggning för varje video, inte bara en gång per körning.

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
