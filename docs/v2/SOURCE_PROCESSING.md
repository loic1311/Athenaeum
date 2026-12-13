# Bibliotheca lokaal gebruiken

## Invoer en bewaring

Houd de originelen in de besloten Drive-map. Kies een lokaal beschikbare, niet openbaar geserveerde submap met de gewenste pdf’s. Een gestreamde Drive-map kan bij het hashen een download veroorzaken. Begin met een beperkte selectie. Bewaar de index op een versleutelde persoonlijke schijf buiten de repository. De index bevat doorzoekbare tekst, lokale paden en redactionele notities. Een Git-negeerregel is geen toegangscontrole.

Benodigd zijn Node 24, Python 3.11 of hoger met SQLite FTS5 en Poppler met pdfinfo en pdftotext op PATH. Gebruik vanuit de projectmap in Bash bijvoorbeeld onderstaande opdrachten. Pas de twee privépaden aan.

```bash
umask 077
sources="$HOME/Drive/Athenaeum/Rome"
work="$HOME/Athenaeum-prive"
mkdir -p "$work"
db="$work/bronnen.sqlite"
tool=scripts/v2/bibliotheca.py
python3 "$tool" "$db" scan "$sources"
python3 "$tool" "$db" scan "$sources" --extract
python3 "$tool" "$db" manifest > "$work/manifest.json"
python3 "$tool" "$db" search "Pompeius"
node scripts/v2/audit.mjs "$work/manifest.json" > "$work/dekking.json"
```

Herhaal scan met --extract om onderbroken pagina’s te hervatten. Voeg --verify toe om alle hashes opnieuw te berekenen. De standaardcontrole vergelijkt bestandssysteem, inode, grootte en tijdskenmerken. De index houdt historische paden bij. Een offline of verdwenen bestand veroorzaakt geen verwijdering. De teller knownPaths is dus geen actuele Drive-telling. Vergelijk de mapinventaris afzonderlijk met Drive-ID’s, wijzigingstijden en hashes. De eerste versie synchroniseert niet automatisch met Drive.

## Technische controle

| Staat | Betekenis | Actie |
|---|---|---|
| pending | Hash geregistreerd | Start extractie |
| partial | Paginatal bekend, extractie gestart | Herhaal scan |
| failed | Leesfout, time-out of ongeldige pdf | Controleer bestand en fouttype. Hervat na herstel |
| check | Ten minste één pagina met minder dan 30 tekens | Bekijk het origineel. Behandel een scan met OCR in een afzonderlijke afgeleide versie |
| extracted | Alle pagina’s technisch geregistreerd, korte pagina’s afgehandeld | Controleer steekproeven, lettertekens, voetnoten, kolommen en paginering vóór analyse |

Een korte pagina kan bewust blanco zijn. Vraag de lijst op met python3 "$tool" "$db" flagged "$sha". Bevestig alleen een werkelijk nagekeken pagina met python3 "$tool" "$db" accept-page "$sha" "$pagina" "$controleur" "$reden". Een ontbrekende tekstlaag is geen geldige reden voor aanvaarding. Bewaar een OCR-afgeleide onder een andere naam en verbind de hashes in het dossier. Automatische OCR, ZIP-import en een grafische leeszaal volgen later.

## Redactioneel contract

Het manifest bevat een lijst van documenten met sha256, pages, state en technische tellingen. Bewaar per editie een privébestand met een JSON-lijst van hoofdstukken. Zie scripts/v2/verify.mjs voor een uitvoerbaar fictief voorbeeld. De veldnamen hieronder zijn verplicht tenzij anders vermeld.

| Eenheid | Velden en betekenis |
|---|---|
| Hoofdstuk | id, sha256, title, author (hoofdstukauteur), edition (titel en gebruikte editie), year, claims |
| Bewering | id, concept, statement, evidence (bewijs en kritiek), printedPages (gedrukte paginanummers als tekst), pdfPage (eerste fysieke PDF-pagina vanaf 1), links |
| Koppeling | lesson (bestaande ID), segment (redactionele sleutel), questions (lijst bestaande vraag-ID’s binnen die les), optioneel review |
| Beoordeling | reviewer, date (JJJJ-MM-DD), rationale, accepted (boolean) |

