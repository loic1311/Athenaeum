# Roadmap

## Fase 07B · 16 december 2026

Installatieversie 223. [Actuele overdracht](SESSION_HANDOFF.md). De academische tegenlezing, praktijktesten en overdracht over toestellen blijven prioriteit. Daarna volgt de universitaire examenarchitectuur van 08. De [voorbereiding voor 08.1](../qgis-curriculum.md) hoort bij Onderzoeksvaardigheden in Overige. Alle volgende fasen blijven behouden. De gedateerde notities hieronder beschrijven eerdere checkpoints.

## Fase 07 · 15 december 2026

[Installatieversie 220](https://github.com/loic1311/Athenaeum/commit/15047671f372d83b22126e613710b116e6481fc0) biedt dagelijkse studie in de lokale privéomgeving. De route is technisch getest. Onafhankelijke validatie, oefendekking en proeven op fysieke toestellen blijven open. [Overdracht](SESSION_HANDOFF.md) · [Leermotor](PRAECEPTOR.md) · [Redactie en herstel](EPHEMERIS.md).

De eerstvolgende opdracht blijft binnen 07. Vul een onderbouwd tekort in de objectieve vraagfamilies aan en valideer met uitgestelde reproductie op een nieuwe casus. Beproef daarna transactioneel herstel van gelijktijdige wijzigingen in twee tabbladen. De bestaande geïsoleerde syncproef autoriseert geen productiesynchronisatie. De formele examenontwikkeling is nog niet gestart.

## Fase 06C · Stand op 15 december 2026

Codecheckpoint `4601cc8` (218). De ruimtelijke route, de Romeinse reconstructies en de presentatie van de ingebedde lezer zijn beschikbaar op de ontwikkelbranch. Zie [overdracht](SESSION_HANDOFF.md) en [wijk](WIJK.md). Artistieke acceptatie en validatie op fysieke toestellen blijven open.

De productrichting is dagelijkse academische studie met een duidelijk begin en eind. Behoud de bestaande Vandaag-ingang en terugweg. Ephemeris, microlearning en adaptieve planning zijn gereserveerd voor een afzonderlijk vrijgegeven fase 07. Er is geen wijziging aan het leermodel in 06C.

### Eerder checkpoint

Versie 209 verbindt de wijk met de wereldbol en de gekozen tijdsbalk. [Technische controle](https://github.com/loic1311/Athenaeum/actions/runs/49378897659) op `5182729`. De besloten proef herneemt de route in de echte lesomgeving. Beoordeel eerst op een fysieke telefoon en tablet de terugbeweging, leesbaarheid, draaibediening en vertraging bij de laatste scherpe weergave. Behoud de lichtere variant en controleer geheugen over een langere sessie. Fase 07 blijft afzonderlijk.

| Fase | Opdracht | Bewijs voor overgang |
|---|---|---|
| 05B | Kenniscomponenten, twee lessen en lokale vraagindex | Geïmplementeerd en getest. De menselijke broncontrole en ijking van essaybeoordelingen staan open. Zie [overdracht](SESSION_HANDOFF.md) |
| 06 · Astra | [Wijk en binnenruimtes](WIJK.md) geïntegreerd. Twee privélessen en echte bronvensters met een fictief profiel getest | [Regressies](https://github.com/loic1311/Athenaeum/actions/runs/49371201913), 2D, contextverlies en offlineherstel geslaagd. Nog te beoordelen op telefoon, tablet, schermlezer en echte 200% zoom. Gebruikersacceptatie en framerate op hardware staan open |
| 07 · Sol | Koppel individuele, versiegebonden beheersing aan herhaling en studieritme | Afzonderlijke profielen, bewaarde historiek, foutgericht herhalen, verval na dertig dagen en conflictproeven |
| 08 | Bouw examenselectie en weging boven de gescheiden toetsbank | Herhaalbare toetsblauwdruk, meerdere onafhankelijke correctoren en controle op uitlekken van toetsvarianten |
| 09 | Lingua | Klassieke fasen en moderne ERK-trajecten incl. Engels uitwerken |
| 10 | Encyclopaedia en Traditio | Wetenschappelijke dossiers, simulaties, genealogieën en bronnenkritiek |
| 11 | Onderzoeksatelier | Volwaardige schrijfomgeving en vergelijkende bronanalyse |
| 12 | Besloten module | Autorisatie, negatieve toegangstests en afgeschermde gegevens vóór activering |
| 13 | Schaal de academische productie op volgens [de vaste procedure](KNOWLEDGE_ARCHITECTURE.md) | Volledige hoofdstuklezing aantoonbaar per dossier, tegenbewijs, gecontroleerde inhoud, versiegebonden matrices, overdracht en validatie per les |

De oudere werkcodes hieronder blijven traceerbaar. De zes grote boeken en de tweede les zijn inmiddels beschikbaar. De twee beschadigde bestanden blijven in de wachtrij.

## Eerdere werkpakketten

Volg deze opdrachten op de ontwikkelbranch. Splits grote taken op in afzonderlijk geteste commits. Elke taak eindigt met een overdracht, open vragen en bewijs.

| ID en eigenaar | Werk | Gereed wanneer |
|---|---|---|
| F0 · fundament | Basis, protocollen, bestaande catalogus en lokale index | Uitgevoerd op ontwikkelbranch. Tijdelijke PostgreSQL- en Supabase-tests geslaagd |
| F1 · Sol | Koppel Drive-ID, hash, editie, hoofdstukken en handmatig gecontroleerde boekpaginering. Voeg een versieerbaar register van segmenten en leerdoelen toe | Twee edities of testfixtures blijven na hernoemen, gewijzigde paginering, onderbreking en herimport correct gescheiden. Foute segmenten en verouderde reviews blokkeren validatie |
| F1 vervolg · Sol | Rond editiecontrole, gecontroleerde paginamapping en de lokale wachtrij af | Volledige metadata per beschikbare editie, inclusief Oxford via lokale import. Controleer de tekstlaag en werk hoofdstukken met fouten af |
| F2 · Astra | Controleer migratiehistorie, private toegang, restauratie en scheiding van accounts | Geïsoleerde Supabase-test met twee eigenaars, gast en offlineconflict slaagt. Geen onbedoelde gedeelde inhoud |
| R1 · Sol | Inventariseer voor de eerste les relevante hoofdstukken uit minstens twee onafhankelijke publicaties | Exacte auteurs, edities, gedrukte pagina’s en primaire vindplaatsen zijn gecontroleerd. Registreer ook tegenbewijs en lacunes |
| R2 · Astra | De geïntegreerde proefles is beschikbaar. Organiseer onafhankelijke broncontrole en proefcorrectie | Ieder doel heeft bewijs, varianten en feedback. Een tweede controle toetst vindplaatsen en rubrics |
| R2.1 · fase 05 | Lesprotocol, herleidbare deelclaims, bron- en doelcontrole, lokale overdracht | Geïmplementeerd en getest. Onafhankelijke kalibratie, zes bronbestanden en twee vervangingen staan open |
| R2.2 · Astra | Controleer de teksttraditie, herpagineer relevante herverpakte hoofdstukken en vergelijk essayscores | Leg vindplaatsen en twee onafhankelijke beoordelingen vast. Beslis daarna over een afzonderlijke les over contracten en de oostelijke besluiten |
| P1 · Sol | De lokale lezer bewaart eigen pogingen. Koppel de voortgang veilig aan de bestaande profielen | Gespreide herhaling, foutselectie, 30-dagengrens, leesdagen en weging werken per profiel, ook bij synchronisatie en herstel |
| U1 · Astra | Ontwikkel één navigatiemodel met 2D-wijk, 3D-laag en kaartovergang | Zeven zichtbare gebouwen, dezelfde routes, kleur én tekst, toetsenbord en verminderde beweging. Geen verlies van deeplinks |
| U2 · Sol | Sluit het Romeinse pad, Historiai en de privéleeszaal aan | Offline pilot van wijk tot bronverwijzing met herstel bij ontbrekende pakketten |
| M1 · gezamenlijk | Breid talen, geschiedenis, wetenschappen, Traditio en atelier gefaseerd uit | Per module een behoudstest, broncontrole en werkende toets. Voor besloten extra inhoud eerst serverautorisatie |
| V1 · Astra | Herstelproef, toegankelijkheid, verbruik, volledige regressies en vrijgaverapport | Uitsluitend na afzonderlijke toestemming een productiepublicatie |

F1 en F2 kunnen zelfstandig worden voorbereid. R1 vereist een controleerbare editie en privé-opslag. U1 kan met fictieve gegevens worden getest. Ga pas na evaluatie van R2 over tot grootschalige inhoudsverwerking.
