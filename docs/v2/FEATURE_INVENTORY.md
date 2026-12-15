# Inventaris bij de start van 2.0

De inspectie bestrijkt de volledige gevolgde boom van basiscommit 1fcf2cef69087ddb4649d666d6a9563d395e2661. De inventaris combineert bestandscontrole, lezing van de relevante implementaties, catalogusopbouw en regressietests. Ze omvat geen inhoudelijke herbeoordeling van alle lessen.

| Huidige werking en vindplaats | Behouden | Aanpassing voor 2.0 |
|---|---|---|
| index.html, manifest, sw.js, sw-assets.js, leer/, alternatieve apparaatlinks | Installatie, offline, upgrades en oude adressen | Vervang de primaire navigatie achter een schakelaar. Laat een lichte gelijkwaardige route bestaan |
| academy/app.js, views.js, style.css, lesson-search.js | Hashroutes, zoekfunctie, instellingen en terugkeer | Zeven gebouwen en mobiele bediening. Behoud zoeken als zelfstandige actie |
| academy/catalog*, content/, scripts/build-* | Dynamische pakketten, zoekindex, eigen imports en vraag-ID’s | Gebruik leesadapters en incrementele inhoudspakketten |
| history-*, atlas-*, d3-geo, cartografische gegevens | Leesreeksen, studiegids, dossiers, tijdsfilters en plaatsvergelijking | Eigen tijdsbalk per pad. Verplaats zelfstandige atlas en tijdlijn later naar Overige |
| language-*, classical-view.js, klassieke en moderne lesbestanden | Instaptoets, oefeningen, Griekse invoer, taalcontext en audio | Vijf klassieke fasen, ERK tot C2, academisch Engels |
| learning.js, daily*, practice*, assessment.js, streak.js, study-* | Hodie, dagplannen, oefening, hints, leesstatus en motiveringshistoriek | Onderscheid leesdagen en beheersing. Target eerdere fouten en varieer vragen |
| weekly-exam.js, academic-exams.js, progress-overview.js | Week- en maandtoets, thematische examens, rubrics, resultaten | Versieer toetsmatrijzen en toon weging, toetsdata en doelbereik |
| knowledge.json en traditio* | Algemene kennis, verhalen, regionale tradities en vragen | Zelfstandige ingangen voor Encyclopaedia en Traditio. Bouw relaties en simulatoren later |
| importer.js, research*.js, vendor/pdf*, jszip | Eigen dossiers, tekst, pdf, docx, vergelijkingen, export | Browserimport begrenst bestanden tot 18 MiB, 80 pagina’s per selectie en 180.000 tekens. Lokale verwerking buiten de browser voor grote pdf’s |
| academy/scriptorium.js en apps/scriptorium/ | Bibliografie, werken, eigen instellingen, overdracht, corpuspakketten en Open Access-zoekfunctie | Scheid privé-inhoud van gedeelde metadata. Onderzoekslogboek en herbruikbare argumenten toevoegen |
| apps/paideia/, classic.html, shared/ | Oude toepassingen, profielbeheer en persoonlijke gegevens | Houd compatibiliteitsroutes tot migratieproeven compleet zijn |
| shared/ai.js, telegram.js, notifications.js, supabase/ | Bestaande keuzes, aanmelding, meldingen, push, synchronisatie | Geen nieuwe AI-aanroepen. Test gastmodus, conflicten en leveranciersuitval |
| assets/, docs/, scripts/, .github/ | Iconen, visuele bronnen, licenties, vrijgavecontrole en tests | Gebruik nieuwe documentatie naast historische release-informatie |

## Reproduceerbare telling

Voer node scripts/audit-curriculum.mjs uit voor bestaande vragen per vak en node scripts/v2/audit.mjs voor de koppelingen. Geldig voor de basiscommit.

| Vak | Lessen | Vraagrecords | Zonder auteur of locator in de vraagmetadata |
|---|---:|---:|---:|
| Frans | 90 | 1.604 | 996 |
| Italiaans | 64 | 989 | 726 |
| Latijn | 23 | 218 | 0 |
| Oudgrieks | 26 | 271 | 0 |
| Griekse oudheid | 72 | 488 | 0 |
| Romeinse oudheid | 102 | 716 | 0 |
| Middeleeuwen | 43 | 160 | 0 |
| Vroegmoderne tijd | 30 | 119 | 0 |
| Algemene geschiedenis | 99 | 688 | 0 |
| Algemene kennis | 22 | 192 | 0 |
| Traditio | 41 | 246 | 24 |
| **Totaal** | **612** | **5.691** | **1.746** |

De telling omvat questions en academic uit makePool, zonder practice-varianten. Deze meetwijze verschilt van de 1.6.1-releasebeschrijving. Een lege vraagreferentie kan bij een zelfgemaakte taaloefening verklaarbaar zijn. Een ingevulde locator garandeert evenmin een juist auteurschap of paginanummer. De eerste Romeinse reeks bevat 9 lessen, 18 doelen en 27 vraagrecords.

