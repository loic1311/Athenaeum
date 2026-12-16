# Fundamentals · Q01–Q10

Zie [bronregister](bronnen-en-data.md) voor de verwijzingen en [oefendata](data/). Lever telkens de afgeleide gegevens, de gebruikte instellingen en een onafhankelijke controle.

## Q01 · Eerste project · I, Software; Configuration and Setup; §1.1

Een vector bewaart discrete objecten en attributen. Een raster bewaart celwaarden. Een QGZ bewaart instellingen en verwijzingen, een GeoPackage kan meerdere tabellen en lagen bevatten.
1. Installeer QGIS LTR en noteer versie en OS. Toon `Layers`, `Browser` en `Processing Toolbox`. Laad `ne_10m_land.shp` uit het cursusbestand via `Data Source Manager → Vector`. Bewaar de shapefile-bijbestanden. Inspecteer via `Zoom to Layer`, `Identify Features` en `Layer Properties → Information`.
2. Log geometrie, extent, aantal, CRS en bronnen. Wijzig laagnaam en kleur. Sla als QGZ op met relatieve paden. Heropen het project en herhaal dit met de volledige werkmap verplaatst.
3. **Transfer.** Waarom blijkt de kaart leeg wanneer een collega alleen het QGZ ontvangt? Hoe registreer je een slecht gelokaliseerde site? **Correctie.** Herstel het bronpad. Bewaar datering, bron en onzekerheid als velden en gebruik alleen onderbouwde geometrie. Scoor laden/inspectie (2), heropening (3), metadata (3), uitleg (2). Richtdrempel 7/10; openen verplicht.

## Q02 · Geometrie, raster, GeoPackage · I §1.1

Een punt kan een zone samenvatten. De rasterresolutie bepaalt de bemonstering.
1. Importeer sites als XY en zones en routes als WKT bij `Delimited Text` op EPSG:32633. Laad `terrain.asc` als raster en wijs hetzelfde CRS toe. Gebruik `Identify Features`.
2. Gebruik `Save Features As…` voor drie GPKG-tabellen, open ze opnieuw en controleer aantallen, type en eenheden.
3. **Transfer en correctie.** E behoudt attributen en lege geometrie. NoData in het raster heeft geen betekenis als waargenomen afwezigheid.

## Q03 · CRS · I §5.2

Het bron-CRS interpreteert de coördinaten. Het project-CRS bepaalt de weergave.
1. Wissel de projectkaart tussen EPSG:4326 en 32633. Voer `Reproject layer` uit van 32633 naar 4326 en terug.
2. **Transfer en correctie.** Waarom is bufferafstand 100 bij een invoer in graden problematisch? Gebruik metrische analyse-eenheden. Controleer vlakke A–C-afstand: 400 m. Lever oorspronkelijke en getransformeerde waarden.

## Q04 · Symbology · I §1.2

Klassengrenzen en kleur veranderen het waarneembare patroon.
1. Gebruik `Categorized` voor zekerheid en `Graduated` voor tellingen. Maak een afzonderlijke regel voor ontbrekende waarden. Vergelijk op een grotere cursuslaag `Equal Count (Quantile)` en `Equal Interval`.
2. **Transfer en correctie.** Laat een lezer onzekerheid in grijswaarden herkennen. Voeg herkenbare vorm- of patroonverschillen toe. Lever beide stijlen met verklaring.

## Q05 · Labels en Print Layout · I §§1.3–1.4

Leesbaarheid hangt af van schaal, symboliek en plaatsing.
1. Configureer `Single Labels`, buffer en `Placement`. Gebruik `Project → New Print Layout` en voeg kaart, schaalbalk, legenda, bron, datum en CRS toe. Exporteer PDF.
2. **Transfer en correctie.** Maak een tweede uitsnede. Houd symboliek consistent en controleer overlap, bronleesbaarheid en juiste schaaleenheid op beide schalen.

## Q06 · Joins · I, Concept: Joins; §2.1

Cardinaliteit bepaalt welke gegevens behouden blijven.
1. Laad `attestations.csv` als tabel. Tel dubbelen en ongekoppelde rijen. Gebruik `Join attributes by field value` als één-op-veel. Vergelijk met een één-op-één-join na gedocumenteerde aggregatie.
2. **Transfer en correctie.** Een directe één-op-één-join kan bij C een bron verbergen. X heeft geen site, E geen attestatie. Lever sleutelaudit, rijtellingen en afhandeling.

## Q07 · Choropleten · I, Concept: Data Normalization; §2.2 en Assignment

De noemer bepaalt de betekenis van dichtheden.
1. Bereken in `Field Calculator` de numerieke expressie `CASE WHEN "survey_ha" > 0 THEN 1.0 * "finds" / "survey_ha" END`. Maak kaarten van aantallen en dichtheden.
2. **Transfer en correctie.** Vergelijk een ruimere noemer. In de gevraagde analyse heeft East meer vondsten (12 tegenover 8), West een grotere waargenomen dichtheid (4 tegenover 2 per onderzochte ha). North blijft NULL.

## Q08 · Georeferentie · I §§3.1–3.3

Een kleine fitfout kan samengaan met grote fouten op onafhankelijke punten.
1. Open `Georeferencer` met de cursusscan of `scan.pgm`. Gebruik een geverifieerde referentielaag of de vier fitpunten in `control.csv`. Kies voor de fictieve kaart EPSG:32633. Vergelijk lineaire en affiene transformatie waar passend.
2. Bewaar GCP-bestand, uitvoerraster, resampling en residuen. Controleer pas daarna de afwijking op C1.
3. **Transfer en correctie.** Verplaats een fitpunt in een kopie. Verklaar het effect op residuen en voorspelling. Met de oorspronkelijke affiene transformatie is de ingevoegde controleafwijking circa 22 m.

## Q09 · Digitaliseren en formulieren · I §§4.1–4.2

Geometrische validiteit, topologie en historische bewijsstatus zijn afzonderlijke controles.
1. Maak GPKG-polygonen met verplichte ID, bron en zekerheid. Configureer `Attributes Form` met `Value Map`; activeer `Snapping`. Digitaliseer twee aangrenzende vlakken.
2. **Transfer en correctie.** Maak een foutkopie en gebruik `Check validity`. Controleer apart gaten, overlap en oppervlakte. Modelleer een tweede plausibele grens en verantwoord de herkomst.

## Q10 · OSM, buffers en zonale statistiek · I §§5.1–5.3

Rasterresolutie, randen, overlap en NoData beïnvloeden schattingen.
1. Volg I §5.1 voor een kleine extractie van publieke data, bijvoorbeeld stations in Bengaluru. Noteer bron, datum en extent; gebruik voor een offline proef fictieve sites en terrein.
2. Reprojecteer naar lokaal metrisch CRS. Maak met `Buffer` zones van 100 m en 200 m. Vergelijk met en zonder `Dissolve result`. Gebruik `Zonal statistics` voor count, mean en waar relevant sum.
3. **Transfer en correctie.** Bereken op een populatieraster het aandeel binnen samengevoegde buffers binnen hetzelfde studiegebied. Verifieer of de celwaarde een totaal of een dichtheid is. Rapporteer overlap, grenzen, NoData en resolutie.
