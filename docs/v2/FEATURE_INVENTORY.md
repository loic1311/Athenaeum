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
