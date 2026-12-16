# Ephemeris · redactie, opslag en overdracht

## Eén bronbasis

De privémap bevat per les een goedgekeurde technische revisie, het hoofdstukregister en dekkingsmatrix. Koppel desgewenst een bestand `dag[-slug].private.json`. De verplichte velden zijn lesson, release, version, revision en series. Elke reeks bevat unit, kind, labels en parts. Iedere part bevat id, title, text en refs met de oorspronkelijke alinea-ID’s. steps kan visuele stappen expliciet koppelen aan de index van een kaart. Laat een kaart weg als de vereiste context niet in korte vorm behouden blijft. Toon een rekenvoorbeeld alleen met expliciete aannames en afzonderlijke uitkomsten.

1. Controleer per thema de precieze bewering, tegenlezing, datering en draagwijdte. Vermeld hypotheses als zodanig. Sluit een kennislacune niet met een illustratie.
2. Verbind de kaart met de relevante alinea’s. De applicatie haalt verwijzingen, primaire vindplaatsen, kennisversies, doelen, vraagfamilies en uitleg uit dezelfde les. Controleer of elke uitgelichte auteur de bedoelde bewering werkelijk draagt.
3. Test met `node scripts/v2/package.mjs PRIVÉMAP [slug]` buiten de webroot. De bundelaar vergelijkt de berekende bronrevisie met de technische matrix en de kaartrevisie. De HTML bevat het volledige dossier van de les. Houd het privé.
4. Test het profiel met en zonder voorgeschiedenis. Vergelijk antwoorden na een omweg via de lezer. Controleer de indeling van elke automatische vraag en de bereikbaarheid van de verdieping. Een uitgestelde reproductie begint met de vraag.
5. Controleer ook de betekenis van overlappende fragmenten. Automatische controle herkent exacte genormaliseerde dubbels. Vergelijkbare formuleringen, bedoelde herhaling en tegenstrijdige interpretaties vragen een redacteur. Leg een afzonderlijke menselijke controle vast voordat het materiaal de eindstatus krijgt.

Een miniles groepeert inhoudelijk samenhangende kaarten. De dagselectie eindigt na de geplande reeks. Een gebruiker kan stoppen, een andere sessie kiezen of hervatten. De tijd is een raming op basis van tekstomvang en opgavetype. De stemkeuze laat alleen Nederlandstalige stemmen toe die het systeem als lokaal meldt. Zonder geschikte stem blijft de tekst beschikbaar. Geen netwerkstem of automatische geluidsweergave.

## Opslag

- De bestaande lesruimte per profiel, les en versie bewaart de pogingen uit beide weergaven. `eid` is onafhankelijk van de klok. De velden omvatten onder meer profiel, lesversie, tijdstip, vraag en versie, doel, kennisversies, familie, niveau, hulp, score, zelfbeoordeling en eventueel toetsmoment.
- De aparte dagelijkse voorkeuren en notities bevatten verwijzingen naar versiegebonden kaarten en procesgebeurtenissen. De selectie bewaart positie, poging, antwoordvolgorde en hulpmiddelen. De actieve kaart kan daardoor worden hersteld zonder opnieuw te scoren. Oude edities blijven onder hun bestaande sleutels.
- De overdracht controleert profiel, vraagversie, expliciete compatibiliteit, koppeling, type, hulp en herberekende score. Zonder ID vergelijkt de adapter tijdstip, vraagversie, antwoord, rubriek, hulpmiddel en toetsmoment. Volledig identieke oude pogingen zonder identiteit blijven principieel ambigu. De controle herstelt geen oude concepten of toetsplanningen.
- Bij verschillende inhoud onder dezelfde ID blokkeert de dagimport de samenvoeging. Voltooide pogingen en kaartnotities zijn exporteerbaar met hun ID’s. `backup(known)` kan reeds bevestigde ID’s uitsluiten. Het scherm maakt een volledige overdracht van pogingen, bladwijzers en kaartnotities. Compatibele leesmarkeringen gaan mee. Voorkeuren, lopende concepten en open toetssessies blijven lokaal. Gebruik ook de bestaande lesexport voor een volledig leesdossier.
- Een lokaal profiel of URL is geen authenticatie. Gebruik een afzonderlijk browserprofiel. Bij opslagproblemen geldt een geheugenbuffer per geopende context. Exporteer vóór vertrek. De privéopslag blijft onversleuteld. De lezer en de dagomgeving delen waar mogelijk een Web Lock per profiel bij het vastleggen van pogingen en samenvoegen. Een mislukte meerstapsimport probeert eerdere waarden in omgekeerde volgorde terug te zetten. Bij ontbrekende Web Locks, gelijktijdige concepten of een plotselinge browserstop zijn er geen volledige transactiegaranties. Werk bij voorkeur vanuit één schrijftab.
- De bestaande synchronisatie van klassieke leergegevens blijft behouden. Alleen de tijdelijke loopbackproef in `scripts/verify-supabase.mjs` transporteert een fictieve poging via de bestaande reviewrecords. Automatische synchronisatie voor privélessen staat uit. De privélezer, lesinhoud en index komen nooit in de openbare cache. De losse privéproef werkt zonder server. De registervariant vereist de lokale dienst.

## Eén bestand opbouwen

Gebruik Python 3.11+ en Node 24. Controleer de les- en bronrevisies eerst. Bouw met `python scripts/v2/preview.py PRIVÉMAP UITVOER.html`. Kies beide locaties buiten Git. Controleer een leeg profiel, een gemigreerd profiel, dubbele import, een conflict en een afgebroken import. Houd deze uitvoer privé. Voor offline gebruik bevat de lezer ook antwoorden en redactionele hoofdstukanalyses. Een summatieve toets met vertrouwelijke opgaven vereist een andere distributie en toegangscontrole.

## Vervolg

Voor fase 13 krijgt elke component een redactionele beslissing over volledige uitleg, visuele verklaring, korte versie, toepassing, herhaling, overdracht tussen disciplines en eventuele luistertekst. Leg een gemotiveerde uitsluiting vast als een vorm ongeschikt is. Behoud één bewijsbasis. Houd toetsen apart. Ontwikkel een catalogus met kleine deelpakketten voordat de huidige proef met twee ingesloten lezers wordt opgeschaald.
