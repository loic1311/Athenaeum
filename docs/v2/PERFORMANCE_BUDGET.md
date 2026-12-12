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
