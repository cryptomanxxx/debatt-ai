---
id: 2026-12-21-002
title: "Hårdkodade provider-alias i ai-performance-observer.js"
type: architecture
severity: low
risk: low
file: agents/ai-performance-observer.js
status: pending
created: 2026-12-21
---

## Problem

PROVIDER_ALIAS är hårdkodat i koden, vilket gör det svårt att underhålla och uppdatera när provider-namn ändras.

## Föreslagen lösning

Flytta alias-mappningen till en konfigurerbar fil eller databas-tabell som kan uppdateras utan kodändringar

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
