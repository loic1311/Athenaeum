# Besluiten van 13 december 2026

| Besluit | Reden en consequentie | Herzien wanneer |
|---|---|---|
| 01 · Uitbreiding naast 1.6.1 | De bestaande PWA werkt zonder bundler. Nieuwe ES-modules en lokale scripts blijven buiten de opstartketen en offlinecache. | Een afgeschermde proef slaagt voor offlinegebruik, upgrade en terugkeer. |
| 02 · Twee gescheiden Git-geschiedenissen | GitHub en Pages zijn openbaar. Een besloten, zelfstandige Git-bundel bewaart het oorspronkelijke protocol en de Drive-inventaris. Open die alleen buiten de webroot. | De eigenaar een privéremote kiest. |
| 03 · Document per SHA-256 | Verschillende namen kunnen dezelfde bytes bevatten. Een nieuwe versie krijgt een nieuwe hash. Bestaande aantekeningen blijven aan de oude versie gekoppeld. | Een editie meerdere fysieke bestanden omvat. Voeg dan een editielaag toe. |
| 04 · Lokale verwerking | Poppler en SQLite FTS5 vereisen geen AI-sleutels. De bron blijft in Drive. | OCR, offline synchronisatie of een semantische index op een gemeten behoefte stuit. |
| 05 · Geen automatische inhoudelijke goedkeuring | Een geslaagde extractie bewijst alleen dat de technische stappen zijn uitgevoerd. Controle geldt per koppeling. | Bij overgang naar formele review met versiegebonden ondertekening. |
| 06 · Bestaande leesreeks als proef | Negen lessen verbinden de politieke afspraak met haar nasleep. Referenties uit 1.x moeten opnieuw worden gecontroleerd. | Bij redactionele splitsing met expliciete ID-mapping. |
| 07 · Tijd | Recent betekent minder dan 30 × 24 uur. Activiteit volgt de lokale kalenderdag. | Een vaste accounttijdzone of een andere grens wordt gekozen. |

Geen release, live migratie, schemawijziging, nieuwe dienst of betaalde verwerking in deze fase.

## Fase 05

Schema 2 behoudt bestaande sleutels en voegt toetsdoelen, bewerkingscodes en preciezere paginering toe. Een expliciete identificatie van de menselijke beoordeling is noodzakelijk voor strikte validatie. Een bestaande onvolledig gedocumenteerde beoordeling blijft bewaard voor hercontrole. Transportdelen worden uitsluitend als geheel teruggezet na hashvergelijking. Paginadelen dienen voor inspectie. Afzonderlijke privéversies blijven gescheiden om een lopende toets niet stilzwijgend te veranderen.

## Fase 05B · 13 december 2026

Behoud de oude doel-ID’s en voeg een eigen laag voor gedeelde kenniscomponenten toe. Sleutel broncodes samen met de les-ID. Scheid een vraagrecord van de inhoudelijke variant. Versieer de beoordeling met de bewijsbasis. Gebruik een vervangbare lokale SQLite-index naast de besloten lesbestanden en een expliciete lokale voortgangsoverdracht. Stel online synchronisatie, adaptieve planning en afgeschermde toetsafname uit tot de daarvoor bestemde fasen. Zie [kennisarchitectuur](KNOWLEDGE_ARCHITECTURE.md) en [overdracht](SESSION_HANDOFF.md).

## Fase 06 · 14 december 2026

- De opstartkeuze in besluit 01 geldt voor de funderingsfase. Nu opent de ontwikkelbranch de wijk. Oude hashadressen blijven intact. De nieuwe cacheversie komt uitsluitend in de ontwikkelomgeving voor.
- Eén WebGL 2-context met eigen geometrie en shaders past bij de bestaande ES-modules, zonder externe engine, betaalde modellen, CDN of extra bouwketen. Heroverweeg een engine bij complex riggingwerk of grote externe modelcollecties. Houd de camera- en routecontracten onafhankelijk van de renderer.
- HTML-links zijn de primaire bediening. De scène projecteert de locaties. Een SVG-plattegrond gebruikt dezelfde links. Softwarematige rendering krijgt in automatische modus minder geometrie en een lichtere overgang. Een expliciete kwaliteitskeuze blijft mogelijk.
- De kaart toont hedendaagse kustlijnen en zoekpunten. Gebiedslagen, titelthema’s en periodebakens zijn navigatiehulpen. Ze voegen geen historische bewering, exact nieuw jaartal of academisch validatieoordeel toe.
- Werkelijke activiteiten bepalen het raamlicht. De afwezigheid van data blijft zichtbaar. Een score voor beheersing wacht op versiegebonden toetsgegevens.
- De browser ontvangt privémetadata uitsluitend op de vertrouwde lokale oorsprong. Geen privécache in de PWA. De los te openen ontwikkelpreview blijft een persoonlijk bestand.

