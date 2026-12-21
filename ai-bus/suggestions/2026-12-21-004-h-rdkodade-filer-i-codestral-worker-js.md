---
id: 2026-12-21-004
title: "Hårdkodade filer i codestral-worker.js"
type: architecture
severity: low
risk: low
file: agents/codestral-worker.js
status: pending
created: 2026-12-21
---

## Problem

ALWAYS_WATCH-listan är hårdkodad, vilket gör det svårt att underhålla och uppdatera när kritiska filer ändras.

## Föreslagen lösning

Flytta listan till en konfigurerbar fil eller databas-tabell som kan uppdateras utan kodändringar

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
