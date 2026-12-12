# Visueel ontwerp en toegankelijkheid

De eerste code levert alleen het register van gebouwen en paden. De volgende keuzes zijn ontwerpafspraken voor de gebruikersinterface.

- Eén academische wijk met zeven gebouwen in de volgorde van v2/catalog.mjs. Historiai ligt in Paideia. Scriptorium en Bronnenanalyse liggen in Overige. Nevenfuncties blijven met toetsenbord bereikbaar via gewone links.
- Donker glas boven een rustige achtergrond. Gebruik een dekkende onderlaag bij onvoldoende contrast. Hanteer ten minste 4,5 op 1 voor lopende tekst, zichtbare focus en aanraakdoelen van bij voorkeur 44 CSS-pixels. Zet de primaire mobiele bediening onderaan, vrij van veilige schermranden.
- Modelleer voortgang als raamlicht met tekstueel equivalent. Leid dag en seizoen af van lokale tijd. Laad decoratie pas na navigatie. Gebruik gedeelde materialen en geometrie, render stilstaande scènes alleen bij verandering en pauzeer buiten beeld.
- Paideia zoomt vanuit de wijk uit naar de kaart. Geef overlappende gebieden een keuzelijst per tijdvak. Koppel elk pad aan de afgesproken kleur én naam. Toon vervolgens alleen de eigen lessen, met datering, onzekerheid, contextbeelden en bediening voor vorige en volgende periode.
- Bij verminderde beweging, ontbrekende GPU of expliciete voorkeur opent de 2D-weergave dezelfde route met behoud van selectie en focus. Terug keert terug naar het gekozen gebouw.
- Lingua gebruikt tekst en uitspraak, Bibliotheca een leeszaal met bronregister, Encyclopaedia een museum met proeven, Traditio verwantschapslijnen en varianten, Examens een rustige schrijftafel en Overige een onderzoeksatelier. Beveiligde onderdelen verschijnen pas na serverautorisatie.
- Acceptatie vereist bruikbaarheid met toetsenbord, schermlezer, 200% zoom, portret en landschap, uitgeschakelde animatie en offline herstart. Een goedgekeurde schermafbeelding is daarvoor onvoldoende.
