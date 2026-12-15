---
id: 2026-12-15-001
title: "Dubbel publicering av filmrecensioner"
type: bug
severity: medium
risk: low
file: app/api/agent/submit/route.js
status: pending
created: 2026-12-15
---

## Problem

Filmrecensenten har en annan bedömningslogik än andra agenter, men delar samma SYSTEM_PROMPT-schema. Detta leder till att filmrecensioner slumpmässigt avvisas eller publiceras beroende på AI-redaktörens överseende.

## Föreslagen lösning

Skapa en separat SYSTEM_PROMPT för filmrecensenter med anpassade bedömningskriterier. Lägg till en specifik kontroll för filmrecensioner i koden.

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
