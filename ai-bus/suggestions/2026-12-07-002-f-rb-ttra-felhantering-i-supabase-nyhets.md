---
id: 2026-12-07-002
title: "Förbättra felhantering i Supabase-nyhetsanalys"
type: bug
severity: medium
risk: low
file: app/api/chatt/route.js
status: pending
created: 2026-12-07
---

## Problem

Funktionen sparaNyhetsanalys har en try-catch-block som inte loggar fel eller hanterar dem på något sätt. Detta kan göra det svårt att felsöka problem som uppstår när data inte sparas korrekt i Supabase.

## Föreslagen lösning

Lägg till felhantering och loggning i catch-blocket. Exempelvis: catch (error) { logFel('Fel vid sparande av nyhetsanalys', error); }

## Åtgärd

- [ ] Godkänn: flytta till `ai-bus/approved/` eller ändra `status: approved`
- [ ] Avvisa: ändra `status: rejected` och lägg till kommentar
- [ ] Diskutera: öppna som GitHub Issue eller ta upp med Claude Code
