# Advanced · Q11–Q24

A verwijst naar Gandhi (© 2021). Zie [bronregister](bronnen-en-data.md). Bewaar parameters, uitvoer en resultaatcontrole per les.

## Q11 · Processing Framework · A, Concept: Processing Framework; §1

Een verwerking omvat algoritme, provider, invoer, parameters en uitvoerbestemming.
1. Draai `Buffer` vanuit `Processing Toolbox` en opnieuw via de `Locator Bar`. Schrijf de tweede uitvoer naar GPKG. Raadpleeg `Processing History`.
2. **Transfer en correctie.** Herhaal in een leeg project. Een geselecteerde subset verandert het aantal objecten. Log de selectie en vergelijk aantallen en oppervlakten.

## Q12 · ETL · A §1.1

Veldtypes, CRS en sleutelbetekenis kunnen bij een merge botsen.
1. Maak twee vectorinputs met afwijkende velden. Gebruik `Extract by attribute`, `Refactor fields`, `Reproject layer` en `Merge vector layers`.
2. **Transfer en correctie.** Voeg een ID met voorloopnul in. Bewaar teksttype en traceer herkomst, nulls en rijtellingen per deelbestand.

## Q13 · Spatial overlay · A §1.2

Intersection knipt geometrie; een join koppelt attributen met een ruimtelijk predicaat.
1. Draai `Intersection` op routes en zones. Vergelijk `Join attributes by location` voor sites per zone met intersects en within.
2. **Transfer en correctie.** Voeg een punt op x = 500400 toe. Intersects kan dubbel koppelen, within kan beide overslaan. Motiveer een grensregel en lever de ID-audit.

## Q14 · Spatial summary statistics · A §1.2

Kies welk object moet worden geteld en welk gebied de referentie vormt.
1. Gebruik `Join attributes by location (summary)` of `Count points in polygon`. Vergelijk met onafhankelijke telling.
2. **Transfer en correctie.** Dupliceer één site. Scheid rijen en unieke ID’s. In het origineel liggen A en B in West en C en D in East. E blijft ruimtelijk ongekend.

## Q15 · Batch · A §2

Batchverwerking past één algoritme op verschillende invoeren toe.
1. Kies `Clip → Execute as Batch Process`. Gebruik twee vectorlagen, één masker, consistente CRS en unieke uitvoerpaden.
2. **Transfer en correctie.** Voeg geldige invoer zonder overlap toe. Lege uitvoer kan correct zijn. Vergelijk één batchresultaat met een afzonderlijke run.

## Q16 · Model Designer · A §3.1 en Supplement: Using Conditions in Modeler

Een model maakt afhankelijkheden en parameters expliciet.
1. Gebruik `Model Designer` of `Graphical Modeler` voor vector, masker en bufferafstand. Verbind `Clip` en `Buffer`. Sla `.model3` met benoemde uitvoer op en voeg een conditie toe of maak een expliciete variant.
2. **Transfer en correctie.** Vergelijk clip vóór buffer met buffer vóór clip. Controleer randobjecten en toon twee geteste afstanden.

## Q17 · Spatial indexing · A, Concept: Spatial Indexing; §3.2

Een index beperkt kandidaat-objecten. De exacte geometrische vergelijking blijft nodig.
1. Maak twee gelijke lagen met uitsluitend bij één een `Create spatial index`-stap. Controleer provider en werkelijk indexgebruik. Herhaal dezelfde operatie afwisselend.
2. **Transfer en correctie.** Vergelijk medianen en gelijke uitvoer, noteer cache en opbouwkost. Sommige algoritmen bouwen zelf een index; kleine datasets hoeven geen meetbare winst te tonen.

## Q18 · Reproduceerbaar model · A §3.3 en Assignment

Herhaalbare analyse vraagt herleidbare versies en vooraf gedefinieerde vergelijkingscriteria.
1. Verzamel Q16-model, ruwe data-identificatie, versies, parameters en referentie-uitvoer. Draai vanuit een lege werkmap.
2. **Transfer en correctie.** Laat de README onafhankelijk volgen. Vergelijk stabiele sleutels, geometrieën en numerieke toleranties. Bytehashverschillen kunnen metadata betreffen.

## Q19 · Expressions · A §6

Expressies gebruiken veld-, laag- of aggregatiecontext; NULL en dubbelen vragen expliciete keuzes.
1. Maak met `Field Calculator` een telling van attestaties en een `count_distinct` van bronfamilies per site. Gebruik in de aggregatiefilter waar passend `attribute(@parent,'site_id')`.
2. **Transfer en correctie.** Test NULL en een dubbel record. C heeft twee records uit één bronfamilie. Lever beide indicatoren met expressies.

## Q20 · Automatische attributen · A §§6.1–6.2 en Supplement: In-place Editing

Een aanmaakdefault en een update hebben een andere levenscyclus.
1. Stel `uuid()` in bij aanmaak zonder update van bestaande sleutels. Voeg virtuele routelengte toe. Test een bewerking in-place uitsluitend op een kopie.
2. **Transfer en correctie.** Open de geëxporteerde GPKG afzonderlijk. Controleer persistente, virtuele en projectgebonden velden, stabiele sleutels en eenheden.

## Q21 · Temporal Controller · A §§4.1–4.3, Exporting Animation / Creating a GIF

Registratiedatum, bewijsinterval en geldigheidsinterval kunnen verschillen.
1. Maak DateTime-velden met expliciete kalenderconventie. Stel `Layer Properties → Temporal` in op begin/eind en kies een stap. Exporteer PNG-frames en desgewenst lokaal een GIF.
2. **Transfer en correctie.** Wijzig de intervalstap. Controleer chronologie, gaten en drie frames. Afwijkende zichtduur kan door de renderer ontstaan.

## Q22 · GPS en snelheid · A §4.3 Animating GPS Tracks en Supplement

Snelheid hangt af van meetinterval, afstand en kwaliteit van fixes.
1. Importeer GPS in 4326 en tijd in UTC. Sorteer op seq en maak `Points to path`. Bereken segmentafstand gedeeld door tijdsverschil; markeer nulintervallen, sprongen en pauzes.
2. **Transfer en correctie.** Animeer via `Temporal Controller` met labels voor tijd en bruikbare snelheid. Fixes 3–4 delen een tijd; 5 veroorzaakt een sprong. Vergelijk ruwe en gefilterde uitvoer.

## Q23 · 3D-terrein · A §§5.1–5.2

Terreinindruk hangt af van DEM, verticale schaal en camera.
1. Open `New 3D Map View`, stel metrisch CRS en DEM in, en maak drie camera-keyframes. Exporteer een fly-through of beeldreeks.
2. **Transfer en correctie.** Vergelijk dezelfde camera bij schaalfactor 1 en 2. Documenteer resolutie, hoogteeenheid en camera. Gebruik bij grafische beperkingen drie statische weergaven en registreer de afwijking.

## Q24 · QGIS en AI · A §§7.1–7.5 en Useful Plugins

Een voorgestelde procedure vereist audit van parameters, rechten, datastromen en bijwerkingen.
1. Lees de optionele MCP-instructies; registreer toegangsbehoeften zonder installatieplicht. Maak eerst handmatig een batch, model en statistische controle. Vergelijk aanpak met een statisch beoordeeld agentvoorstel voor dezelfde fictieve data.
2. **Transfer en correctie.** Test aantallen, CRS en grenzen op uitvoer. Zoek een overbodig schrijfpad en een verkeerde aanname. Een gelijk ogende kaart kan verkeerde attributen hebben. Bewaar auditlog en handmatige herhaling.
