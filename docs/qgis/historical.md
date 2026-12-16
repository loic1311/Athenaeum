# Historical & Archaeological GIS · Q25–Q32

De [fictieve gegevens](data/) maken alle interpretaties controleerbaar. Gebruik voor historische claims de [bronverwijzingen](bronnen-en-data.md), met precieze vindplaatsen en verantwoorde bewijsbeoordeling.

## Q25 · Bronkritiek en onzekerheid · H

Bronproductie, beschreven periode en geldigheid kunnen uiteenlopen. Elke bewijsrelatie hoort bij een concrete claim.
1. Maak bij sites en attestaties een derde tabel met auteur, werk, editie, pagina of canonieke locator, genre, bronfamilie en rechten. Koppel via stabiele sleutels en `Project Relations`.
2. Registreer voor één site twee dateringen, hun resolutie en hun motivering. Leg onzekerheid apart vast voor locatie, tijd en identificatie.
3. **Transfer en correctie.** C heeft twee records maar één bronfamilie. Een afschrift kan zelfstandig bewijs voor receptie bieden. De gelokaliseerde veerclaim vraagt oudere getuigen of onafhankelijke steun. Lever een bronnenregister met beoordeling per claim.

## Q26 · Gazetteers · H; Gillies e.a. (2025), Data for download

Plaats-ID, naamvariant, naamperiode en geometrie hebben eigen bewijs.
1. Zoek twee plausibele kandidaten voor één historische naam. Vergelijk naam, regio, tijd en locaties in een kleine Pleiades-proef, met versie en URI.
2. **Transfer en correctie.** Koppel aan de stabiele ID en controleer dubbelen en ongekoppelde namen. Motiveer of identificatie mogelijk is. Veel decimalen kunnen bij een globale geocodering horen. E blijft zonder locatie.

## Q27 · Historische cartografie · H; I §§1.2–1.4 en §3

Ruimtelijke eenheden hebben uiteenlopende bron- en tijdstatus.
1. Teken twee reconstructies van een grens rond C met `valid_from`, `valid_to`, `source_id` en status. Maak momentopnamen in 130 en 155 n.Chr. Typiseer attestatie, reconstructie en betwisting in de legenda.
2. **Transfer en correctie.** Een enkel oudere attestatie bewijst geen continuïteit tot 155. Controleer het geldigheidsinterval en verklaar onzekerheid. Lever een alternatieve kaart en een lijst van records zonder geometrie.

## Q28 · Survey en verspreiding · H; Banning (2002), uitgeverssamenvatting

Depositie, bewaring, zichtbaarheid, dekking en registratie kunnen de kaart tegelijk beïnvloeden.
1. Maak kaarten van telling, onderzochte hectares en vondsten per onderzochte hectare. Kies daarna twee fictieve scenario’s met verschillende detectiekansen en vergelijk rangorden.
2. **Transfer en correctie.** North heeft nul onderzochte hectares en een onbekende dichtheid. Standaardisering kan protocolverschillen niet altijd oplossen. Leg per scenario aannames en benodigde gegevens vast.

## Q29 · Terrein en zichtbaarheid · H

Een viewshed schat geometrische zichtbaarheid afhankelijk van resolutie, waarnemer- en doelhoogte, obstakels en periode.
1. Laad de DEM in 32633 en gebruik `r.viewshed` of een beschikbaar gelijkwaardig algoritme vanaf A. Houd horizontale en verticale eenheden in meter. Zet zichtafstand of extent expliciet.
2. Herhaal met hoogte 1,7 m en 5 m en met een grovere, naar 200 m geresamplede DEM. Vergelijk binaire zichtresultaten, oppervlakte en zichtbaarheid van D.
3. **Transfer en correctie.** Onderbouw een plausibiliteitsvraag over communicatie met gedateerde structuren en externe gegevens. Een viewshed is technisch bewijs voor zicht onder aannames.

## Q30 · Least-cost paths · H; Herzog (2014), pp. 223–239 en Methodological Issues, Summary

Het goedkoopste pad volgt de opgegeven weerstand. Een anisotrope functie kan afdalen en klimmen anders waarderen.
1. Maak met `Raster Calculator` twee uitgelijnde kostenrasters: een constante weerstand `1 + 0 * DEM` en een fictief scenario `1 + DEM / 10`. Voer `r.cost` uit vanaf A; bewaar kosten en richting. Gebruik `r.drain` in cost-surface-modus vanaf D wanneer beschikbaar.
2. **Transfer en correctie.** Test een barrière of gewijzigde frictie en vergelijk kosten, overlap en routevorm. Bij constante kosten volgt A–D dezelfde rij. Een onafhankelijk geattesteerde doorgang is geschikt voor vergelijking; een al ingevoerd traject zou cirkelredenering veroorzaken.

## Q31 · Historisch transport en netwerken · H; Scheidel, Meeks & Weiland (2012), pp. 3–7 en 21

Kortste afstand, snelste reis en laagste kost vragen eigen gewichten. Richting, seizoen, routeafsluiting en overstappen beïnvloeden de uitkomst. De pijlen tonen de fictieve kanten; de waarden zijn zomeruren.

```mermaid
flowchart LR
    A["A · Kaap"] -->|"Weg · 2 u"| B["B · Pas"]
    B -->|"Weg · 2 u"| D["D · Markt"]
    A -->|"Water · 1 u"| C["C · Veer"]
    C -->|"Water · 1 u"| D
    D -->|"Weg · 3 u"| B
    B -->|"Weg · 3 u"| A
```

1. Importeer `routes.csv` in 32633. Controleer start- en eind-ID, richting van WKT en aansluiting. Geef alle kanten dezelfde voorwaartse richtingscode. Gebruik een lage topologietolerantie en expliciete snaplimiet voor invoerpunten.
2. Maak snelheidsvelden met `length($geometry) / 1000 / "summer_h"`, of vervang door winteruren. Stel bij `Shortest path (point to point)` de strategie `Fastest`, het snelheidsveld in km/h en voorwaartse richting in. Test A→D, D→A en een scenario zonder R3 en R4.
3. **Transfer en correctie.** Tel de benodigde kanten onafhankelijk op. A→C→D kost 2 uur in zomer. A→B→D kost 4 uur in winter of zonder water. D→B→A kost 6 uur. Modelleer een overstap als extra kant of als afzonderlijk gedocumenteerde toeslag. Vergelijk met ORBIS en geef aan welke bronnen feitelijk gebruik kunnen onderbouwen.

## Q32 · Capstone · H; synthese Q25–Q31

Een afgebakende historische vraag vraagt controleerbare input, twee scenario’s en passend onafhankelijk bewijs.
1. Specificeer tijd, ruimte, waarnemingseenheid en bronpopulatie. Leg verwachte patronen vast vóór de analyse. Maak het bronregister en de datadictionary.
2. Vergelijk twee scenario’s. Lever model, kaart, parameters en verslag. Laat het dossier herhalen in een nieuwe werkmap.
3. **Transfer en correctie.** Toets locatie, datering, netwerk en gewicht afzonderlijk. Verdedig de historische interpretatie tegen een alternatief en benoem onderzoek dat tussen beide kan beslissen.