## Aanvulling van 14 december 2026

| Ingang | Geïntegreerd | Bestaande route of volgende stap |
|---|---|---|
| Start | `#wijk` en de kale URL, licht, decoratie, camera, 2D, zoekvenster, profiel, meldingen, instellingen, studieactiviteit | `#vandaag`, `#leer`, `#dagles`, `#meer` en de oude deeplinks blijven bestaan |
| Paideia | Draaibare wereldbol, vlakke kaart, regio- en periodefilters, zeven paden, tijdsbalk, twee lokale lesversies, bronvensters en oefeningen | Historiai ontsluit vijf titelgroepen. Zelfstandige dossiers volgen vanaf fase 13 |
| Lingua | Klassieke talen en moderne ERK-trajecten gescheiden | Vier bestaande talen. Engels wacht op inhoud in fase 09 |
| Bibliotheca | Zoekbare leeszaal met facetten, dossierkoppelingen en paginering | Volledig lokaal register met auteurs, hoofdstukken, componenten, dekking, tekstzoeken en leesproblemen |
| Encyclopaedia | Thematische ingangen, algemeen zoeken en kenniscatalogus | Beschikbare lessen openen rechtstreeks. Niet ontwikkelde disciplines staan als zodanig gemarkeerd |
| Traditio | Acht tradities met bestaande verhalen, figuren en getuigenissen | Verdere vergelijking, ritueel en genealogie in fase 10 |
| Examens | Planning, geschiedenis, bestaande examens, directe lokale toetsing met hervatting | Toetsmatrijzen en kalibratie in fase 08 |
| Overige | Scriptorium, Bronnenanalyse, import, bestaande atlas en chronologie, instellingen | Verdieping van het atelier in fase 11 |

De verborgen zoekingang toont lokaal uitsluitend een vergrendelde ruimte. Er zijn geen nieuwe toegangsrechten of gevoelige functies geactiveerd.

De leeszaal toont twaalf uitgaven per pagina. Combineer zoektekst, geverifieerde of aangeleverde auteursnamen, vakgebied en registratiekenmerk. Er zijn aparte keuzes voor claims, paginalacunes, extractiefouten, leesbaarheidscontrole en onvolledige beschrijving. Een trefferaantal bij claims zegt niets over de volledige analyse van een publicatie. Het volledige dossier blijft bij Bibliotheca. De losse voorvertoning bevat alleen het overzicht en de twee studie-edities.

## Navigatie in versie 209

De zeven gebouwen behouden één kop met gereedschappen. Het centrale beeld gaat via een cameravlucht over in de binnenruimte. Paideia geeft toegang tot zeven indicatieve zoekgebieden met zichtbare naam, contour en gekleurde vulling. Vanuit de tijdsbalk brengt een miniatuur de lezer terug naar de gekozen regio. Vanuit directe links blijft de tekstuele terugweg beschikbaar. De twee lokale lesversies delen deze route. Klassieke onderdelen gebruiken hun bestaande weergave. Alle rechten, profielgrenzen en opslagcodes blijven behouden.

## Aanvulling 06C · 15 december 2026

| Route | Beschikbaar | Beperking |
| --- | --- | --- |
| Wijk | Zeven locaties, beperkte draaiing en zoom, annuleerbare nadering, deur en zaal, 2D bij uitval | Geen vrij lopen. Softwareweergave kan een eenvoudiger camerabeweging kiezen |
| Paideia | Bol met sleepbediening, pijlen, zeven zoekgebieden, kaartlaag per jaar, vlakke kaart, tekstalternatief | De drie gedateerde reconstructies betreffen alleen Rome |
| Rome | Chronologische as, parallelle intervallen, verschuivend decor, vijf platen met vergroting en bron, mobiele focus op het actieve tijdvak | De overige leerpaden hebben gestileerde illustraties |
| Lokale lezer | Glas en papier, heen en terug via les, bron en toets | De besloten inhoud blijft apart. De oude publieke detailroutes houden hun eigen vormgeving |
| Overige zes huizen | Taalloge met vaandels, bibliotheek met titelzoeker, sterrenzaal, vertelpodium, examenbanken, werktafel met passer | Geïllustreerde ontvangstruimtes met bestaande functies, geen simulatie van een volledig interieur |
| Offline | De losse voorvertoning werkt lokaal. De wijkknop bewaart ook alle vijf platen met de vier optionele 3D-bestanden | De serviceworker bewaart geen privélessen of registerantwoorden |

## Fase 07

`v2/daily/` bevat de planner, de adapter voor kaartactiviteit en de dagelijkse leesroute. De eigenlijke vraagpogingen delen de bestaande sleutel met de pakketlezer. Dagoverzicht, keuze van tijd, beperkte reeks, miniles, bronvenster, herhaling, persoonlijke verzameling, kenniskaart, lokale systeemspraak en overdracht zijn bereikbaar via de twee ingangen in de wijk. De klassieke vervolgschermen voor andere disciplines zijn behouden.
