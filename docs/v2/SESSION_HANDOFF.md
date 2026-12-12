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

## Fase 02 · Bibliotheca

**Basis** 8898a282d2a6ef505865c10522121af4c2f13eaf. Dit checkpoint bouwt op de bestaande SQLite- en FTS5-opslag. Het voegt registratie per hash, een Drive-wachtrij, leesbaarheidsmetingen, hoofdstukbereiken en revisiecontrole voor academische koppelingen toe. De lokale interface start via `python3 scripts/v2/register.py /privépad serve`. Gebruik `import /pad/naar/pdf-map` voor een hervatbare import. Zie SOURCE_PROCESSING.md voor het volledige herstelpad en de instructies voor de offline Drive-map.

De besloten sessiegegevens bevatten de huidige queue, privedossiers, de geïndexeerde tekst en de Romeinse pilot. Beschikbare werken en exacte vindplaatsen staan in dat dossier. De drie prioritaire Cambridge-delen zijn technisch geïndexeerd. De Oxford-PDF overschrijdt de downloadgrens van de Drive-koppeling. Importeer die uit een lokale kopie en vergelijk haar titelblad met de uitgeversidentificatie. De index telt afzonderlijke bestandsinhouden. De telling van verschillende bibliografische publicaties vereist controle op editie- en werkniveau.

**Volgende opdracht** Vul voor deel IX eerst hoofdstuk 9 en 10 aan met volledige bronanalyse en verzorg de paginacontrole in de passages die aan de bestaande pilotlessen worden gekoppeld. Vergelijk vervolgens met de *Cambridge Companion*. Controleer elk segment, doel en vraag-ID. Houd wetenschappelijke analyse en integratie afzonderlijk in de dekkingsmatrix. Vervolg de lokale Drive-wachtrij, met Oxford als eerste import zodra een offline kopie beschikbaar is.

**Verificatie** De oude model-, browser- en PostgreSQL-proeven liepen opnieuw. Nieuwe tests dekken de end-to-end catalogusimport en verouderde revisies. PostgreSQL draaide op loopback met hetzelfde testscenario voor gelijktijdige profielen en herstel. De volledige Supabase-stack vraagt Docker of de afzonderlijke GitHub Actions-job. De lokale registerdienst draait zelfstandig en gebruikt de productieomgeving nergens.

## Fase 03 · Corpus en bewijsbasis

**Basis** 771e4f03054bb3c41ba54472bead592fdbeda717. De bestaande index is via SQLite-back-up overgenomen. De import hervat vanaf reeds gecommitteerde groepen van maximaal 32 pagina’s en isoleert beschadigde paginabomen. Een ontbrekende fysieke pagina wordt niet als blanco tekst opgeslagen. De nieuwe kwaliteitsdiagnose en bibliografische kandidaten zijn lokaal zichtbaar. De reproduceerbare bestanden `manifest.json`, `dekking.json` en `register.json` horen bij dezelfde privé-index. Kijk voor exacte aantallen en open Drive-items in het bijbehorende fasecheckpoint.

De Romeinse proef bevat nu geanalyseerde kenniscomponenten en gecontroleerde hoofdstukbereiken uit meerdere publicaties. Vergelijk Wetgeving en *auspicia* bij Wiseman met Brennan en de uitgeversbereiken van North en Yakobson. De lokale Blackwell-pdf is herverpakt. Gebruik de PDF-pagina en sectie als navigatie en het uitgeversbereik voor de bibliografie. De afzonderlijke uitgeversgegevens en afwijkende jaaraanduidingen blijven in het privédossier. Er is nog geen les gegenereerd.

**Volgende opdracht voor Astra** Bouw één geïntegreerd proefsegment over Caesars agrarische wetgeving in 59. Begin bij de afzonderlijke regelingen, doelgroep en financiering. Valideer de primaire vindplaatsen in de gekozen edities, toets de verklaring aan het institutionele hoofdstuk en zet de verifieerbare claims onder het bestaande lesdoel. Verwerk daarna pas Luca, commando’s en de breuk. De redactie en de lokale import van grote bestanden kunnen onafhankelijk doorgaan.

De tijdelijke Supabase-stack slaagde bij het vorige checkpoint. De index verwerkt bibliotheekgegevens uitsluitend lokaal. Er zijn geen nieuwe Supabase-migraties of cloudfuncties. Verifieer de ontwikkelbranch via de bestaande concept-PR en bijbehorende GitHub Actions-run.
