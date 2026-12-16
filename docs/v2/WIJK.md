# Wijk, bediening en onderhoud · 15 december 2026

## Start en rechten

Gebruik de ontwikkelbranch. Serveer de publieke versie vanuit de repository op loopback, bijvoorbeeld met `python3 -m http.server 8080 --bind 127.0.0.1`. Open `http://127.0.0.1:8080/#wijk`. Houd alle private mappen buiten die boom.

Voor de besloten route is de bestaande, herstelde werkmap van fase 05B nodig. Plaats de aparte privéconfiguratie in die map. Start in de repository `python3 scripts/v2/register.py "/pad/naar/werkmap" serve --port 8765`. Open `http://127.0.0.1:8765/app/#wijk`. Zonder oorspronkelijke datering of configuratie krijgt een privéles geen fictief tijdstip. Gebruik voor tests een schoon browserprofiel en `/app/?profiel=fictief-06#wijk`. De profielparameter maakt geen account aan. Voor de vertrouwensgrens zie [gegevensstromen](DATABASE_ARCHITECTURE.md).

## Onderhoudscontract

- `academy/app.js` blijft eigenaar van navigatie, het account en bestaande studiesessies. De kale URL en `#wijk` laden de wijk dynamisch. `#vandaag` en bestaande adressen blijven intact. `navigate` in `court.mjs` behoudt de buitenlaag en kop, beheert overgangen en roept `mount` aan voor de inhoud. Gebruik altijd de teruggegeven opruimfunctie bij het verlaten van de wijk. De routecontrole verwerpt een verlate oude import. De scène gebruikt dezelfde semantische links als de plattegrond. Het vergrootglas en de toets / openen het zoeken.
- `v2/catalog.mjs` is de bron van de zeven namen en paden. `model.mjs` bevat projectie, klok, activiteitsvenster en annuleerbare overgangen. `zone.mjs` verwerkt aanwijzer, wiel, zoom, focus, contextverlies, terugkeer, schermformaat en Escape. Bij de softwarematige renderer vereenvoudigt de automatische voorkeur de beweging via compositie van de eerder berekende WebGL-weergave. De fijne stand gebruikt de volledige cameraberekening.
- `stone.mjs` levert gevels, bogen, koepels en kolommen. `scene.mjs` plaatst gebouwen, park, fontein, paden en lantaarns. `render.mjs` bundelt shaders, schaduwen en buffers. Eigen geometrie zonder modelbestanden, textuurdownloads of externe engine. `seasons.mjs` is optioneel. Het toestel bepaalt tijd en meteorologisch seizoen op het noordelijk halfrond. Er is geen astronomisch model. De bediening laat ook handmatige belichting toe.
- `art.mjs` en `court.css` leveren eigen lijntekeningen, symbolen, materiaal- en letterkeuzes. `rooms.mjs` bevat de ingangen. Houd instap, lesweergave en toetsafname gescheiden. Nieuwe subfuncties krijgen een plek in de bestaande module. Verwijder tijdelijke routes pas na behoudsproeven.
- De bestaande kustlijnen in `academy/content/atlas-land.json` komen van [Natural Earth 1:110m](https://www.naturalearthdata.com/downloads/110m-physical-vectors/), [publiek domein](https://www.naturalearthdata.com/about/terms-of-use/). `globe.mjs` projecteert de bestaande lengte-breedtekaart op het zichtbare halfrond. Kies Vlakke kaart voor de originele projectie. De regio’s selecteren mogelijke leerpaden. Ze suggereren geen reconstructie van staatsgrenzen. De lijstroute blijft bruikbaar als de kustlijnen ontbreken.
- Na het aanpassen van lesmetadata bouw je eerst `node scripts/build-catalog.mjs` en dan `node scripts/build-offline.mjs`. `periods.json` bevat alleen bestaande ID’s met een plaatsbare datum. Bij gelijke jaren blijft de oorspronkelijke ID behouden. Bestaande en besloten edities krijgen verschillende adressen. Kaartkleuren in volgorde van het register zijn `#996340`, `#deb328`, `#326ba4`, `#a93730`, `#397752`, `#d97028` en `#8652a1`. Deze tinten concretiseren de bestaande kleurnamen.
- De as gebruikt tijdvakken, schaal, gecombineerde markeringen en 18 zichtbare regels per lijstpagina. Toon een bereik alleen bij herkenbare cijfers binnen dezelfde jaartelling en bewaar de originele kwalificatie. Overlappende processen vormen een selectie van de actuele context. Gebruik de volledige lijst voor alle titels. Thema’s en Historiai zijn voorlopige titelzoekregels. Bevestig classificaties vóór systematische curriculumproductie.
- De stand van de camera en filters blijft in de tab. Het studieverleden staat daar los van. De lichtstanden onderscheiden geen registratie, laatste activiteit minstens dertig dagen geleden, recente activiteit op één dag en activiteit op meerdere dagen. Technische beschikbaarheid en het openen van een gebouw bewijzen geen kennisbeheersing.

## Gebouw en overgang

| Ingang | Exterieur en binnenruimte |
|---|---|
| Paideia | Zes zuilen, symmetrische vleugels, fronton en koperen koepel. Uitzoomen naar de wereldbol, daarna de tijdsbalk van één pad |
| Lingua | Lichte loggia met ritme van bogen. Lettertekens en twee taaltrajecten |
| Bibliotheca | Verhoogde hoekpaviljoenen, hoge leeszaalramen, luifel en daklichten. Houttinten en rekken bij de zoekfunctie |
| Encyclopaedia | Rond observatorium met koepel en colonnade. Blauw met een meetkundige figuur |
| Traditio | Getrapt dak en galerij. Vertakte tekening, cultuurkeuze en verwijzingen naar getuigenissen |
| Examens | Rustige symmetrische hal met fronton. Zegel, planning en directe afname |
| Overige | Baksteen, atelierkap, dakkapellen en zijvleugel. Schrijfmateriaal en onderzoeksingangen |

## Visuele en technische acceptatie

Voer `bash scripts/v2/check.sh` en de controles in `.github/workflows/verify.yml` uit. Controleer daarnaast de gesloten route met echte, ongewijzigde pakketten op een fictief profiel. Loop van wijk naar wereldbol, Italië, Rome, beide lessen, oefening, antwoordmodel, bronvenster en terug. Open ook elke toets rechtstreeks. Herlaad tijdens antwoord en toets. Controleer dat een ander profiel niets overneemt. Test dossier en terugkeer. Controleer dat de serviceworker geen private URL opslaat.

Maak nieuwe beelden op 320, 390, 820, 1440 en 1920 CSS-pixels, ook liggend. Controleer tabletrotatie tijdens navigatie, twee snelle keuzes, Escape, Tab, terug, gereduceerde beweging, focus en contrast. Verlies de WebGL-context in een geïsoleerd profiel. Verwijder of beschadig alleen de optionele scène in die proefcache. Herstel online met de offlineknop, herlaad en test de wijk opnieuw.

De visuele review herstelde een onleesbare kaartkop, botsende asmarkeringen, horizontale overloop tijdens aankomst en verlies van de gekozen tweede les na herladen. Open controles zijn een fysieke telefoon en tablet, echte browserzoom op 200%, schermlezeruitspraak, representatieve framerate, gebruikersbeoordeling en menselijke artistieke goedkeuring. De geometrie is bewust gestileerd. De overige binnenruimtes zijn typografische interfaces met eigen illustraties. De gevels zijn vanuit de wijk gemodelleerd.

## Wijzigingen na hervatting

- Zowel de getekende gevel als de bestaande link bedient de 2D-ingang. De projectie leest tijdens een 3D-frame eerst alle breedtes en schrijft daarna de posities. Het gebruikersvoorkeurenvenster bewaart alleen actieve invoervelden.
- Tijdsbalk en intervallen schuiven samen. Controleer de x-coördinaten op 390 px bij factor 2, 3 en 4 en aan beide uiteinden. Herstel de controle bij ieder nieuw filter. In de leeszaal zijn de filters combineerbaar en zet een nieuwe selectie de paginering terug naar het begin.
- Binnenruimtes gebruiken een eigen achtergrond, lijntekening en kleur. Historiai heeft een doorklikbare kop met vijf categorieën. Zelfstandige dossiers wachten op redactie. De mobiele weergave laat versiering weg waar tekst en bediening de ruimte nodig hebben.
- Controleer de programmaversie in `sw-assets.js` en test op een schoon profiel. Een defect in een optioneel bestand moet de kaart, leesomgeving en navigatie intact laten.

## Privéproef

De persoonlijke HTML-uitvoer bundelt de bestaande wijkmodules, leesbestanden en een beperkte beschrijving van de boeken. Voor klassieke routes en het uitgebreide register gebruikt het persoonlijke startprogramma het gecontroleerde Git-archief van installatieversie 209 plus afgeleide gegevens buiten de webroot. De niet meegeleverde tekstindex is vereist voor zoeken in volledige boeken. Gebruik hiervoor de herstelde werkmap, nooit een leeg voorbeeldregister als vervanging. Schermafbeeldingen en werkbestanden horen uitsluitend bij de privéoverdracht.

## Wereldbol en terugkeer · 209

Kies 3D · fijn om de hele camerabaan te zien. Op het plein breekt Escape een lopende vlucht af. Tijdens de wissel na de adreswijziging slaat Escape de resterende animatie over. Op de wereldbol wist Escape de regio. Sleep, gebruik de pijlen of zet de focus op de bol en druk op ←, → of Home. Overzicht herstelt de beginstand. Met Wis verdwijnen ook de tijdfilters. Het keuzemenu biedt toegang tot gebieden aan de achterzijde.

Kies Italië. Zonder tijdfilter verschijnen vier paden. Met Oudheid blijft Rome over. Via de bol in de kop van de tijdsbalk keer je terug naar dezelfde regio en periode. De miniatuur verschijnt bij binnenkomst vanuit de bol. Een directe link en de vlakke route gebruiken de tekstlink. Test ook terugkeer via de browser en het openen van de les vanuit Examens. De selectie blijft beschikbaar gedurende de navigatie in deze appinstantie. Een herstart mag geen persoonlijke routehistoriek uit deze selectie afleiden.

Als de browser geen View Transitions ondersteunt, gebruikt het nieuwe deel een eenvoudige aankomstbeweging. Voorkeur voor minder beweging en de expliciete plattegrond slaan de ruimtelijke routeanimatie over. De wereldbol blijft zonder WebGL bruikbaar. De vlakke kaart, de keuzemenu’s en de lijst bieden onafhankelijke bediening.

## 06C · Zoekgebieden en gereconstrueerd Rome

Kies in Paideia linksboven de kaartlaag. De zeven gekleurde vlakken in de standaardweergave zijn zoekgebieden. Periode en regio filteren de leerpaden. De drie rode lagen zijn afzonderlijke momentopnamen van Romeins gebied, geen lokalisatie van een les, precieze grensmetingen of kaarten van informele invloed. Ze openen Rome in de Late Republiek of het Principaat. Dezelfde selectie werkt op de vlakke kaart en via de tekstlink. Terug herstelt de laag, de projectie en de positie. De moderne kustondergrond en de gegeneraliseerde historische kust kunnen plaatselijk afwijken.

### Herkomst van de cartografie

[Ancient World Mapping Center, UNC Chapel Hill](https://github.com/AWMC/geodata/tree/7ecf8bccea2efe1e1e9df2daf6001942de73fb87/Cultural-Data/political_shading), *Cultural-Data/political_shading*, ongepagineerde GeoJSON. De [verantwoording](https://github.com/AWMC/geodata/blob/7ecf8bccea2efe1e1e9df2daf6001942de73fb87/README.md) vermeldt Ryan Horne en Gabe Moss als voornaamste medewerkers, de Barrington Atlas en bewerkingen van © [OpenStreetMap-bijdragers](https://www.openstreetmap.org/copyright). De afgeleide gegevens in [rome.mjs](../../v2/wijk/rome.mjs) zijn beschikbaar onder de [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

| Moment | Map en gelijknamig GeoJSON-bestand | Git-blob van de invoer |
| --- | --- | --- |
| 60 v.Chr. | roman_empire_bce_60 | a06ecdb5585bba1f90ee934fb82754b8f12093ff |
| 117 n.Chr. | roman_empire_ce_117_extent | d222cd315efbafacae8a5ed3aa17fa854acb6579 |
| 200 n.Chr. | roman_empire_ce_200_extent | 11716b6fedd637e1cae77fd952b40af208ee6f93 |

Reproductie per bestand in Shapely. Lees met from_geojson, herstel met make_valid, neem union_all over get_parts en vereenvoudig topologiebehoudend met tolerantie 0,17 graad. Laat polygonen en ringen van hoogstens 0,12 vierkante graad weg. Sla de overige buiten- en binnenringen zonder het herhaalde eindpunt op, in afgeronde tienden van graden lengte en breedte. Teken met even-odd-vulling. De drempel is een grafische keuze en geen historische onzekerheidsmarge. Geen interpolatie tussen jaren. Voor onderzoek op regionale schaal blijven een nadere bronnenvergelijking en controle van de datering nodig.

## 06C · Beeld op de tijdsbalk

Bij Rome licht per tijdvak een plaat uit [J.C. Stobart, *The Grandeur That Was Rome* (1912)](https://www.gutenberg.org/files/56747/56747-h/56747-h.htm) op. Het detailvenster vermeldt de fotograaf, plaat en gedrukte paginaverwijzing uit de platenlijst. Bekijk de gehele opname in dat venster. De uitsnede in de kop dient voor oriëntatie. Een latere foto of traditionele identificatie bewijst geen gebeurtenis of onbetwiste identiteit. Bij de als Caesar gepubliceerde kop betwijfelde Stobart zelf de authenticiteit. De foto van de bogen toont rechts Constantijn.

| Onderwerp | Plaat bij gedrukte pagina | Foto | Bestandsnummer |
| --- | --- | --- | --- |
| Via Appia | VIII, p. 40 | Anderson | 012 |
| Pompeius | XIV, p. 104 | Tryde | 020 |
| Caesar? | XIX, p. 136 | Graphic Gesellschaft | 027 |
| Augustus van Prima Porta | XXIV, p. 148 | Anderson | 032 |
| Bogen van Titus en Constantijn | LXXI, p. 258 | R. C. Smith | 082 |

Oude druk, gedigitaliseerd als Project Gutenberg nr. 56747. Bronbestanden uit [GITenberg](https://github.com/GITenberg/The-Grandeur-That-Was-Rome_56747/tree/master/56747-h/images) met de naam imageNNN_sml.jpg, ongewijzigd overgenomen als plate-NNN.jpg. Alleen het geopende beeld wordt bij gewoon gebruik opgevraagd. De volledige offlinebundel bevat de vijf foto's. Bij een ontbrekende afbeelding blijven beschrijving en les bereikbaar.

## Routes in 220

Gebruik `#wijk/vandaag` en `#wijk/ephemeris` voor de dagroute. De kop blijft zichtbaar. De app ruimt de 3D-scène op. `#vandaag` behoudt de klassieke studieschermen. De gekozen tijdvakken van Rome verwijzen naar beschikbare momentopnamen. De datering, bronversie, licentie, resolutie en onzekerheid staan in `mapMoments`. Interpoleer nooit tussen de drie polygonen. Een kaart uit 60 v.Chr. mag niet als reconstructie van 59 worden gelabeld.

## 07B · Van het plein naar de zaal en terug

De lichte 3D-stand en de automatische stand op een softwarematige renderer vergroten een reeds getekend beeld. De fijne stand berekent de camerabaan. Beide gebruiken voor de zes zalen hetzelfde deurpunt als de terugweg. Meubilair en achterwand bewegen op verschillende snelheden tijdens het passeren van de boog. Bij terugkeer krimpt de zaal naar de projectie van haar deur in de actuele camerastand. De inrichting blijft een getekende illustratie. Bij een omslag tussen de smalle en brede plattegrond tijdens de vlucht opent de gekozen bestemming direct.

Paideia behoudt de overgang via de bol. De gedateerde kaartadressen doen mee aan de wissel tussen bol en tijdsbalk. De miniatuur hoort bij het gekozen leerpad. Bij terugkeer krijgt de geopende link focus als die nog in de gefilterde lijst staat en de gebruiker intussen geen andere focus koos. Een nieuwe ingang vanaf het plein begint bij het overzicht. Kaartgegevens en historische afbakening zijn ongewijzigd.

### Herhaalbare controles

Voer `node scripts/v2/verify-wijk.mjs` uit voor onder meer de projectie, zaalillustraties en drie gedateerde kaartadressen. Serveer de publieke app op loopback met een schoon profiel. De volgende proeven liepen in Chromium 158.0.8127.0 met Playwright, zonder serviceworker. De afmetingen zijn CSS-pixels.

- Op 390 × 844 met minder beweging en op 320 × 680 en 1440 × 900 met 3D · licht, open Bibliotheca, ga terug en kies Paideia. Kies Oudheid, Italië en Rome. Ga terug. Controleer focus op Rome, regio Italië en horizontale overloop van het hoofdvenster. Bij minder beweging verschijnt de plattegrond.
- Op 820 × 1180, breek Encyclopaedia met Escape af en controleer de focus. Open Overige en draai tijdens de vlucht naar 1180 × 820. Open na terugkeer de zes zalen afzonderlijk en controleer de focus op iedere bijbehorende ingang. Schakel minder beweging in tijdens vertrek naar Paideia. De plattegrond verschijnt.
- Op 390 × 844 zonder View Transitions, kies tijdens vertrek naar Encyclopaedia meteen Lingua. Controleer dat Lingua opent. Stuur na terugkeer een synthetische gebeurtenis `webglcontextlost` naar het canvas. Controleer zeven links, open Paideia en kies 117 n.Chr. en Vlakke kaart. Open Rome en ga terug. Controleer vlakke projectie en jaar.

Deze browserproeven slaagden. Ze meten geen winst in frames per seconde en simuleren geen defecte GPU. Een fysieke rotatie, schermlezeruitspraak en artistieke beoordeling blijven open.
