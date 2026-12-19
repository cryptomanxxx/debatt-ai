# Research MCP — behörighetshärdning etapp 1

Status: förslag för granskning, inte aktivering av OAuth eller automatiskt databasjobb.

## Avgränsning

Debatt-AI:s användartrafik använder anon och servertrafik service_role. Innan en extern OAuth-klient får en autentiserad token isoleras den hittills oanvända rollen authenticated från applikationens tabeller och sekvenser i public. Ta även bort anon:s TRUNCATE (om beviljad) — den behövs inte för vanliga REST-anrop och omfattas inte av RLS. Scriptet bevarar alla andra effektiva anon- och service_role-behörigheter och aborterar hela transaktionen om kontrollen misslyckas. Inga data, policies, funktioner, storage- eller auth-schema ändras. Ingen OAuth-aktivering.

## Driftprocedur (manuell; kör inte i CI)

1. Efter PR-granskning och separat operatörsbeslut: kontrollera rätt produktionsprojekt, att Auth inte används och att ingen annan schemaändring eller OAuth-aktivering pågår. Kontrollera rollarv, befintliga klienter och kolumnbehörigheter (inklusive ärvda rättigheter).
2. Spara exakt återställningsunderlag privat före ändringen. Kör följande skrivskyddade SELECT som tabellernas ägare. Underlaget återskapar endast de direkta rättigheter som etapp 1 tar bort; granska grantor, owner och grant option. Använd aldrig en generell GRANT ALL för återställning. Om grantor inte är aktuell ägare eller om en grant är beroende av annan roll, utred innan drift.

```sql
select owner.rolname as owner_role, grantor.rolname as grantor_role,
       format('GRANT %s ON %s %I.%I TO %I%s;',
         a.privilege_type,
         case when c.relkind = 'S' then 'SEQUENCE' else 'TABLE' end,
         n.nspname, c.relname, grantee.rolname,
         case when a.is_grantable then ' WITH GRANT OPTION' else '' end) as restore_sql
from pg_class c
join pg_namespace n on n.oid=c.relnamespace
join pg_roles owner on owner.oid=c.relowner
cross join lateral aclexplode(c.relacl) a
join pg_roles grantor on grantor.oid=a.grantor
join pg_roles grantee on grantee.oid=a.grantee
where n.nspname='public' and c.relkind in ('r','p','v','m','f','S')
  and (grantee.rolname='authenticated'
       or (grantee.rolname='anon' and a.privilege_type='TRUNCATE'))
order by 1,2,3;
```

3. Kör hela `supabase/supabase_mcp_auth_phase1_MANUELL.sql` som ett sammanhängande script i SQL Editor, aldrig delar av scriptet. Vid avbrott, låstimeout eller verifieringsfel ska transaktionen återställas. Kontrollera commitstatus och behörigheterna igen, kör inte om blint.
4. Verifiera att authenticated saknar effektiva public tabell-, kolumn- och sekvensrättigheter, anon inte har TRUNCATE och övriga anon/service_role-rättigheter är oförändrade. Kontrollera att webb, artikelläsning och admininloggning fungerar; använd befintliga godkända testflöden för skrivning, publicera inte provartiklar. Kör Supabase Security Advisor. Vid regression: stoppa och återställ endast verifierade berörda grants från det privata underlaget, efter ny kontroll av eventuella samtidiga ändringar.
5. Vid ny tabell eller schemaändring upprepa granskningen före OAuth-aktivering: befintliga default privileges kan fortfarande ge framtida tabeller rättigheter. Den här etappen ändrar **inte** default privileges, PUBLIC-funktionsgrants, andra schemas eller storage/realtime. Etapp 2 behöver hantera åtkomst till anropbara funktioner och framtida grants, därefter granska exponerade schemas och verifiera OAuth-resource binding / JWT. Aktivera inte MCP förrän återstående spärrar är verifierade.

## Isolerat regressionstest

Testet använder en syntetisk lokal PostgreSQL 17-miljö via PGlite; varken Supabase-nycklar, nätverksanrop till produktion eller verkliga artiklar används. Detta är inte en fullständig testkörning mot Supabase.

```sh
npm install --prefix /tmp/debatt-rls-test --ignore-scripts --no-audit --no-fund @electric-sql/pglite@0.3.14
PGLITE_MODULE=/tmp/debatt-rls-test/node_modules/@electric-sql/pglite/dist/index.js node --test supabase/tests/mcp_auth_phase1.test.mjs
```

Aktiva behörigheter och auditfynd, inklusive återställningsunderlag, hålls utanför det publika repot.