### 14 december 2026 · Eindcontrole

- Behoud de twee lespakketten ongewijzigd. De leesomgeving past alleen navigatie en presentatie aan. De zelfstandige privé-uitvoer en de server verschillen in oorsprong en opslag.
- Gebruik voor tijdsintervallen en markeringen dezelfde schaal. Gebruik voor resterende marges bij vergroting geen tweede onafhankelijke x-as.
- Scheid claimtellingen van de controle van de tekstlaag. Nieuwe facetten lezen de bestaande index. De visuele laag doet geen uitspraak over academische volledigheid.
- Vernieuw het offline manifest samen met de ingang en de serviceworker bij een wijziging in de wijk. Versie 207 vervangt 206 op de ontwikkelbranch. Behoud de oudere app en de eigen opslag per profiel.

Bij de controle op een liggend scherm van 844 × 390 bleek de papierkleur zichtbaar tussen de cameraknoppen. De wijk gebruikt voortaan de donkere HUD-kleur achter alle knoppen, ook als het landschap daar geen pixels tekent. Vernieuw hiervoor de installatiecache naar 208.

## 14 december 2026 · Navigatie 209

- Behoud de hashrouter en geef hem één doorlopende wijkomgeving. Verbind beelden met de View Transitions API. Geef de oude WebGL-resources vrij voordat de volgende scène wordt geladen. Twee gelijktijdige 3D-contexten zouden op kleine apparaten onnodig geheugen opeisen.
- Gebruik een eigen orthografische projectie met de lokale kustlijnen. De CPU berekent het zichtbare halfrond op lagere resolutie tijdens beweging en op hogere resolutie bij stilstand. Er is geen externe kaartendienst, sleutel of licentiebetaling nodig. De navigatievlakken en hun kleuren vormen een aparte laag.
- Maak onderscheid tussen een annuleerbare vlucht vóór navigatie en het overslaan van de animatie nadat het adres gewijzigd is. Bewaar regio en periode in geheugen, gescheiden van studieactiviteit en lesversie.
- Houd de private proef en de opnames buiten de repository. De codebasis voor de afzonderlijke proef is `5182729`. De bijbehorende installatiecache is 209.

## 15 december 2026 · Fase 06C

- Behoud de hashrouter en dezelfde HUD. Gebruik een gedeelde architectuurtekening op de drempel en in de zaal. Sla overgangen over bij een expliciete plattegrond of minder beweging. Bij contextverlies heeft bereikbaarheid van de zeven bestemmingen voorrang.
- Bewaar de camera en publieke filters van de atlas in de eigen tab, met bereikcontrole bij herstel. Bewaar geen afbeelding, les, profiel, zoekterm of persoonlijk antwoord in dit atlasobject. De atlas herstelt bij terugkeer uit de tijdsbalk. Een nieuwe intrede vanuit de wijk begint bij het overzicht.
- Beperk politieke reconstructies tot beschikbare gedateerde geometrie. De Romeinse tijdlagen 60 v.Chr., 117 en 200 n.Chr. komen uit een afzonderlijke afgeleide ODbL-dataset. De primaire zoekgebieden blijven redactionele navigatie. Gebruik de platen als historische illustraties met hun eigen herkomst en onzekerheden.
- Houd de openbare code, de lokale gegevens en de besloten controlebeelden gescheiden. De routebeweging en het uiterlijk van de iframe veranderen. Datamodel, lesversies, identiteiten en beoordelingslogica blijven behouden.
- Laat de zes ontvangstruimtes aansluiten op bestaande detailroutes. Praktijktests met dagelijkse korte studie, fysieke toestellen en schermlezers blijven nodig. Geen start van fase 07 en geen productiehandeling.

## 15 december 2026 · Dagelijkse studie

Gebruik de bestaande lespogingen als enige bron voor scores. Leg leeshandelingen en het plan apart vast. Bewaar gebeurtenissen per versie en voeg alleen expliciet compatibele pogingen samen. Het selectiecriterium blijft controleerbaar. Een tekort aan objectieve varianten blijft zichtbaar. De dagroute verlaat de dure 3D-weergave. Houd de klassieke Vandaag-route beschikbaar voor de overige studiepaden. De gebruikersinterface start geen synchronisatie van de besloten collectie.