Gebruik node scripts/v2/audit.mjs "$work/manifest.json" "$work/hoofdstukken.json" voor de matrix. De uitvoer bevat ook de negen proeflessen en nog niet gekoppelde lessen. Gebruik geen zelfbedachte nummering als het origineel ongepagineerd is. Registreer zo’n bron voorlopig apart met stabiele sectie of corpusnummer. De huidige validator richt zich op gepagineerde vakliteratuur. Segmentnamen worden nog niet getoetst aan een segmentregister.

Een hoofdstuk zonder claims blijft open. Een bewering zonder koppeling heeft status analysed. Een koppeling zonder oordeel is integrated. Een gemotiveerde afwijzing geeft revision, een aanvaarding validated. Dit controleert de structuur van een redactionele beslissing. Inhoudelijke toetsing vereist inzage in de aangehaalde pagina’s. De software verklaart nooit automatisch een volledig boek verwerkt.

## Herstel

Verwerk één schrijver per index. Stop de verwerking voor een kopie of gebruik SQLite backup. Bewaar naast de index ook de hoofdstukbestanden, het manifest, de editiegegevens en beslissingen. Controleer de kopie met PRAGMA integrity_check, vergelijk aantallen, herhaal een zoekopdracht en bouw de matrix opnieuw op. Publiceer nooit de uitvoer. Voer bij een beschadigde versie een nieuwe scan in een aparte index uit.

## Bibliotheca vanuit Drive voor desktop

1. Open je persoonlijke Athenaeum-map in Google Drive voor desktop. Klik met rechts op de corpusmap en kies **Offline beschikbaar**. Wacht tot Drive klaar is. Je kunt ook een gedownloade en uitgepakte kopie gebruiken. Zorg dat je naar de map met pdf’s wijst.
2. Installeer Node.js 24, Python 3.11 of hoger en Poppler. Zorg dat `pdfinfo` en `pdftotext` op PATH staan. Op Windows kan dit ook in WSL met `sudo apt install poppler-utils`. Het Drive-pad begint dan bijvoorbeeld met `/mnt/g/`. Controleer het werkelijke pad in Verkenner. PyMuPDF is optioneel voor PDF-bladwijzers en alternatieve extractie. Tesseract en `pdftoppm` zijn optioneel voor OCR.
3. Pak het privécheckpoint uit in een persoonlijke map buiten de Git-checkout. Open een terminal in de checkout op `dev/athenaeum-2.0`. Hieronder staat een werkend Bash-voorbeeld met twee in te vullen mappen.

```bash
work="$HOME/Athenaeum-Bibliotheca"
sources="/pad/naar/de/offline-Drive-map"
python3 scripts/v2/register.py "$work" import "$sources"
python3 scripts/v2/register.py "$work" serve
```

