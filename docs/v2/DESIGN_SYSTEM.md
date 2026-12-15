# Visueel ontwerp en toegankelijkheid

De werkende ontwikkelversie gebruikt het bestaande register. Zie [wijk, bediening en onderhoud](WIJK.md) voor de uitvoering en de grenzen van de visuele controle.

- Eén academische wijk met zeven gebouwen in de volgorde van v2/catalog.mjs. Historiai ligt in Paideia. Scriptorium en Bronnenanalyse liggen in Overige. Nevenfuncties blijven met toetsenbord bereikbaar via gewone links.
- Donker glas boven een rustige achtergrond. Gebruik een dekkende onderlaag bij onvoldoende contrast. Hanteer ten minste 4,5 op 1 voor lopende tekst, zichtbare focus en aanraakdoelen van bij voorkeur 44 CSS-pixels. Zet de primaire mobiele bediening onderaan, vrij van veilige schermranden.
- Modelleer voortgang als raamlicht met tekstueel equivalent. Leid dag en seizoen af van lokale tijd. Laad decoratie pas na navigatie. Gebruik gedeelde materialen en geometrie, render stilstaande scènes alleen bij verandering en pauzeer buiten beeld.
- Paideia zoomt vanuit de wijk uit naar een draaibare wereldbol. De vlakke projectie blijft beschikbaar. Geef overlappende gebieden een keuzelijst per tijdvak. Koppel elk pad aan de afgesproken kleur én naam. Toon vervolgens alleen de eigen lessen, met datering, onzekerheid, contextbeelden en bediening voor vorige en volgende periode.
- Bij verminderde beweging, ontbrekende GPU of expliciete voorkeur opent de 2D-weergave dezelfde route met behoud van selectie en focus. Terug keert terug naar het gekozen gebouw.
- Lingua gebruikt tekst en uitspraak, Bibliotheca een leeszaal met bronregister, Encyclopaedia een museum met proeven, Traditio verwantschapslijnen en varianten, Examens een rustige schrijftafel en Overige een onderzoeksatelier. Beveiligde onderdelen verschijnen pas na serverautorisatie.
- Acceptatie vereist bruikbaarheid met toetsenbord, schermlezer, 200% zoom, portret en landschap, uitgeschakelde animatie en offline herstart. Een goedgekeurde schermafbeelding is daarvoor onvoldoende.

## Gedeelde vormgeving van fase 06

Donkergroen `#102727`, papier `#f6efdf`, leesinkt `#172e2c`, koper `#87382b` en messing `#e5c994`. De koppen staan in Georgia met terugval op lokale schreefletters. De bediening gebruikt het systeemlettertype. Glas krijgt een donkere dekkende ondergrond. De focus heeft een lichte lijn en een donkere rand. De kaart combineert namen en kleuren. De tijdsbalk onderscheidt selectie, groepen en perioden ook door positie, tekst en randen.

Het voorkeursformaat van primaire aanraakdoelen is minimaal 44 CSS-pixels. Bekijk het bovenste en het onderste deel van het scherm afzonderlijk bij liggende oriëntatie. De mobiele knoppenbalk houdt de veilige onderrand vrij. De instellingen en het besturingssysteem kunnen beweging verminderen. Gebruik één hoofdgebied, vaste teruglinks en een eigen titel per bestemming.

## Archief · technische voorbereiding voor fase 06

1. Gebruik `buildings` uit v2/catalog.mjs als bron voor de zeven gebouwnamen. Maak een afzonderlijke koppeling naar de bestaande hashrouter in academy/app.js. Houd een gewone lijst van links als toegankelijke basis. Selectie en focus horen bij de route en worden door beide weergaven gedeeld.
2. Laad de 3D-laag pas na het openen van de wijk en een succesvolle apparaattest. Gebruik één scène en één camera. Bij navigatie naar Paideia moet een annuleerbare camerabeweging eindigen op de kaartweergave. Bij teruggaan, schermrotatie of verminderde beweging herstelt de route direct de juiste selectie.
3. Groepeer gedeelde materialen en geometrie en voorzie per gebouw een lichte zichtbare versie. Laad de detailversie van alleen het gekozen gebouw. Beperk resolutie volgens toestelprofiel, zet renders stil als de scène onzichtbaar is en laat dagritme en raamverlichting los van de lesdata werken.
4. Houd 3D-modellen buiten de algemene offlinepublicatie totdat de cachegrootte gemeten is. scripts/build-offline.mjs bouwt de bestaande serviceworker-lijst. Maak een apart optioneel pakket voor de wijk en test de 2D-weergave met ontbrekende of onvolledige assets.
5. Beproef eerst twee gebouwen met gedeelde bediening en fictieve voortgang. Controleer toetsenbord, focus bij terugkeer, geen GPU, WebGL-contextverlies, uitschakeling van animatie, 200% zoom en offline herstart. Breid het model pas na dezelfde controles uit tot alle zeven gebouwen.

