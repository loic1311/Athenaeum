# Capaciteit en meetplan

De basiscommit bevat 247 gevolgde bestanden van samen 11.124.199 bytes. Dit is de bronboom, niet het verkeer van één bezoek. De uitbreiding mag in de eerste fase geen extra opstartrequest of precachebestand veroorzaken.

| Middel | Gedocumenteerde grens of werkafspraak | Controle |
|---|---|---|
| GitHub Pages | Gepubliceerde site maximaal 1 GB, zachte bandbreedtegrens 100 GB per maand | Meet release-artefact en netwerkverkeer apart. Sluit privédata en lokale index uit |
| Supabase Free | 500 MB database per project, 1 GB bestandsopslag, 5 GB egress en 5 GB cached egress als afzonderlijke quota | Controleer project- en organisatieverbruik vóór opschaling |
| Bestaande synchronisatie | Client tot 150 records en 850.000 bytes per batch, 250.000 bytes per payload | Splits op recordgrenzen. Bewaar te grote of geweigerde wijzigingen lokaal met herstelactie |
| Nieuwe bronindex | Lokale schijf, tekst per pagina, één transactie per groep van maximaal 32 pagina’s | Meet schijfruimte, zoektijd en extractietijd. Hervat na fout. Bewaar ook het redactiearchief |
| Pilotweergave | Alleen de gevraagde route en zichtbare media laden | Vergelijk koude en warme start, offline herstart, geheugengebruik en overloop op 390, 820 en 1440 px |

Bij dreigende overschrijding pauzeert later de overdracht van nieuwe bijlagen. Laat lezen, export en lokale voortgang werken. Archiveer alleen na controle en toestemming. Maak van batchgrootte geen bovengrens voor het curriculum.

## Officiële referenties

