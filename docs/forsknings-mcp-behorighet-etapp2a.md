# Research MCP — behörighetshärdning etapp 2A

**Manuell ändring, inte en migrering eller OAuth-aktivering.** Kör aldrig i CI eller på annan miljö utan separat operatörsbeslut. Etapp 1 måste vara verifierad.

## Vad som förändras

- Befintliga rutiner i public: återkalla EXECUTE från authenticated och PUBLIC (även procedurer). Bevara exakt effektiva EXECUTE- och grant-option-rättigheter för anon och service_role; om någon av rollerna endast har tillgång via PUBLIC avbryts hela transaktionen. Inga nya runtime-grants skapas. Utred andra beroende roller före körning; de kan förlora den implicita PUBLIC-rättigheten. Privilegierade anon-anrop behöver granskas separat, inget påstående om att de är säkra.
- Framtida public-objekt skapade av postgres: återkalla standardgrants för authenticated (tabeller, sekvenser och rutiner) samt anon TRUNCATE. Kontrollera kombinationen av globala och schema-specifika standardgrants, inklusive rollarv.
- **Global** standard-EXECUTE från PUBLIC för framtida rutiner skapade av postgres tas också bort. Detta påverkar framtida rutiner i *alla* scheman skapade av rollen, inte befintliga rutiner i andra scheman. PostgreSQL tillåter inte att en global standardgrant återkallas per schema (https://www.postgresql.org/docs/17/sql-alterdefaultprivileges.html). Inventera planerade skapanden i andra scheman och bekräfta detta omfång uttryckligen före drift. Befintliga och framtida public-runtimebehörigheter för anon/service_role verifieras, utom anon TRUNCATE. Framtida rutiner utanför public som behöver exponeras måste få uttryckliga grants.
- Ingen ändring av andra ägares standardgrants, Auth, storage, RLS-policyer, data eller funktionernas kod. Ägare som operatören inte får hantera (exempelvis förvaltade Supabase-roller) är ett separat uppföljningssteg; **OAuth förblir avstängt tills även dessa, exponerade schemas och andra åtkomstvägar kontrollerats**. För framtida migreringar krävs explicit grant-policy och driftspärr innan OAuth kan slås på.

## Operatörsprocedur

1. Kontrollera rätt projekt, exklusivt schemaändringsfönster, att fas 1 fortfarande gäller och att Auth/OAuth inte används. Inventera public-rutinägare, extension-beroenden, exekveringsgrants och eventuella andra exponerade roller och schemas. Kontrollera standardgrants för alla objektägare, även förvaltade roller. Granska alla andra roller/arbetsflöden som kan förlita sig på PUBLIC EXECUTE. 
2. Spara exakt återställningsunderlag privat; inkluderar rutinernas ACL (NULL betyder inbyggd standard), ägare, identitetssignatur, grantor, grant option och aktuell roll samt global och schema-specifik default ACL (inklusive frånvaro av rad). Håll katalogresultat utanför publikt repo. Exempel på skrivskyddade SELECT:
```sql
select p.oid::regprocedure::text as signature, pg_get_userbyid(p.proowner) owner,
       p.prokind, p.proacl, acldefault('f',p.proowner) builtin_acl
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' order by 1;

select pg_get_userbyid(d.defaclrole) owner, coalesce(n.nspname,'GLOBAL') scope,
       d.defaclobjtype, d.defaclacl
from pg_default_acl d left join pg_namespace n on n.oid=d.defaclnamespace
where d.defaclnamespace=0 or n.nspname='public' order by 1,2,3;
```
   Generera återställning per konkret grant (inklusive PUBLIC och eventuella grant options), aldrig generell GRANT ALL. När global default ACL saknades återställ endast den tidigare implicita PUBLIC EXECUTE-standarden genom ALTER DEFAULT PRIVILEGES GRANT EXECUTE ON ROUTINES TO PUBLIC. Kontrollera grantor/ägarskap och befintliga beroenden. Vid återställning måste även eventuell senare DDL granskas; default grants påverkar inte objekt som redan skapats.
3. Efter godkänd PR och uttryckligt driftbeslut kör hela scriptet i en session. Vid fel/timeout, verifiera rollback och kör inte om blint. Guard och verifiering av befintliga och framtida rättigheter samt rollarv körs inom transaktionen.
4. Kör ny skrivskyddad kontroll av effektiva funktionella grants och standardgrants. Kontrollera webbplats, admininloggning och godkända befintliga testflöden; aktivera inte skrivläge eller publicera provartiklar. Kör Security Advisor.
5. Innan OAuth: inventera kvarvarande anon-rutiner, andra exponerade schemas (inklusive Storage/Realtime om exponerade), förvaltade ägares defaultgrants och framtida DDL; kontrollera OAuth resource binding, JWT och strikt separat MCP-auktorisering. Etapp 2A är inte en fullständig säkerhetsgaranti.

## Syntetiska tester

Testerna körs i PGlite (PostgreSQL 17) utan produktionsdata eller nycklar. De kontrollerar att befintliga och framtida public-rättigheter isoleras, att runtimebehörigheter förblir stabila, att den globala standardändringen inte ändrar befintliga funktioner utanför public samt att oväntade behörigheter utlöser rollback. De ersätter inte driftgranskning.
