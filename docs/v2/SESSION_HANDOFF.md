# Overdracht · 16 december 2026

## Fase 07B · Installatieversie 223

Werk op `codex/athenaeum-07b`, vanaf het jongste geverifieerde uiteinde. Code voor 223 staat op [e512511](https://github.com/loic1311/Athenaeum/commit/e512511756990d3bd6699b7895b9ac9d3cfda0a1). De eerdere versie 220 is herleid tot `1504767`, met faseoverdracht `727146c`. Er is geen wijziging aan de productiebranch. De versiesleutel van de serviceworker scheidt de ontwikkeling van de vorige offlinecache.

| Commit | Werk |
|---|---|
| cb2b7f9 | Gerichte oefenvarianten, uitgesteld bewijs, hulp en compatibele overdracht |
| df74572 | Camerabeweging, toetsenbordfocus, oriëntatie en context bij terugkeer |
| 0c28f36 | [Onderzoeksvaardigheden](../qgis-curriculum.md) op basis van c2c7aa8, uitsluitend voorbereiding |
| 1498731 | Lokale bundelaar, analyse bij de vindplaats en gelijktijdige gebeurtenissen |
| 04570b3 | Gescheiden vraagfamilies over lesgrenzen bij privédistributie |
| 310c883 | Profielgebonden schrijfacties en herstel bij opslagfouten |
| e512511 | Herstel van kaartprojectie per jaar en een importproef met 12.000 fictieve pogingen |

### Volgende controle

Gebruik de bijbehorende besloten bundel met de laatste lesrevisies. De uitgepakte privémap is de inhoudelijke bron. Controleer de hashes en start eerst de meegeleverde lezer. Vermijd een nieuwe indexering van ongewijzigde bestanden. De resultaten en werkbestanden van de redactie blijven buiten Git. De oorspronkelijke beslissingen en de overdracht hieronder blijven beschikbaar.

1. Herhaal bij wijziging `bash scripts/v2/check.sh`, `node scripts/verify-release.mjs PAD_NAAR_PRODUCTIEKOPIE` en de aparte browserproef met `ATHENAEUM_BASELINE` en `ATHENAEUM_CHROMIUM`. De releasecontrole vergelijkt bestaande leerdoel-ID’s. De test op opslagquota gebruikt gesimuleerde opslag. Test oorsprongsgebonden opslag ook op fysieke toestellen.
2. De gemeten technische regressieset voor 223 omvat 98 Node-proeven, 19 Python-proeven en 26 browserproeven. De afgescheiden PostgreSQL- en Supabase-suites zijn hier niet opnieuw uitgevoerd. Gebruik hiervoor alleen de tijdelijke teststack uit de CI-configuratie. Herstel van twee tabbladen is beproefd voor leesmarkeringen. Gelijktijdige concepten, uitval midden in een schrijfactie en cloudsynchronisatie van besloten lessen blijven open.
3. Controleer de bronpassages, classificaties, alternatieve antwoorden en de onafhankelijke toetsvormen met een vakinhoudelijke tweede beoordelaar. De lokale cumulatieve oefentoets toont een model na iedere vraag en is ongeschikt als afgeschermd formeel examen. Fase 08 wacht op de toegangstoets van 07B. De instructies voor de dagelijkse omgeving staan in [Praeceptor](PRAECEPTOR.md) en [Ephemeris](EPHEMERIS.md).

# Overdracht · 15 december 2026

## Fase 07 · Dagelijkse studie, installatieversie 220

De ontwikkelbranch is `dev/athenaeum-2.0`. Basis 06C `4a819bc59c957420b87753a92bc5f4977fdab127`. Hervat vanaf het nieuwste gecontroleerde GitHub-uiteinde. Dit document volgt op de drie codecommits.

| Checkpoint | Verandering |
|---|---|
| `1e421c472aacfcc2a18192da2046069b8cdc7cdd` | Versiegebonden bewijs, overdracht van pogingen en controle van de redactionele koppeling |
| `97a560e626b18df76ac19234114e0372b7e0629b` | Vandaag, Ephemeris, terugkeer uit de lezer, kaartmomenten en eerste optimalisatie |
| `15047671f372d83b22126e613710b116e6481fc0` | 220. Sessies controleren, herhaling ook in de lezer, dekkingsgrens tonen, SVG hergebruiken, regressies en geïsoleerde accountcontrole |

[GitHub Actions 55](https://github.com/loic1311/Athenaeum/actions/runs/49590235956) slaagde op de derde codecommit. 89 Node-tests met de nieuwe scenario’s, 19 Python-tests, 26 browsertests, één PostgreSQL-test en vier Supabase-tests. De 24 oudere Node-proeven zijn een deelverzameling. Lokaal zijn syntax, catalogus, installatiebestanden, vrijgavecontrole, Node-, Python- en browsertests herhaald. De privécontrole volgde de volledige route in Chromium en WebKit en afzonderlijk via de lokale server. Zie het besloten rapport voor inhoud, beelden, matrix en timing.

1. Controleer Git-status en de actuele ref. Vergelijk bomen bij afwijkende lokale commit-ID’s. De GitHub-koppeling heeft de bomen van de drie lokale commits exact gecontroleerd. Hergebruik een oude scratchmap alleen na vergelijking. De oude 06C-map bleef onaangeroerd.
2. Open het besloten pakket van fase 07 in een afzonderlijke browseromgeving. Gebruik de originele, ingesloten HTML voor offlinegebruik. De twee leespakketten, hun korte redacties en de vorige bronmatrix staan uitsluitend in het privéarchief. De originele index en publicaties blijven afzonderlijk. Houd ook alle gebruikersuitvoer buiten Git.
3. Controleer `AGENTS.md`, [Praeceptor](PRAECEPTOR.md), [Ephemeris](EPHEMERIS.md) en [de routekaart](ROADMAP.md). Draai `bash scripts/v2/check.sh` en de relevante fasen van de bestaande workflow. Werk op een kopie van het privédossier. De inhoud van een openbare test moet fictief blijven.
4. Maak per kenniscomponent zichtbaar welke tweede, onafhankelijk ontworpen vraag en welke toepassing ontbreekt. Test de eerste aanvulling met nieuwe en terugkerende profielen. Verlaag de beheersingsdrempel niet om meer statussen toe te kennen. Beoordeel de bron en de correctiesleutel afzonderlijk. Start nog geen fase 08.

Geen productie-, migratie- of configuratiewijzigingen. Terugweg via het bewaarde pakket van 218 en gescheiden browseropslag. Exporteer vooraf vanuit Vandaag én de les. Geen automatische terugmigratie van nieuwe gebeurtenissen naar oudere software. Een actuele privésessie gebruikt nog lokale opslag. Voorkom gelijktijdige schrijvers. Uitgestelde gebruikersmetingen, echte 200%-zoom, schermlezer, fysieke toestellen, volledige interdisciplinaire selectie, stemkwaliteit en onafhankelijke broncontrole staan open.

## Fase 06C · Installatieversie 218

Basis `a22bb7c2a246381379666f1c928beeee73a84ef3` (209). Actuele applicatiecode `4601cc8da481260a19826be98742201409231ded` (218). De documentatie volgt apart. Controleer het actuele uiteinde met `git log -1`. Werk alleen op `dev/athenaeum-2.0`. De eenmalige nachttaak is beëindigd en uitgeschakeld. De hervatting heeft voortgebouwd op de vijf bestaande commits tot `e6518a3`. Geen productiepublicatie of start van 07.

- 210–214. Deurcamera, gelaagde ontvangstruimtes, gebonden atlas en tijdsbalk, directe zaalopbouw, beplanting en terugkeer vanuit de lezer.
- 215–218. Drie herleidbare Romeinse momentopnamen, vijf platen, grotere toetsbare vlakken, glas en papier in de ingebedde lezer, herlaadbare atlasstand, mobiele zichtlijnen en een eigen decor per zaal. Zie [WIJK.md](WIJK.md) voor de gegevens en bediening.
- Bewijs op 218. Lokale JavaScript- en TypeScript-controle, herbouw van catalogus en offlinebestanden, vergelijking met `351cc56`, 74 Node- en 19 Python-tests en 26 browsertests geslaagd. Chromium 158 met softwareweergave en WebKit 26.5 met uitgeschakelde compositie. Proef met fictieve gegevens, toetsconcepten, les, bron en terug, onderbroken en beschadigde cache, contextverlies en een zelfstandige opname zonder netwerk. De privébeelden, details en logs blijven buiten Git. Zie [prestaties](PERFORMANCE_BUDGET.md).
- Nog open. Fysieke telefoon, tablet en GPU, echte browserzoom 200%, schermlezer, onafhankelijke visuele aanvaarding en inhoudelijke broncontrole. Geen live database, productiesynchronisatie, CI-run of publicatie uitgevoerd. Klassieke vervolgpagina’s behouden hun bestaande vormgeving. Bij ontbrekende serviceworker de losse proef gebruiken.

### Exact hervatten

1. Controleer `git status -sb`, `git diff`, `git diff --cached`, `git log -10 --oneline` en `git ls-remote origin refs/heads/dev/athenaeum-2.0`. Controleer bij onbereikbare Git-transportlaag de ref op GitHub. Bewaar alle lokale verschillen, vergelijk nieuwe commits en werk alleen bij via een gecontroleerde fast-forward. Geen reset.
2. Lees AGENTS.md en de actuele documenten in docs/v2. Gebruik voor de proef een nieuwe map en een leeg browserprofiel. Open de besloten HTML of volg LEESMIJ.txt bij het aparte pakket met de exacte code-zip van 218. Voor een bestaande lokale index gelden [de lokale startinstructies](WIJK.md). Geen privébestanden in de webroot of repository plaatsen.
3. Start voor de publieke controles met Node 24, Python 3.11+ en Poppler. Draai `bash scripts/v2/check.sh`, `node scripts/build-catalog.mjs`, `node scripts/build-offline.mjs` en `git diff --check`. Controleer dat gegenereerde bestanden ongewijzigd zijn. Met Playwright 1.62.1 en beide browsers beschikbaar voer je uit wat hieronder staat.
4. Beoordeel eerst met fysieke bediening het plein, de deuropening van ieder huis en de mobiele leesbaarheid. Controleer in Paideia de drie kaartjaren, de tijdvakfoto, de privéles, het bronvenster, herladen, terug en eventueel verlies van WebGL. Vergelijk met de besloten opnamen. Start alleen na een nieuwe opdracht verdere ontwikkeling.
5. Terugweg voor visuele vergelijking via `git worktree add --detach ../wijk209 a22bb7c2a246381379666f1c928beeee73a84ef3` en een apart profiel op een andere lokale poort. De eerder bewaarde privéversie kan daarnaast open. Bewaar voortgang en exports. Geen schemawijziging om terug te draaien.

```bash
basis="$(mktemp -d)"
git archive 351cc56dff6af311b2c543d6cfef67fc66d705fd | tar -x -C "$basis"
node scripts/verify-release.mjs "$basis"
ATHENAEUM_BASELINE="$basis" node --test scripts/verify-browser.mjs
```

## Archief · 14 december 2026

## Fase 06 · Verfijning, installatieversie 209

Startpunt `5eb2703221ac108dc2afc4e4364b7d0cecd9227f`. De nieuwe uitvoerbare code staat op `51827293b793466ba4444b23bc6af78209af35fe` op `dev/athenaeum-2.0`. Gebruik `git log -1` voor de daaropvolgende documentatiecommit. Geen productie- of gegevenswijzigingen.

- De wijk en de kop blijven in dezelfde navigatieomgeving. De gevelcamera verandert hoogte, hoek en afstand. De bol gebruikt lokale kustlijnen, draaibediening en zeven indicatieve zoekzones. Bij de overgang naar de tijdsbalk blijft het bolbeeld als teruglink zichtbaar. Zie [bediening en beperkingen](WIJK.md).
- Na een fout met de mobiele onderbalk is de vervaging verplaatst naar de achtergrondlaag. Bij maximale zoom reserveert de projectie ruimte tussen opschriften. Alle zeven ingangen waren bij de laatste proef op acht formaten bereikbaar in 2D en 3D, ook na herhaald draaien en zoomen.
- Lokaal 71 Node- en 19 Python-tests geslaagd, inclusief controle van projectie en heen- en terugroutes. Catalogus, manifest, JavaScript en releasecontrole geslaagd. [CI](https://github.com/loic1311/Athenaeum/actions/runs/49378897659) bevestigt 22 browsertests met Chromium en WebKit, tijdelijke PostgreSQL en Supabase. Eén Python-proef is in CI overgeslagen en lokaal uitgevoerd.
- Gecontroleerd in de besloten proef met fictief profiel en in de losse HTML zonder externe aanvragen. Beide lesversies, antwoordmodel, bron, hervatting en toetsconcept werken. Afzonderlijke proef met het archief op de codecommit bevestigt het uitgebreide dossier, beide proeflessen en de klassieke lesroute. Het pakket en de beelden blijven privé.
- Resultaten en onzekerheden staan in [de meting](PERFORMANCE_BUDGET.md). Eerst fysieke bediening en vloeiendheid beoordelen, daarna pas fase 07 bij opdracht. Op de ontwikkelbranch kan men de vorige toestand afzonderlijk bekijken met `git worktree add --detach ../wijk-208 5eb2703`. Gebruik daarvoor een apart testprofiel en een andere lokale poort. Laat de actieve werkmap en studiegegevens staan.

## Archief · Technische oplevering 208

Werk uitsluitend op `dev/athenaeum-2.0`. Het functionele checkpoint is `108c2ca0460638679841964809243465e96e2823`. Na de documentatie op `1d452c7` is de ondergrond van de camerabalk in liggende stand nog op het donkere HUD-groen gezet. Dit is installatieversie 208. Bepaal het laatste checkpoint met `git log -1 --format=%H -- docs/v2/SESSION_HANDOFF.md`. Controleer HEAD, upstream, status en eigen wijzigingen vóór nieuw werk. Het gepubliceerde product is in deze fase ongemoeid gelaten.

- De herstelde tussenstand is `adec278`. Het vervolg voegt onder meer klikbare 2D-gevels, systeemvoorkeuren zonder blijvende overschrijving, het cameraoverzicht op 320 px en één schaal voor perioden en markeringen toe. De zeven paden en Historiai kregen afzonderlijke illustraties en de leeszaal kreeg gecombineerde filters. Zie [handleiding](WIJK.md).
- Lokaal `bash scripts/v2/check.sh` met 69 Node-tests en 19 Python-tests geslaagd. Catalogus, offlinebestanden, releasecontrole en `git diff --check` geslaagd. [CI op het codecheckpoint](https://github.com/loic1311/Athenaeum/actions/runs/49371201913) telt daarnaast 22 browserproeven, PostgreSQL met vijf sessies en herstel, tijdelijke Supabase met aanmelding, synchronisatie en meldingsinstellingen. Eén optionele PyMuPDF-proef werd daar overgeslagen en lokaal uitgevoerd.
- Op een geïsoleerd profiel zijn beide besloten lessen via Rome geopend. Oefenconcept, model, bron, herladen, terugkeer, toetsconcept, register en activiteitsweergave zijn getest. De persoonlijke HTML-proef herhaalde deze les- en toetsroutes zonder externe aanvragen. De aanvullende startprocedure controleert een apart Git-archief. De volledige index, het privéprotocol en de beelden blijven buiten Git.
- De visuele evaluatie betrof echte browserbeelden en een opname. Automatische tests omvatten WebGL-verlies, afbreken, snel wisselen, tabletrotatie, 320–1920 CSS-pixels, toetsenbord, gereduceerde beweging en de offlinecache. [Meetresultaten en grenzen](PERFORMANCE_BUDGET.md). Controleer nog de zichtbare framerate en energie op hardware, echte 200% zoom, schermlezeruitspraak en gebruikerswaardering. Een smaller venster op DPR 2 vervangt geen zoomtest.
- Geen nieuwe bronverwerking. De leeszaal toont ook de twee mislukte extracties en de pagineringslacunes. Claims, technische indexering en beheersing blijven afzonderlijk. De privébestanden zijn ongewijzigd.

**Volgende opdracht na afzonderlijke start van fase 07.** Leg in een geïsoleerde proef de betekenis vast van leesactiviteit, beantwoorde vraag, zelfbeoordeling en toetsresultaat per profiel, component en revisie. Begin met een reproduceerbare test van dubbel ontvangen gebeurtenissen en een nieuwe vraagversie. Behoud historie en voorkom dat activiteit tot beheersing promoveert. De adaptieve motor is nog niet gestart.

### Historiek van de herstart

De ontwikkelbranch begon deze fase op `0cbdfc842ba94d6ce4acd03b7f9f5db82f72f323`. Bij de onderbreking stonden lokaal en op GitHub vijf volgende commits tot en met `d4bbb71530e3aeff91676dde195b3cd10442e235`. [De controles op die commit](https://github.com/loic1311/Athenaeum/actions/runs/49310007043) slaagden, inclusief de tijdelijke databases. De onafgewerkte teksten, de verbeterde enkelvoudsvormen en [de technische handleiding](WIJK.md) zijn bij hervatting veiliggesteld.

De wijk, camera, plattegrond, paden, tijdsbalk, privélessen, toetsen en overige ingangen zijn aanwezig. De visuele eindcontrole en de controle van de privéproef zijn hierboven verwerkt. De softwarematige grafische proef blijft onder de streefwaarde bij gedwongen pixelsynchronisatie. Toestelproeven en onafhankelijke visuele goedkeuring ontbreken. Geen productiepublicatie of start van fase 07.

# Archief · 13 december 2026

## Fase 05B · Kennisarchitectuur en twee besloten lessen

Werk op `dev/athenaeum-2.0`. Basis na de import `fbd449d86c744f39f72d21dd03f08aee03774ac5`. Volgorde van codewijzigingen `686048a`, `864ac37`, `872a741`. Zoek de afsluitende documentatiecommit met `git log -1 --format=%H -- docs/v2/KNOWLEDGE_ARCHITECTURE.md` of in het private rapport. Oudere opdrachten hieronder beschrijven de toenmalige stand.

- Lees [de productiestandaard](KNOWLEDGE_ARCHITECTURE.md) en het besloten 05B-pakket. Bouw uitsluitend in een nieuwe map met de herstelprocedure uit het pakket en de bestaande werkmap na de aanvullende import. Geen pdf opnieuw importeren. Beide eerdere archieven, de oude lezers, de bronindex en exports van profielen bewaren. Bij terugkeer naar de eerdere revisie de bijbehorende map en versie van de lezer heropenen.
- Controle op 272 van 274 geregistreerde Drive-items en 184.922 geïndexeerde pdf-pagina’s. De twee verwijzingen naar hetzelfde softwarehandboek zijn behouden. De 23 ontbrekende gedrukte pagina’s in de gemengde scan zijn expliciet geregistreerd. De twee beschadigde exemplaren en de controle van onregelmatige paginering blijven open.
- Twee lespakketten met 83 alinea’s, 32 doelen, 68 unieke kenniscomponenten en 278 vragen, waaronder 81 voorbehouden toetsvragen. De twee lessen delen twee componenten. Beide slagen voor de gemodelleerde dekkingscriteria. Vijf waarschuwingen bij afwijkende paginering. De AI-review geldt uitsluitend voor de geteste revisies. Geen onafhankelijke menselijke validatie of volledige hoofdstukdekking.
- 58 Node- en 17 Python-tests geslaagd, inclusief oudere schema’s. Catalogus, offlinebouw en releasevergelijking geslaagd. [CI op de laatste codecommit](https://github.com/loic1311/Athenaeum/actions/runs/49169505437) geslaagd. Besloten controle met 1.027 scoregevallen, alle toetsvarianten, Chromium op 320, 390, 820 en 1440 px, lokaal profielherstel, uitval van opslag, terugkoppeling naar dossiers en herbouw van vier byte-identieke bestanden. Zie [metingen](PERFORMANCE_BUDGET.md).
- Geen cloudmigratie, automatische externe diensten of productievrijgave. De profielcode is alleen een lokale scheiding. Gebruik fictieve profielen voor proeven. Openstaande academische kwesties, passages, concurrerende antwoorden en het curriculum zijn privé gedocumenteerd.
- Volgende opdracht voor Astra in fase 06. Bouw eerst één verticale doorsnede met zeven bereikbare gebouwen, de 2D-weergave en een optioneel geladen 3D-laag. Test de beweging via Paideia naar de kaart, het pad, een fictieve les en terug. Controleer toetsenbord, verminderde beweging, ontbrekende assets en verlies van de grafische context. Behoud deep links en terugkeerpositie. Houd de echte lessen buiten de distributie.

## Fase 05 · Aanvulling corpusimport

Basis `f41f1cd4f2806cc5c5262ad0c80da76ce4f3f4a8`. De zes aangeleverde pdf’s stemmen overeen met de Drive-hashes. De private Bibliotheca telt nu 272 technisch geïndexeerde Drive-items uit 274. Twee Drive-ID’s verwijzen naar hetzelfde exemplaar van het softwarehandboek. De aanvulling bevat 6.111 pdf-pagina’s, 179 hoofdstukrecords en 14 geanalyseerde passages. De bestaande leskoppelingen blijven raadpleegbaar.

- Raadpleeg het besloten corpusimportcheckpoint met paginakaart, editiegegevens en indexaanvulling. Pas de aanvulling toe op een kopie van de fase 05-werkmap. De index blijft buiten repository en webroot.
- De scan van het Oxford-handboek gebruikt enkele bladen en spreads. Er ontbreken 23 gedrukte pagina’s binnen hoofdstukbereiken en er is geen gedrukte index. Citeer een aanwezige boekpagina met fysieke pdf-pagina en, bij een spread, de juiste kant. Boekstatus geeft alleen technische dekking van de aangeleverde pdf weer.
- Twee beschadigde bestanden blijven in de wachtrij voor vervanging. Volg SOURCE_PROCESSING voor controle en behoud van hun bestaande fragmenten.
- De privécontrole omvat alle zes dossiers, zoekproeven, de bestaande pilot, indexintegriteit en herstel uit de indexaanvulling. Draai `bash scripts/v2/check.sh` opnieuw bij codewijzigingen. De volgende inhoudelijke sessie kan de geanalyseerde passages en resterende lacunes raadplegen vóór gebruik in lessen.

## Fase 05 · Academische pilot

Werk op `dev/athenaeum-2.0`. Basis `82b6c86b4860c51ba86c48b3990071cca16bd997`. Tussencommits `dd42f2a` en `3b0382b`. Bepaal de afsluitende commit met `git log -1 --format=%H -- docs/v2/SESSION_HANDOFF.md`. Lees het [lesprotocol](LESSON_PROTOCOL.md) en het besloten fase 05-pakket.

- Schema 2, versie 1.1. De besloten pilot telt 53 alinea’s, 46 bronrecords en 84 vragen voor 20 doelen. De oude 44 alinea’s zijn in de privécontrole opgesplitst in 107 beoordelingen. De audit geeft 131 koppelingen en 22 geïntegreerde corpusclaims uit 36. Geen fouten of waarschuwingen. Alleen AI-review.
- De werkindex behield 265 van 274 items en 256 volledige unieke hashes. De zeven grote items vergen zes oorspronkelijke bestanden. Controleer in de volgende sessie hun beschikbaarheid en gebruik SOURCE_PROCESSING. Twee andere werken vereisen een complete vervanging. Het pakket bevat de wijzigingen voor een werkkopie van de oude index. Bewaar de oude index, de bronbestanden en de vorige lezer voor herstel.
- 49 Node- en 14 Python-tests geslaagd. Catalogus, offlinebouw en releasevergelijking geslaagd. De privéproef controleerde alle vragen lokaal in Chromium, koppelingen met beide ingangen, onderbreken, vier schermbreedtes, export en opslaguitval. [CI op de codecommit](https://github.com/loic1311/Athenaeum/actions/runs/49136028795) met tijdelijke databases en fictieve lezer. Geen migratie, dienstactivering of productiepublicatie. De privélezer synchroniseert niet met Supabase.
- Sol kan de wachtrij vervolgen of, zonder bronbestanden, een versiegebonden lokale import van voortgang voorbereiden met twee testprofielen. Astra controleert de genummerde tekstplaatsen en de aanvullende literatuur uit het dossier. Brede uitrol en de tweede inhoudelijke proef wachten op afbakening en kalibratie.

## Fase 04B · Archief

Werk op `dev/athenaeum-2.0` vanaf de commit met deze overdracht. Bepaal die met `git log -1 --format=%H -- docs/v2/SESSION_HANDOFF.md`. Basis 39fd26e759b163edd77f2397e062b68ef86273a2. Eerste tussentijdse checkpoint a5f1a80b1a8ee972a6caa6ea12d6310d4000ded3.

- Lees het besloten fase 04B-dossier naast het lespakket van fase 04 en de SQLite-index van fase 03. Gebruik de daarin beschreven herstelstappen. Technische diagnose, passages en provider-hashes blijven privaat.
- De werkelijke pilot leverde 10 componenten, 44 alinea’s, 36 vragen, 40 bronvermeldingen en 114 bronkoppelingen op. De structurele audit vond nul fouten en 66 waarschuwingen. Deze betreffen afzonderlijke metadatavelden van 22 externe bronrecords. De inhoud staat in bestaande bronbeschrijvingen maar is daar nog niet afzonderlijk gecodeerd. De les en dekkingsmatrix bleven inhoudelijk gelijk.
- De zeven resterende Drive-items vertegenwoordigen zes verschillende SHA-256-hashes. Ze overschrijden de connectorgrens. Importeer offline zoals beschreven in SOURCE_PROCESSING.md. De twee beschadigde originelen zijn op hash herkend. Beide herstelproeven leverden bruikbare fragmenten maar geen aantoonbaar betrouwbare volledige edities. Bewaar kandidaten apart en gebruik voor betrouwbare boekpaginering een gecontroleerd vervangend exemplaar.
- `bash scripts/v2/check.sh` slaagde met 47 Node-tests en 13 Python-tests. Ook de releasevergelijking, HTTP-proeven op afscherming en herbouw van dezelfde les en matrix met de bestaande index slaagden. Zie [CI bij het tussentijdse checkpoint](https://github.com/loic1311/Athenaeum/actions/runs/49109183870). De index van fase 03 is de terugweg. Lesdata en voortgang hebben geen overgang nodig.
- **Astra · fase 05.** Gebruik het JSON-overzicht om per alinea en claim de argumentatie te controleren. Begin bij stemeenheid en locatie van de stemming, de chronologie van Bibulus, begunstigden en uitvoering. Beoordeel daarna alternatieve essayantwoorden en de spreiding van redeneringen. Maak de externe bronmetadata afzonderlijk expliciet vóór toepassing van schema 2. De status blijft geïntegreerd totdat een onafhankelijke vaklezer de relevante revisies heeft beoordeeld.
- **Astra · fase 06.** DESIGN_SYSTEM.md bevat de eerste technische route voor wijk, camera en toegankelijke 2D-weergave. De renderer is nog niet gebouwd.

## Fase 04 · Afgerond

Werk op `dev/athenaeum-2.0` vanaf de commit met deze overdracht. Bepaal die met `git log -1 --format=%H -- docs/v2/SESSION_HANDOFF.md`. Basis 4510e9e24ea323949649cb64a2ee1db48aacb905. De code staat in f82bc810648563e0369e6587b92d49f3cb60ce97. De daaropvolgende hoofdstukken over fase 01–03 hieronder zijn historisch.

1. Controleer `git status -sb`, lees AGENTS.md en de v2-standaarden. Neem het besloten gegevenspakket van fase 04 naast het onaangeroerde archief van fase 03. Volg SOURCE_PROCESSING.md. Geen herextractie. Houd zelfs de uitgepakte les en de voortgang buiten de repository.
2. De proef over de agrarische wetgeving van 59 is gekoppeld aan de bestaande consulaatsles. Eén geïntegreerd thema, tien didactische onderdelen. De bronkaart onderscheidt hoofdstukclaims, aanvullende publicaties en antieke passages. Gebruik de volledige audit met de les als derde argument. De les heeft de status geïntegreerd en wacht op menselijke beoordeling.
3. **Astra en een onafhankelijke vaklezer** controleren eerst de precieze vergadering, de chronologie van Bibulus, de populaties achter de aantallen en het onderscheid tussen toewijzing en bewoning. Leg ook tegenlezingen vast. Beoordeel twee tegengestelde essayantwoorden per criterium en vergelijk scores. Herzie versies en audit na elke correctie. Ga daarna verder met het debat over de Campaanse grond in 56 en de samenkomst bij Luca. De latere uitkomst mag de verklaring van 59 niet bepalen.
4. **Sol** kan intussen de overdracht van lokale leergegevens testen met fictieve profielen, dubbele import en ongelijke vraagversies. Ontwerp eerst een expliciete herstelactie. Bewaar de export van de huidige lezer. Vermeng de lokale sessies niet met bestaande accounts.

### Controle en terugweg

`bash scripts/v2/check.sh` slaagde met 44 Node- en 10 Python-tests. De releasevergelijking, 16 lokale browserproeven in Chromium en [de drie CI-jobs](https://github.com/loic1311/Athenaeum/actions/runs/49098669130) met browsercontrole, PostgreSQL en een tijdelijke Supabase-stack slaagden. Besloten proef op vier schermbreedtes, alle 36 opgaven offline, hervatten, export en een volledige formatieve toets in Chromium. De CI gebruikt uitsluitend fictieve lesgegevens. Geen nieuwe migraties, productiewijzigingen of aanpassing van de offlinecatalogus.

Verwijder de parameter `paideia=local` of sluit de lokale lezer voor de gewone route. Oude lessen, antwoorden en profielen blijven beschikbaar. De SQLite-index blijft ongewijzigd. Het herstelpad gebruikt een nieuwe kopie van het oude archief. Bewaar de oorspronkelijke dossiers en exporteer lokale leergegevens vóór het wisselen van lesversie of adres.

## Archief · Fase 01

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