- GitHub Docs, [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits), onderdeel Usage limits.
- Supabase, [Pricing](https://supabase.com/pricing), Free, en [Billing](https://supabase.com/docs/guides/platform/billing-on-supabase), inbegrepen gebruik.

Geraadpleegd op 13 december 2026. Deze webpagina’s hebben geen vaste paginering. Controleer actuele waarden vóór infrastructuurbeslissingen. Het werkelijke maandverkeer is in deze sessie niet vastgesteld.

## Metingen fase 04B

De index beslaat 833.523.712 bytes. De afgeleide register-JSON beslaat 6.566.779 bytes. De lesdata en zelfstandige lezer beslaan respectievelijk 101.060 en 115.347 bytes. Een synthetische pdf van 480.038.905 bytes met 257 lichte tekstpagina’s doorliep de eerste import in 0,91 s, de ongewijzigde herimport in 0,08 s en de herimport met expliciete hashcontrole in 0,42 s op de testsessie. De synthetische bijlage gebruikt een sparse bestand. Zware beeldcompressie, OCR en Drive-cache krijgen een afzonderlijke praktijkmeting.

De lescontrole verwerkte 2.000 kleine proeflessen en 30.000 vragen in een proces in circa 0,30 s, met ongeveer 58 MiB RSS. Dit meet de controlefunctie op kleine lessen. De volledige audit laadt de cataloguspakketten nog samen in het geheugen. Voor groei zijn afzonderlijke lespakketten, incrementele audits met revisiehashes en gescheiden zoekresultaten per vakgebied de eerstvolgende meetpunten. De lokale HTTP-zoekopdracht begrenst nu ook op SQL-niveau tot 60 resultaten.

## Fase 05

Lokale steekproef van 31 selecties uit 10.000 synthetische vragen met 9.000 pogingen gaf een mediaan van circa 8,2 ms op de ontwikkelmachine. De selector indexeert pogingen eenmaal en loopt daarna over de kandidaten. Het register en de les blijven afzonderlijke lokale bestanden. De vier geteste schermbreedtes zeggen niets over geheugenverbruik op oudere telefoons. Meet voor brede uitrol de kosten van een lange geschiedenis, DOM-opbouw, export en bijvoorbeeld 1.000 afzonderlijk geladen lessen.

## Fase 05B · Lokale meting van de vraagindex

Reproduceer met `python3 scripts/v2/benchmark.py` op Linux. Per omvang een nieuw proces en tijdelijke database, 100 synthetische vragen per les, twee relaties per vraag, 300 selecties van 20 met JSON-decodering. Eerste selectie inclusief heropenen, zonder forceren van een lege bestandscache.

| Records | Bytes | Bouw s | Eerste ms | Mediaan ms | p95 ms | Piek proces KiB |
|---:|---:|---:|---:|---:|---:|---:|
| 10.000 | 8.663.040 | 0,120 | 0,369 | 0,079 | 0,104 | 14.592 |
| 100.000 | 87.044.096 | 1,560 | 0,645 | 0,085 | 0,172 | 14.412 |
| 1.000.000 | 876.883.968 | 13,684 | 0,561 | 0,144 | 0,197 | 14.576 |

De test meet geïndexeerde selectie per les en toetsvlag, geen volledige redactionele audit of mobiele laadtijd. De echte bronindex meet 865.136.640 bytes. De besloten vraagindex meet 413.696 bytes. Leespakketten van 291.110 en 168.509 bytes laden elk één volledige les en pagineren de oefenlijst. Test vóór massaproductie ook lange essays, zeldzame filters, concurrerende lezers, omvangrijke afzonderlijke lessen en incrementele audits. De controle over lessen heen leest nog meerdere lessen in geheugen.

## Fase 06 · 14 december 2026

Debian 13 x86-64, headless Chromium 158.0.8127.0 met ANGLE/Vulkan SwiftShader, negen gerapporteerde logische threads en apparaatgeheugenklasse 8. Eén nieuwe browsercontext per scherm, DPR 1, loopback, serviceworker uit. De telefoonproef emuleert de schermmaat. Onderstaande steekproef betreft `d4bbb71`. Daarna veranderde alleen de meervoudsvorm in de interface. De manifest- en cachemetingen gebruiken de bijgewerkte versie.

| Grootheid | 1440 × 920 | 390 × 844 |
|---|---:|---:|
| Tijd tot canvas en twee animatiecallbacks | 701 ms | 350 ms |
| Automatische interne beeldbuffer in rust | 800 × 511 | 371 × 747 |
| Gebruikte JS-heap via CDP | 5.372.920 B | 4.182.324 B |
| Afzonderlijke backing storage via CDP | 11.943.798 B | 11.943.798 B |
| 10 camerawijzigingen met teruglezing, wandtijd | 1,517 s | 0,565 s |
| Effectief aantal gesynchroniseerde stappen per seconde | 6,63 | 17,79 |

Iedere stap wisselt de draairichting, wacht op de rendercallback, leest één pixel en wacht op een volgende callback. De teruglezing forceert synchronisatie. De proef meet een zware interactieve bewerking. Vroege metingen van alleen de callbackfrequentie rond 60 Hz overschatten de weergave. De richtwaarde van 30 zichtbare beelden per seconde is hiermee onbewezen. Een andere run had 3.669 ms nodig tot dezelfde desktopmijlpaal. Meet opnieuw op echte hardware met opname van gepresenteerde frames, koude en warme starts, GPU-geheugen en energie. De heap is geen piekmeting van het volledige browserproces.

62 aanvragen bij de lokale start, samen 822.790 B gemeten response-inhoud, waarvan 73.586 B private metadata. De optionele geometrie, renderer en seizoenen beslaan samen 18.547 B, lokaal per bestand met gzip 8.347 B. Het uiteindelijke installatiemanifest telt 66 adressen en 873.487 B. Met optioneel pakket zijn 70 antwoorden van samen 892.034 B gemeten in Cache Storage. Het bredere leerpakket omvat 141 adressen en 3.747.342 B ongecomprimeerd. Deze aantallen overlappen. Het zijn geen factuur- of maandcijfers.

Eén interleaved buffer van 65.802 driehoeken op de volledige desktopproef en 38.100 in lichte portretmodus. Eén dieptekaart van maximaal 2048² of 1024², vernieuwd bij licht- of geometriewijziging. In rust stopt de animatielus. Coalesceer invoer, verklein het raster tijdens beweging, herstel detail na 180 ms en geef de context bij vertrek vrij. De optionele vier bestanden worden bij gebruik bewaard of samen opnieuw opgehaald via de weergave-instellingen. Het herstelpad veronderstelt dat de kern van de app nog laadt.
