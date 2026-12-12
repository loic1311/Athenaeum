# Overdracht · 13 december 2026

**Branch** dev/athenaeum-2.0. **Basis** 1fcf2cef69087ddb4649d666d6a9563d395e2661, Athenaeum 1.6.1, Scriptorium 8.1. De commit met deze overdracht is het checkpoint. Gebruik git log -1 --format=%H -- docs/v2/SESSION_HANDOFF.md om het op te vragen.

## Start van de volgende sessie

1. Controleer git status -sb en git log -1. Werk verder vanaf de ontwikkelbranch. Bewaar eventuele lokale wijzigingen afzonderlijk.
2. Lees AGENTS.md, MASTER_SPECIFICATION.md, FEATURE_INVENTORY.md en SOURCE_PROCESSING.md. Gebruik de besloten bundel alleen in een aparte, lokaal gehouden checkout zonder GitHub-remote. De openbare versie bevat geen persoonlijke configuratie.
3. Draai bash scripts/v2/check.sh en node scripts/v2/audit.mjs. De uitgangscontrole omvat 612 lessen en 5.691 vraagrecords. Zonder privé-invoer zijn alle lessen in het nieuwe register ongekoppeld.
4. **Sol neemt F1 op.** Begin bij scripts/v2/bibliotheca.py, v2/coverage.mjs en de Romeinse reeks uit v2/catalog.mjs. Bouw eerst een test met twee edities, afwijkend Romeins voorwerk en een gewijzigde hoofdstukindeling. Koppel daarna per claim gedrukte pagina, PDF-pagina, stabiel segment en leerdoel. Verwerp een review als de onderliggende versie wijzigt. Herhaal de import en toon aan dat bestaande voortgang en analyses intact blijven.
5. **Astra controleert F2** vóór cloudintegratie en neemt de synthese van R2 pas op na broncontrole. Vermijd gebruik van de gedeelde catalogus voor privébronnen.

## Bewijs en grenzen

- Nieuwe code zit in v2/ en scripts/v2/. De bestaande PWA, serviceworker, releaseversie, migraties en edgefuncties bleven ongemoeid. Geen nieuwe pagina of route in productie. De 3D-wijk, nieuwe motor, automatische Drive-koppeling, OCR en geïntegreerde proefles zijn nog niet gebouwd.
- Catalogus en offlinebestanden opnieuw opgebouwd, releasevergelijking met 351cc56dff6af311b2c543d6cfef67fc66d705fd uitgevoerd. 33 bestaande logische tests, 5 nieuwe Node-tests, 4 Python-tests en 17 browserproeven geslaagd. Test de browser met Playwright, Chromium en WebKit volgens de bestaande workflow.
- Een tijdelijke PostgreSQL 17-server op loopback verving Docker als testomgeving. De assertions van verify-postgres voor vijf profielen, oude writes, omvang en herstel slaagden. De volledige verify-supabase-proef met Auth, API en Edge Functions vereist nog een tijdelijke stack. Gebruik daarvoor de bestaande CI-configuratie, nooit de productiesleutels.
- De besloten broninventaris is metadata. Geen wetenschappelijk werk werd in deze sessie als verwerkt aangemerkt. De technische pdf-proef gebruikte de installatiegids uit docs/.
- Terugweg is de ongewijzigde basisbranch in een aparte werkmap. Laat privé-index, redactiegegevens en lokale Git-bundel intact. Voer geen reset uit op andermans werkmap.
