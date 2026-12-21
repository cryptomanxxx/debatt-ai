---
id: 2026-12-21-005
title: "Saknad felhantering i daily-strategy.js"
type: bug
severity: medium
risk: medium
file: agents/daily-strategy.js
status: pending
created: 2026-12-21
---

## Problem

Skriptet misslyckas helt om Mistral API:n är nere, utan någon återupptagningslogik eller fallback-mekanism.

## Föreslagen lösning

Implementera en fallback till en annan provider om Mistral API:n är otillgänglig och logga fel till fel_log-tabellen

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
