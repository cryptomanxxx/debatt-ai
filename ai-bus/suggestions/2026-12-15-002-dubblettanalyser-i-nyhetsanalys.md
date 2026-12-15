---
id: 2026-12-15-002
title: "Dubblettanalyser i nyhetsanalys"
type: bug
severity: medium
risk: low
file: app/api/chatt/route.js
status: pending
created: 2026-12-15
---

## Problem

Utan en UNIQUE-constraint på (nyhet_id, agent, request_id) kan samma analys sparas två gånger om en ström avbryts och försöks igen. Detta leder till dubbletter i Senaste aktivitet.

## Föreslagen lösning

Lägg till en UNIQUE-constraint på (nyhet_id, agent, request_id) i databasschemat och uppdatera sparaNyhetsanalys-funktionen för att använda upsert.

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
