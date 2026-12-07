---
id: 2026-12-07-001
title: "Förbättra felhantering i YouTube-transkript"
type: bug
severity: medium
risk: low
file: python/nyheter.py
status: pending
created: 2026-12-07
---

## Problem

Den globala variabeln _yt_401_diagnos_visad används för att visa felmeddelanden en gång per körning, men det finns ingen mekanism för att återställa den. Detta kan leda till att felmeddelanden missas om de uppstår flera gånger i samma körning.

## Föreslagen lösning

Lägg till en funktion för att återställa _yt_401_diagnos_visad efter att felmeddelandet har visats. Exempelvis: def reset_yt_401_diagnos(): global _yt_401_diagnos_visad _yt_401_diagnos_visad = False

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
