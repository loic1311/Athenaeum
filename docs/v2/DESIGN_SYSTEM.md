# Visueel ontwerp en toegankelijkheid

De eerste code levert alleen het register van gebouwen en paden. De volgende keuzes zijn ontwerpafspraken voor de gebruikersinterface.

- Eén academische wijk met zeven gebouwen in de volgorde van v2/catalog.mjs. Historiai ligt in Paideia. Scriptorium en Bronnenanalyse liggen in Overige. Nevenfuncties blijven met toetsenbord bereikbaar via gewone links.
- Donker glas boven een rustige achtergrond. Gebruik een dekkende onderlaag bij onvoldoende contrast. Hanteer ten minste 4,5 op 1 voor lopende tekst, zichtbare focus en aanraakdoelen van bij voorkeur 44 CSS-pixels. Zet de primaire mobiele bediening onderaan, vrij van veilige schermranden.
- Modelleer voortgang als raamlicht met tekstueel equivalent. Leid dag en seizoen af van lokale tijd. Laad decoratie pas na navigatie. Gebruik gedeelde materialen en geometrie, render stilstaande scènes alleen bij verandering en pauzeer buiten beeld.
- Paideia zoomt vanuit de wijk uit naar de kaart. Geef overlappende gebieden een keuzelijst per tijdvak. Koppel elk pad aan de afgesproken kleur én naam. Toon vervolgens alleen de eigen lessen, met datering, onzekerheid, contextbeelden en bediening voor vorige en volgende periode.
- Bij verminderde beweging, ontbrekende GPU of expliciete voorkeur opent de 2D-weergave dezelfde route met behoud van selectie en focus. Terug keert terug naar het gekozen gebouw.
- Lingua gebruikt tekst en uitspraak, Bibliotheca een leeszaal met bronregister, Encyclopaedia een museum met proeven, Traditio verwantschapslijnen en varianten, Examens een rustige schrijftafel en Overige een onderzoeksatelier. Beveiligde onderdelen verschijnen pas na serverautorisatie.
- Acceptatie vereist bruikbaarheid met toetsenbord, schermlezer, 200% zoom, portret en landschap, uitgeschakelde animatie en offline herstart. Een goedgekeurde schermafbeelding is daarvoor onvoldoende.

## Technische voorbereiding voor fase 06

1. Gebruik `buildings` uit v2/catalog.mjs als bron voor de zeven gebouwnamen. Maak een afzonderlijke koppeling naar de bestaande hashrouter in academy/app.js. Houd een gewone lijst van links als toegankelijke basis. Selectie en focus horen bij de route en worden door beide weergaven gedeeld.
2. Laad de 3D-laag pas na het openen van de wijk en een succesvolle apparaattest. Gebruik één scène en één camera. Bij navigatie naar Paideia moet een annuleerbare camerabeweging eindigen op de kaartweergave. Bij teruggaan, schermrotatie of verminderde beweging herstelt de route direct de juiste selectie.
3. Groepeer gedeelde materialen en geometrie en voorzie per gebouw een lichte zichtbare versie. Laad de detailversie van alleen het gekozen gebouw. Beperk resolutie volgens toestelprofiel, zet renders stil als de scène onzichtbaar is en laat dagritme en raamverlichting los van de lesdata werken.
4. Houd 3D-modellen buiten de algemene offlinepublicatie totdat de cachegrootte gemeten is. scripts/build-offline.mjs bouwt de bestaande serviceworker-lijst. Maak een apart optioneel pakket voor de wijk en test de 2D-weergave met ontbrekende of onvolledige assets.
5. Beproef eerst twee gebouwen met gedeelde bediening en fictieve voortgang. Controleer toetsenbord, focus bij terugkeer, geen GPU, WebGL-contextverlies, uitschakeling van animatie, 200% zoom en offline herstart. Breid het model pas na dezelfde controles uit tot alle zeven gebouwen.
