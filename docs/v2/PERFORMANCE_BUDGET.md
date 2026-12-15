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

Debian 13 x86-64, headless Chromium 158.0.8127.0 met ANGLE/Vulkan SwiftShader, negen gerapporteerde logische threads en apparaatgeheugenklasse 8. Eén nieuwe browsercontext per scherm, DPR 1, loopback, serviceworker uit. De telefoonproef emuleert de schermmaat. Steekproef op `108c2ca` met installatieversie `1.6.1-207`. Elke maat kreeg één afzonderlijke koude start. Herhaal deze proef voor een betrouwbare verdeling.

| Grootheid | 1440 × 920 | 390 × 844 |
|---|---:|---:|
| Tijd tot canvas en twee animatiecallbacks | 735 ms | 325 ms |
| Automatische interne beeldbuffer in rust | 800 × 511 | 371 × 747 |
| Gebruikte JS-heap via CDP | 4.159.684 B | 5.063.852 B |
| Afzonderlijke backing storage via CDP | 11.949.395 B | 11.949.395 B |
| 10 camerawijzigingen met teruglezing, wandtijd | 1,391 s | 0,570 s |
| Effectief aantal gesynchroniseerde stappen per seconde | 7,20 | 17,66 |

Iedere stap wisselt de draairichting, wacht op de rendercallback, leest één pixel en wacht op een volgende callback. De teruglezing forceert synchronisatie. De proef meet een zware interactieve bewerking. Vroege metingen van alleen de callbackfrequentie rond 60 Hz overschatten de weergave. De richtwaarde van 30 zichtbare beelden per seconde is hiermee onbewezen. Een andere run had 3.669 ms nodig tot dezelfde desktopmijlpaal. Meet opnieuw op echte hardware met opname van gepresenteerde frames, koude en warme starts, GPU-geheugen en energie. De heap is geen piekmeting van het volledige browserproces.

62 aanvragen bij de lokale start, samen 829.494 B gemeten response-inhoud, waarvan 73.586 B private metadata. De optionele geometrie, renderer en seizoenen beslaan samen 18.547 B, lokaal per bestand met gzip 8.347 B. Het uiteindelijke installatiemanifest telt 66 adressen en 880.039 B. Met optioneel pakket zijn 70 antwoorden van samen 898.586 B gemeten in Cache Storage. Het bredere leerpakket omvat 141 adressen en 3.753.894 B ongecomprimeerd. Deze aantallen overlappen. Het zijn geen factuur- of maandcijfers.

Eén interleaved buffer van 65.802 driehoeken op de volledige desktopproef en 38.100 in lichte portretmodus. Eén dieptekaart van maximaal 2048² of 1024², vernieuwd bij licht- of geometriewijziging. In rust stopt de animatielus. Coalesceer invoer, verklein het raster tijdens beweging, herstel detail na 180 ms en geef de context bij vertrek vrij. De optionele vier bestanden worden bij gebruik bewaard of samen opnieuw opgehaald via de weergave-instellingen. Het herstelpad veronderstelt dat de kern van de app nog laadt.

### Herstart en levensduur

Met actieve serviceworker en volledig wijkpakket kostten drie herstarts bij 1440 × 920 achtereenvolgens 3.413, 519 en 1.364 ms tot hetzelfde meetpunt. De installatiekern levert lokaal 304.650 B bij gzip per bestand, het volledige leerpakket 1.304.082 B. De hostingconfiguratie en mobiele radio zijn hier niet gemeten.

Bij tien rondgangen via Playwright met elementverwijzingen op desktop steeg de door Chromium gemelde embedder-heap na geforceerde opruiming van 2.885.200 naar 9.801.216 B. Bij een aparte lus zonder vastgehouden elementverwijzingen op 390 × 844 bleven 446 DOM-knopen en 56 luisteraars staan bij 0, 5, 10, 15 en 20 rondgangen tussen Bibliotheca en de wijk. JS-gebruik na opruiming bij 5 en 20 rondgangen was respectievelijk 2.332.992 en 2.384.084 B. Bij herhaling op desktop zonder vastgehouden elementen bleven 453 DOM-knopen en 56 luisteraars staan. De embedder-heap na twintig rondgangen was daar 1.700.320 B. De eerder waargenomen groei bleek dus afhankelijk van de proefopzet. Dit sluit een lek of een GPU-piek bij een andere belasting niet uit.

### Laatste correctie voor liggende schermen

Versie 208 voegt 53 bytes CSS toe aan de afmetingen hierboven. De installatiekern is 880.092 B, samen met de optionele wijk 898.639 B en het volledige leerpakket 3.753.947 B. Gzip per bestand levert voor de kern 304.655 B en voor het leerpakket 1.304.087 B. Het grafische programma, de gegevens en het cameragedrag bleven ongewijzigd.

## Meetronde 209 · 14 december 2026

Zelfde telwijze voor beide commits. Tel de bestanden van elk manifest inclusief index.html rechtstreeks vanuit Git. Comprimeer per bestand via Node 24 gzip. De eerdere meting met de lokale server omvat ook de aanpassing van de ingang door de server.

| Onderdeel | 208 in Git | 209 in Git | 209 gzip |
|---|---:|---:|---:|
| Installatiekern | 879.796 B | 903.823 B | 312.407 B |
| Optionele 3D-laag | 18.547 B | 18.704 B | 8.400 B |
| Volledig leerpakket volgens all | 3.753.651 B | 3.777.678 B | 1.311.839 B |