Open [Bibliotheca lokaal](http://127.0.0.1:8765/). De server bindt alleen aan IPv4-loopback, gebruikt één lokale SQLite-index en doet geen aanmeldverzoeken naar Supabase. Het zoekscherm leest de laatst gebouwde momentopname. Sluit de server met Ctrl+C wanneer je klaar bent. Herhaal de import na een onderbreking of nadat Drive nieuwe bestanden lokaal beschikbaar heeft gemaakt.

Zonder checkpoint maakt import een lege lokale index aan en scant de map rechtstreeks. Met checkpoint hergebruikt de index bestaande hashes, teksten en dossiers. Naam en omvang geven een voorlopige koppeling met Drive-ID wanneer er precies één kandidaat is. Bekende Drive-hashes krijgen voorrang. Gewijzigde bytes krijgen een aparte dossieridentiteit. Oude paden kunnen in de database blijven staan. Gebruik de Drive-inventaris voor actuele aantallen en behandel de teller van historische paden als aanwijzing.

`edities.json` bevat handmatig gecontroleerde boekgegevens en hoofdstukgrenzen per SHA-256. `pdf-structuur.json` bevat de metadata, paginalabels en bladwijzers die de PDF zelf meldt. Bladwijzers en labels zijn bronaanwijzingen vóór controle in de zichtbare PDF. Registreer een geverifieerd hoofdstuk met `pdfPage`, `pdfEnd`, `printedPages` en `evidence`. De opdrachten `build` en `import` verversen de momentopname. Voor een leskoppeling vind je de segment- en leerdoel-ID’s van de pilot in `node scripts/v2/audit.mjs`. Het revisieveld uit de matrix hoort in `review.revision`. Een gewijzigde bewering, pagina, relevante lestekst of editie vraagt een nieuwe beoordeling.

Een document kan alle fysieke pagina’s in de index hebben en toch een leesbaarheidsprobleem tonen. De woorden zijn Unicode-woordgroepen uit de huidige tekstlaag. De tokenraming is karakteraantal gedeeld door vier en dient uitsluitend voor capaciteitsplanning. Titelovereenkomst is een aanwijzing voor mogelijke dubbels. Vergelijk edities vóór samenvoeging. In de interface verwijzen analyse, integratie en validatie naar minstens één geregistreerde kenniscomponent. Een open hoofdstuk blijft zichtbaar als werkpunt.

Probeer bij een defecte tekstlaag één pagina opnieuw. De eerdere tekstlaag blijft opgeslagen voor controle.

```bash
python3 scripts/v2/bibliotheca.py "$work/index.sqlite" retry-page "$sources/boek.pdf" 23 --method ocr --language eng
python3 scripts/v2/register.py "$work" build
```

Gebruik `--method mupdf` voor de alternatieve parser. Controleer het resultaat tegen de PDF. De vervangende tekstlaag blijft als aandachtspunt zichtbaar. Controle van werkelijk ontbrekende bladen vereist vergelijking met de gebruikte editie en de fysieke of gedrukte paginavolgorde.

## Diagnose en hervatten per fase

Het nieuwe `dekking.json` is de volledige uitvoer van de strikte dekkingsmatrix. `register.json` biedt de lokale weergave. `edities.json` blijft de redactionele bron. De permanente hoofdsleutel blijft de SHA-256 van het oorspronkelijke pdf-bestand. Gecontroleerde hoofdstukbereiken en individuele boekpaginering zijn afzonderlijke bewijzen. Bij herverpakte pdf’s kunnen alleen de uitgeversgrenzen op hoofdstukniveau verifieerbaar zijn.

```bash
python3 scripts/v2/register.py "$work" import "$sources" --skip-failed
python3 scripts/v2/quality.py "$work"
python3 scripts/v2/register.py "$work" build
```

Imports uit een offline Drive-map lezen bestanden rechtstreeks vanaf schijf, ongeacht de downloadgrens van de Drive-koppeling. Er is geen uploadstap. Bij een beschadigde pagina blijft de eerder opgebouwde index beschikbaar. De werkmap geeft de fout en het ontbrekende bereik weer. Zonder `--skip-failed` probeert de import de mislukte versie opnieuw. Laat bij voorkeur slechts één schrijfproces tegelijk werken.

De diagnose gebruikt de oorspronkelijke PDF, een tweede parser en een kleine grijstintenweergave. Visueel blanco, figuur of tabel, afbeelding zonder tekstlaag en afwijkend resultaat van een parser zijn technische categorieën. Een afbeelding zonder tekst kan zowel een geïllustreerde kaft als een scan van een tekstpagina zijn. Een historische taal vergt de juiste OCR-taaldata en controle van de zichtbare tekst. `tekstkwaliteit.json` bewaart de metingen per versie en PDF-pagina. Herbereken de momentopname na nieuwe verwerking. OCR en handmatig gecontroleerde Unicode-omzettingen bewaren de eerdere tekst in `alternative_text`.

Voor een gecontroleerde omzetting kan `quality.py --approved-map /privépad/tekens.json` een aan een SHA-256 gebonden mapping laden. Iedere regel heeft `reviewer`, `evidence` en `characters` met enkel één PUA-teken naar één ASCII-letter of cijfer. Controleer het glyph in de zichtbare pdf en bewaar de notities naast de index. Correcties blijven zichtbaar en vragen inhoudelijke controle. De scanner leest daarnaast ISBN-kandidaten uit het voorwerk en valideert het controlecijfer. Samenvallende nummers dienen als controlelijst voor versies. Controleer titelblad, editie en fysieke volledigheid vóór samenvoegen.

## Fase 04 · Besloten leespakket

Voor directe zelfstudie volstaat de zelfstandige HTML. Voor de volledige keten pak je fase 03 uit **in een nieuwe privémap buiten de checkout en de webroot**. Leg de bijgewerkte gegevens van fase 04 eroverheen in die kopie. Bewaar de bronarchieven ongewijzigd. De leesomgeving heeft geen internet nodig voor de oefeningen. Bronnen op externe sites vereisen een bewuste klik.

Voer in de checkout de volgende opdrachten uit. Vervang het voorbeeldpad en gebruik de bestaande Python- en Node-omgeving.

```sh
work=/absoluut/pad/naar/privekopie
bash scripts/v2/check.sh
node scripts/v2/audit.mjs "$work/manifest.json" "$work/hoofdstukken.json" "$work/les.private.json" > "$work/hercontrole.json"
node scripts/v2/package.mjs "$work"
python3 scripts/v2/register.py "$work" serve
```

Open http://127.0.0.1:8765/ en kies Paideia. Voor de koppeling vanuit de ontwikkelversie start je in een tweede terminal vanuit dezelfde checkout `python3 -m http.server 8080 --bind 127.0.0.1` en bezoek je http://127.0.0.1:8080/?paideia=local#les/triumviraat-consulaat-59 . Alleen op localhost of 127.0.0.1 verschijnt de extra ingang met die parameter. Gebruik een vertrouwde computer. De lokale server voert geen gebruikersauthenticatie uit.

Na inhoudelijke wijzigingen genereert `python3 scripts/v2/register.py "$work" build` de afgeleide bestanden uit de bestaande index, edities en les. Een nieuwe PDF-import is overbodig. De audit zonder derde argument blijft geschikt voor de oude inventaris maar mist de nieuwe leskoppelingen. De functie `integrate` leidt die bij elke audit opnieuw af. Bewaar zowel de redactionele brondata als de les. De matrix bevat per bron en onderdeel de bijbehorende vraag-ID’s. Een verwijzing bij een alinea hoeft geen zelfstandige examenvraag te dragen.

## Grote of beschadigde publicaties

Maak de map met ontbrekende bestanden offline beschikbaar in Drive voor desktop. Gebruik een privémap met voldoende vrije schijfruimte voor de lokale bestanden en SQLite. De import accepteert een afzonderlijke pdf of een map. Voor een grote reeks kan de index eerst worden opgebouwd en het register daarna één keer.

```sh
python3 scripts/v2/register.py "$work" import "$offline_pdf_or_directory" --skip-failed --defer-register
python3 scripts/v2/register.py "$work" build
```

De index schrijft transacties van maximaal 32 pagina’s. Bij een defecte paginaboom geeft hij afzonderlijk leesbare pagina’s voor en na de fout door. Bij herstart probeert hij alleen ontbrekende fysieke pagina’s. Laat voor een gerichte nieuwe poging op een eerder mislukte versie `--skip-failed` weg. Gebruik `--verify` om hashes ook bij ongewijzigde bestandskenmerken opnieuw te berekenen. `--defer-register` laat de bestaande registerprojectie staan tot `build` die bijwerkt.

Een optioneel privaat `drive-checksums.json` koppelt Drive-ID’s aan bevestigde SHA-256-hashes. Deze hashes hebben voorrang op naam en omvang en herkennen een hernoemde of byte-identieke kopie. Behoud beide Drive-ID’s voor een exact duplicaat. Werk onzekere edities pas na controle van titelblad, volledig paginabereik en exemplaarherkomst bij.

Probeer bij defecte pdf’s eerst op afzonderlijke kopieën de bestaande Poppler- en MuPDF-extractie. Een herschrijving met Ghostscript kan ook pagina’s overslaan en objecten vervangen. Meet het fysieke paginatal, controleer tekstlagen en vergelijk een reeks begin-, midden- en eindpagina’s met een betrouwbaar exemplaar vóór koppeling aan de redactionele index. Noteer bron- en afgeleide hash en bewaar ieder origineel. Zet OCR en alternatieve tekstlagen alleen na inhoudelijke controle in de hoofdindex. De kwaliteitsdiagnose onderscheidt onder meer afbeelding, blanco pagina, parserafwijking en renderfout. Een beeld zonder tekstlaag kan een kaart of een scan zijn. Voer `python3 scripts/v2/quality.py "$work"` uit om de metingen zonder tekstvervanging te vernieuwen.

## Fase 05

Bij een toegankelijke offline map blijft rechtstreekse import de eerste keuze. Voor transport in kleinere stukken gebruik je Python 3.11+ met PyMuPDF en een lege privémap per bron buiten de repository. De overdracht verandert de brondrager niet.

```bash
python3 scripts/v2/parts.py split "$pdf" "$transport"
python3 scripts/v2/parts.py join "$transport/$sha.json" "$hersteld" "$work/drive-checksums.json"
python3 scripts/v2/register.py "$work" import "$hersteld" --skip-failed --defer-register
python3 scripts/v2/register.py "$work" build
python3 scripts/v2/quality.py "$work"
node scripts/v2/quality-check.mjs "$work/les.private.json" "$work/hoofdstukken.json" "$work/dekking.json"
```

Gebruik voor `sha` de door split gemelde hash. Geef het JSON-manifest en alle genummerde ZIP-delen door. Bewaar de bevestigde Drive-hashes onafhankelijk. De blokken zijn 192 MiB of kleiner. De ontvanger controleert volgorde, blok-, ZIP- en eindhash en publiceert lokaal via een harde link op hetzelfde bestandssysteem. Bij onvoldoende ruimte, ontbrekende hardlinkondersteuning of een afwijking blijft de bron behouden. Gebruik in dat geval de rechtstreekse offline import. Een binair blok heeft geen betrouwbaar paginabereik.

Voor inspectie van een selectie maakt `python3 scripts/v2/parts.py pages "$pdf" "$pagina_map"` aanvullende pdf’s zonder rasterisatie. Het bijbehorende manifest bevat origineel, labels, fysieke bereiken vanaf 1 en hashes per afgeleide. Een enkelvoudige te grote pagina vereist binair transport. Houd afgeleiden buiten de invoermap. Ze kunnen documentstructuur verliezen. Registreer geen deelbestand als nieuwe publicatie.

Bij een geverifieerde lineaire reeks is `pdfPage` de eerste fysieke pagina, `pdfEnd` de laatste en `pdfAnchor` de oorspronkelijke kernpagina binnen de reeks. Neem voor een niet-lineaire reeks geen vaste offset aan. Een inhoudelijk gewijzigde claim vraagt nieuwe controle. Zie [Lesprotocol](LESSON_PROTOCOL.md).

Bij een scan met spreads vermeldt de paginakaart per gedrukte pagina de fysieke pdf-pagina en de kant van de spread. Opeenvolgende hoofdstukken kunnen op dezelfde fysieke pagina eindigen en beginnen. Leg aantoonbaar ontbrekende gedrukte pagina’s binnen een hoofdstuk vast in `missingPrintedPages`. Vergelijk hoofdstukopeningen en overgangen met de gedrukte inhoudsopgave en paginabeelden. Een volledig geïndexeerde pdf kan een onvolledige boekscan zijn.

## Fase 05B · Hoofdstukdossiers

Leg bij gemengde scans de ontbrekende gedrukte folia expliciet vast in missingPrintedPages. Controleer per aangehaalde spread beide kanten. Registreer een afzonderlijke vindplaats bij een omgezette tekst. De handmatige controle blijft herkenbaar in de audit. Bewaar bij reading de reikwijdte en beperkingen volgens [de kennisarchitectuur](KNOWLEDGE_ARCHITECTURE.md). Gebruik build bij gewijzigde les- of editiegegevens. Een reeds geïndexeerde pdf hoeft daarvoor niet opnieuw te worden geëxtraheerd. De privéserver levert de geselecteerde lezer via /paideia of /paideia?les=code. Controleer de terugkoppeling vanaf het hoofdstuk.
