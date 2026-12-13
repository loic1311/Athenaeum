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