De kern groeide met 24.027 B of 7.933 B na gzip. In de lokale browsercache telden 67 ingangen samen 904.122 B en 71 met het 3D-pakket 922.826 B. Eén koude opstart van de lokale app per formaat zonder serviceworker leverde 63 responsen en 853.734 B vanaf loopback, inclusief 73.586 B besloten registermetadata. De twee lesbestanden laden apart.

| Chromium 158, SwiftShader | Eerste canvas plus twee frames | JS-heap na 1,15 s | Tien gesynchroniseerde camerastappen |
|---|---:|---:|---:|
| 1440 × 920 | 550 ms | 5.205.876 B | 1.252 ms |
| 390 × 844 | 338 ms | 4.334.848 B | 476 ms |

De proef wacht op een pixeluitlezing en twee framecallbacks per stap. Dit meet kosten van softwarematige hertekening. Het meet geen zichtbare framerate van een telefoon. In de losse proef duurde de selectie van Italië 1.042 en 1.004 ms, met respectievelijk 30 en 25 canvasupdates. De langste tussenpoos op smal scherm was 236 ms. Controleer het opschalen aan het einde op echte hardware vóór verdere verzwaring.

Tien wissels tussen plattegrond en bol met gereduceerde beweging. Met door Playwright vastgehouden elementverwijzingen stegen de buffers na opruiming tot 103.476.569 B. Bij wachten op booleans zonder elementverwijzingen bleven ze op beide formaten na 1, 5 en 10 rondgangen 10.164.536 B met telkens 35 luisteraars. Op desktop steeg het aantal DOM-knopen bij de laatste meting van 410 naar 660, mobiel bleef het 411. Een langere controle met actieve animaties en GPU-profiel blijft nodig. Deze cijfers bewijzen geen lekvrije applicatie.

## 06C · Installatieversie 218 tegenover 209

Gemeten op dezelfde uitvoerder met Chromium 158.0.8127.0 en ANGLE SwiftShader. Lege context per proef, lokale HTML offline, vaste zomertijd op de klok van de wijk, hoge 3D-kwaliteit en één meting per combinatie. Geen hardware-GPU. Deze meting is een regressiesignaal en voorspelt geen framerate op een fysiek toestel.

| Venster en versie | Canvas gereed in ms | Tien gesynchroniseerde camerastappen in ms | Italië kiezen in ms | Bolupdates | Langste tussenpoos in ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1440 × 920 · 209 | 3701 | 12500 | 1189 | 16 | 215 |
| 1440 × 920 · 218 | 3071 | 13026 | 1345 | 10 | 294 |
| 390 × 844 · 209 | 1851 | 4494 | 1005 | 28 | 131 |
| 390 × 844 · 218 | 2029 | 4079 | 1038 | 25 | 200 |

Start tot zichtbaar canvas plus twee framecallbacks. De tien draaiopdrachten wisselden links en rechts af met readPixels en een tweede framecallback per stap. De bolmeting volgde wijzigingen van data-lon tot de scherpe weergave van Italië. De intervallen sluiten de tijd vóór de eerste wijziging uit. De bol leverde in beide vensters minder tussenbeelden. Controleer de projectiekosten en CSS-compositie op echte hardware vóór vrijgave. De lichte modus, 2D en verminderde beweging blijven beschikbaar.

| Manifestgroep | 209 bestanden / bytes / gzip | 218 bestanden / bytes / gzip |
| --- | ---: | ---: |
| Eerste installatie | 67 / 904122 / 312760 | 68 / 951980 / 327074 |
| Optionele geometrie en seizoenen | 4 / 18704 / 8337 | 4 / 20525 / 9108 |
| Alle leerbestanden inclusief eerste installatie | 142 / 3777977 / 1314265 | 148 / 3971947 / 1465930 |
| Waarvan historische platen | 0 / 0 / 0 | 5 / 146112 / 137351 |

Elke manifest-URL afzonderlijk, inclusief mapadressen als index.html. Gzip niveau 9 per bestand, zonder HTTP-headers. Dit is geen netwerktrace. De wijkdownload neemt tegelijk de vier optionele bestanden en de vijf publieke platen mee. In een schone proef ging de cache van 68 bestanden en 951980 bytes naar 77 bestanden en 1118617 bytes. Controle op afwezigheid van privé-URL’s, afbreken, beschadigde module, herstel en offline herstart geslaagd. De privéproef zelf is een afzonderlijk bestand van 1071002 bytes.

## Vergelijking van 218 en 220

Chromium 158 met SwiftShader, in een leeg browserprofiel zonder netwerk. Drie afwisselende paren per formaat. Na de eerste weergave van de wereldbol volgde 1.950 ms rust. Meet daarna bij selectie van Italië het grootste interval tussen twee updates van `data-lon` tot de scherpe eindstand. Dit meet een DOM-signaal. De renderfrequentie van een telefoon of grafische kaart vergt een afzonderlijke proef.

| Venster in CSS-pixels | 218 · intervallen in ms | 220 · intervallen in ms | Mediaan 218 → 220 |
|---|---|---|---|
| 1440 × 920 | 120, 123, 149 | 65, 80, 171 | 123 → 80 |
| 390 × 844 | 128, 143, 107 | 125, 97, 96 | 128 → 97 |

Desktop had met 220 ook een slechtere uitschieter. De eerste proef met 219 vertoonde op mobiel juist een hogere mediaan. Houd het oordeel voorlopig. Eén kusttextuur en een beeldbuffer blijven beschikbaar. Hergebruik de lijnobjecten en de sinus- en cosinuswaarden van de Romeinse polygonen. Verminder schaduwen en detail tijdens beweging. De eindweergave ging in deze desktopproef van 811 naar 800 monsters per zijde. Mobiel bleef ze op 420. Controleer het detail ook op een groter scherm.
