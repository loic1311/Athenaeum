# Bronnen en oefendata

| Code | Auteur, editie en vindplaats | Attributie |
|---|---|---|
| I | Ujaval Gandhi, *Introduction to QGIS*, Spatial Thoughts, © 2022, doorlopend bijgewerkt. Ongerubriceerde delen en §§1–5, ongenummerde webtekst. | *Introduction to QGIS Course by Ujaval Gandhi*, [Spatial Thoughts](https://www.spatialthoughts.com/). [Cursus](https://courses.spatialthoughts.com/introduction-to-qgis.html) · [Data Credits](https://courses.spatialthoughts.com/introduction-to-qgis.html#data-credits) · [License](https://courses.spatialthoughts.com/introduction-to-qgis.html#license). |
| A | Ujaval Gandhi, *Advanced QGIS*, Spatial Thoughts, © 2021, doorlopend bijgewerkt. §§1–7, conceptsecties en Supplement, ongenummerde webtekst. | *Advanced QGIS Course by Ujaval Gandhi*, [Spatial Thoughts](https://www.spatialthoughts.com/). [Cursus](https://courses.spatialthoughts.com/advanced-qgis.html) · [Data Credits](https://courses.spatialthoughts.com/advanced-qgis.html#data-credits) · [License](https://courses.spatialthoughts.com/advanced-qgis.html#license). |
| H | Oorspronkelijke historische uitbreiding met afzonderlijke literatuur hieronder. | Athenaeum 08.1. |

Gandhi licentieert beide cursusteksten onder [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). De Athenaeum-bewerking omvat Nederlandstalige uitleg, eigen stappen, casuïstiek, opbouw, oefeningen en beoordeling. Cursuslinks bieden gratis zelfstudie, data, presentaties en video’s. Onderliggende bestanden hebben afzonderlijke rechten. Beide secties met nummer 4.3 uit Advanced krijgen hun eigen titel in de lesverwijzingen.

| Gegevens | Herkomst en rechten |
|---|---|
| Natural Earth | Natural Earth, *Terms of Use*, ongenummerd. Officiële vectoren en rasters zijn publiek domein. Vermeld release bij Q01. [Terms of Use](https://www.naturalearthdata.com/about/terms-of-use/). |
| OpenStreetMap | OpenStreetMap Foundation, *Copyright and Licence*, ongenummerd. ODbL 1.0; vermeld © OpenStreetMap contributors en de extractdatum. Controleer de voorwaarden van eventuele tegelservers afzonderlijk. [Copyright](https://www.openstreetmap.org/copyright). |
| Pleiades | Sean Gillies met Brian Turner en Tom Elliott, *Data for download*, laatste update 15 september 2025, ongenummerd. CC BY 3.0; vermeld bijdragers, release, URI’s en aanpassingen. [Downloads](https://pleiades.stoa.org/downloads). |
| Cursuspakketten | De data-credits geven herkomst. Download uitsluitend lokale oefenkopieën bij de aanbieder. Voor herdistributie is afzonderlijke verificatie nodig van onder meer cursusscan, WorldPop, NGA, USGS en gemeentelijke lagen. |
| Fictieve set | Athenaeum 08.1, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Locaties, waarnemingen, terreinvormen, schets en reistijden simuleren een casus. |

| Fictieve invoer | QGIS-import en controles |
|---|---|
| [sites.csv](data/sites.csv) | `Delimited Text`, XY op x/y, EPSG:32633. Dateringen zijn gehele jaren n.Chr.; radius in meter. E heeft attributen en lege geometrie. |
| [attestations.csv](data/attestations.csv) | Tabel zonder geometrie. C tweemaal uit beta, X zonder site, E zonder attestatie. |
| [zones.csv](data/zones.csv) | WKT op EPSG:32633. West 8/2, East 12/6, North onbekend en 0. De noemer meet onderzochte oppervlakte in hectare. |
| [routes.csv](data/routes.csv) | WKT op EPSG:32633, begin- en eind-ID conform lijnrichting, kosten in uur. |
| [terrain.asc](data/terrain.asc) | Open als raster, wijs EPSG:32633 toe. 8 × 8, 100 m-cellen en hoogten in meter. NoData-code −9999. |
| [scan.pgm](data/scan.pgm), [control.csv](data/control.csv) | Ongegeorefereerde rasterbron en controlepunten. Kolom en rij zijn nulgebaseerd vanaf linksboven. Gebruik pixelcentra; houd C1 uit de fit. |
| [gps.csv](data/gps.csv) | XY op lon/lat, EPSG:4326, UTC-tijden; duplicaat tijdstip en uitschieter. |

Registreer per bestand herkomst, versie of hash, licentie, CRS en bewerkingen. Houd afgeleide resultaten in de lokale werkmap.

- Banning, E. B. (2002), *Archaeological Survey*, uitgeverssamenvatting, ongenummerd. Q28 gebruikt het onderscheid tussen survey en detecteerbaarheid. [Springer](https://link.springer.com/book/10.1007/978-1-4615-0769-7).
- Herzog, Irmela (2014), “A Review of Case Studies in Archaeological Least-Cost Analysis”, *Archeologia e Calcolatori* 25, pp. 223–239. Aanvullend “Least-cost Paths – Some Methodological Issues”, *Internet Archaeology* 36, sectie *Summary*, ongenummerd. Modelvergelijking en onafhankelijke validatie. [Review](https://doi.org/10.19282/ac.25.2014.12) · [Methodological Issues](https://intarch.ac.uk/journal/issue36/5/index.html).
- Scheidel, Walter, Elijah Meeks en Jonathan Weiland (2012), *ORBIS: The Stanford Geospatial Network Model of the Roman World*, versie 1.0, pp. 3–7 voor reikwijdte en p. 21 voor variatie in kosten en seizoenseffecten. [Projectpublicatie](https://orbis.stanford.edu/orbis2012/ORBIS_v1paper_20120501.pdf#page=3).
- QGIS Project, *QGIS User Guide*, versie passend bij de installatie, secties *Georeferencer*, *Processing*, *Temporal Controller*, *3D Map View* en *Network analysis*. Versiegebonden webtekst. [QGIS documentatie](https://docs.qgis.org/3.44/en/docs/).