## Visuele eindcontrole van de ontwikkelversie

De zeven tijdsbalken en Historiai gebruiken verschillende eigen silhouetten. Ze markeren het gekozen pad zonder een concrete vindplaats te reconstrueren. Bij een brede tijdsbalk delen gebeurtenissen en tijdsintervallen dezelfde schuivende schaal. De tekst bij een interval blijft leesbaar aan de rand. De binnenruimtes combineren een eigen embleem met geometrische lijntekeningen. Verberg grote versiering op korte schermen en behoud de zoekvelden en titels.

De gevel en het opschrift vormen één bestemming in 2D. Gebruik per bestemming slechts één focusstop. Een tijdelijk systeemverzoek om minder beweging mag de opgeslagen gebruikersvoorkeur niet vastzetten. Test na elke verandering ook de knop voor het herstellen van het overzicht op 320 CSS-pixels.

## Verfijning 209 · plein, bol en tijdsbalk

- Gebruik één HUD. Laat alleen het inhoudsgebied en de bol van afmeting of plaats veranderen. Gevels krijgen een lagere kijkhoek bij benadering. Bij Paideia stijgt de camera boven de centrale as en trekt de omgeving naar de kleur van de atlas. De bol verhuist naar de kop van de tijdsbalk en fungeert daar als teruglink.
- Combineer getint glas met een lichte bovenrand, inwendige reflectie en diffuse slagschaduw. Houd papier onder leesteksten. Standaardvervaging 19 px, 6 px in lichte stand of bij een smalle start. Op mobiele schermen hoort de filter op een afzonderlijke achtergrondlaag. Een filter op de bovenbalk kan de vaste onderbalk naar boven trekken.
- De omtrekken op de bol zijn redactionele zoekgebieden. Benoem ze met tekst en verbind ze met lijnen. Geef periodes apart aan en behoud de bestaande padkleuren. Teken geen staatsgrenzen of gedateerde machtszones op grond van deze selectievlakken.
- Controleer bij maximale zoom én draaiing op 568 × 320 dat Lingua en Examens elk een eigen aanraakdoel hebben. Verplaats de labels bij overlap langs dezelfde horizontale lijn.

## 06C · Ruimtelijke samenhang en lezen

De wijk, de drempel en de zaal delen één navigatiebalk. Het middelpunt van de gevel bepaalt de richting van de camera. Alleen bij Paideia stijgt de camera na het naderen boven het plein uit. De andere zes ingangen gebruiken dezelfde illustratie vóór en na de routewissel. Laat de bediening verschijnen nadat de ruimte herkenbaar is. Houd de bogen als gemeenschappelijke maat en varieer de verhoudingen, materialen en inrichting per zaal. Op smalle schermen moet de kenmerkende inrichting boven het functiepaneel zichtbaar blijven.

- Gebruik donker zeegroen en nachtblauw als basiskleuren, met ivoor voor tekst en messing voor actie en focus. Geef de randen een dunne lichtlijn. Verlaag achtergrondvervaging op smalle schermen. Houd voldoende dekking achter tekst. Toets verminderde transparantie afzonderlijk van verminderde beweging.
- De ingebedde studielezer start op donker glas. De knop **Papier** bewaart de eerdere lichte leesvorm als keuze binnen de tab. De zelfstandige lezer en de afdruk veranderen niet. Laat leesmodus en inhoud onafhankelijk van elkaar wisselen.
- Een gedateerde kaartlaag vraagt een naam, een zichtbaar jaartal, een bron, een schaalbeperking en een eigen toetsbare contour. Gebruik een zoekgebied nooit om een historische grens af te leiden. Zie [WIJK](WIJK.md) voor de gegevens en het beeldregister.
- Plaats een afbeelding in de ruimte van het tijdvak. Geef een uitsnede een toegankelijk detail met de volledige plaat. Bij beeldverlies blijven tijdvak, beschrijving en les bedienbaar.
- Houd de ingang **Vandaag** op een vaste plaats en geef de gebruiker in de wijk één herkenbare terugweg. Voor korte dagelijkse studie zijn een begrensde reeks, een zichtbaar einde en een expliciete keuze om verder te gaan het uitgangspunt. De bestaande lijst blijft per pagina begrensd. Geen automatisch doorspelen, eindeloos scrollen of nieuw herhalingsmodel in 06C.
