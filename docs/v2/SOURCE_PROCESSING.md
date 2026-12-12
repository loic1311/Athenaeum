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
