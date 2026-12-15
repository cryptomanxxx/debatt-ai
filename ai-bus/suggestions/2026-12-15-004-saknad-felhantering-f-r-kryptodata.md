---
id: 2026-12-15-004
title: "Saknad felhantering för kryptodata"
type: bug
severity: low
risk: low
file: python/nyheter.py
status: pending
created: 2026-12-15
---

## Problem

Fel vid hämtning av kryptodata returneras som en tom sträng utan någon loggning. Detta kan gömma problem som påverkar Kryptoanalytiker.

## Föreslagen lösning

Lägg till felhantering och loggning för kryptodata-hämtningen.

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
