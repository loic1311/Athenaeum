# Lesprotocol 1.0 · van publicatie tot toets

Dit is de standaard voor nieuwe besloten lessen. Schema 2 vult de klassieke lezer aan. Bestaande pakketten blijven leesbaar. De redactie onderscheidt de status van een afzonderlijke passage, een volledig hoofdstuk, een leerdoel en de hele les.

## 1. Onderzoeksvraag en corpus

1. Noteer vraag, afbakening, voorkennis en wat de les moet kunnen verklaren. Leg naast de kernliteratuur vooraf vast welke tegenvoorbeelden en methodische bezwaren gezocht worden. Laat een periode, groep of benadering die buiten beeld valt expliciet terugkomen in het dossier.
2. Registreer per exemplaar herkomst, bestands-ID, SHA-256, editie, druk, jaar, uitgever, taal, ISBN waar beschikbaar, omvang en problemen. Een tweede bestands-ID kan hetzelfde exemplaar aanwijzen. Twee verschillende scans vragen afzonderlijke paginacontrole.
3. Open titelblad, impressum, inhoudsopgave, begin en einde van elk relevant hoofdstuk. Noteer de hoofdstukauteur naast de redacteur. Registreer gedrukte en fysieke pagina’s per reeks. Splits bij onderbrekingen, platen en Romeinse cijfers. Bij herverpakte tekst zonder controleerbare oorspronkelijke pagina blijft het precieze citaat open. Leg strijdige dateringen met hun herkomst vast.
4. Houd per hoofdstuk bij welke delen zijn geladen, gelezen, geanalyseerd en verwerkt. Noteer centrale vraag, conclusie, argumentstappen, methode, voorbeelden, bewijs tegen de conclusie, toepassingsbereik en verhouding tot andere hoofdstukken. Volledige lezing vergt beoordeling van de hele argumentatie met noten en slot. Een vindplaats of automatische scan volstaat niet.

## 2. Bewijs en interpretatie

- Splits meervoudige uitspraken tot afzonderlijk weerlegbare beweringen. Bewaar stabiele ID, oude formulering en revisie, citaatcode, oorspronkelijke pagina’s, fysieke start, einde en zo nodig kernpagina. Neem bij een antieke tekst auteur, werk, canonieke plaats, taal, geraadpleegde editie of vertaler en eventuele afwijkende nummering op. Houd indirecte lectuur herkenbaar. Controleer bij een beslissende lezing de tekstnoot of het kritisch apparaat. Zonder die controle blijft de afhankelijke gevolgtrekking voorlopig.
- Classificeer de relatie met het bewijs als voldoende, gedeeltelijk, betwist of onzeker, onvoldoende of onjuist. Noteer per oordeel waarom en wat het zou veranderen. Onderscheid wat een bron zegt, wat historisch waarschijnlijk is en wat een onderzoeker daaruit afleidt. Terugkerende informatie kan één traditie weerspiegelen. Documenteer vertalingen, gemeenschappelijke voorbeelden en mogelijke afhankelijkheid. Spreek alleen van consensus nadat de relevante vakliteratuur breed is gewogen.
- Vergelijk interpretaties op dezelfde uitkomst, tijdschaal, populatie en aannames. Benoem de sterkste tegenlezing en het onderscheidende bewijs. Gebruik bij kwantitatieve vakken ook eenheden, aannames, gevoeligheid en reproduceerbare berekening. Houd demonstratiegegevens apart van observaties.
- Maak vóór uitwerking een matrix met argumenten, tegenspraak, integraal behandelde en weggelaten onderdelen. Een ontbrekend essentieel verband leidt tot aanvullend onderzoek. Leg een vervolgonderwerp met concrete onderzoeksvraag apart vast. De status van een boek volgt nooit uit één geïntegreerde passage.

## 3. Uitwerking en toetsing

Begin met reproductie van voorkennis en een inhoudelijk probleem. Bouw per segment van begrippen en context naar mechanisme, toepassing, bewijsbeperking en synthese. Plaats verwijzingen bij de dragende alinea. Sluit af met een oefening, inhoudelijke feedback en een cumulatieve terugkeer naar de hoofdvraag. Gebruik een register met volledige titels en controleer de navigatie in beide richtingen.

In schema 2 bevat elk segment `components` met unieke `id`, observeerbare `objective` en een lijst `paragraphs` met nummers vanaf 1 binnen dit segment. Een vraag krijgt één primair `component` en een redactionele code `operation` voor de vereiste denkhandeling. Koppel alleen werkelijk getoetste doelen. Meerdere passages kunnen één leerdoel ondersteunen. Controleer na verplaatsing van tekst de nummers en de betekenis van de relatie opnieuw.

| Niveau | Wat zichtbaar moet worden in het antwoord |
|---|---|
| I Fundamenta | Herkenning of correcte reproductie van begrip, plaats of volgorde |
| II Comprehensio | Uitleg van een relatie of onderscheid in eigen woorden |
| III Applicatio | Overdracht naar een nieuwe casus met een controleerbare stap |
| IV Analysis | Vergelijking, kritiek op een gevolgtrekking, causale of kwantitatieve toets |
| V Synthesis | Eigen beargumenteerd oordeel met tegenwerping, gewogen bewijs en grens |

Maak meerdere varianten per doel. Varieer materiaal, vereiste redenering en context. De technische ondergrens per doel is een oefening, toetsvraag, twee niveaus en twee bewerkingen. Eén toetsvariant geeft een waarschuwing. Voor een herhaald gebruikte pilot zijn minstens twee afzonderlijke oefen- en twee toetsvarianten per doel het redactionele uitgangspunt. Voeg meer toe bij complexe of centrale doelen. Controleer alle prompts en modellen binnen een doel op uitwisselbaarheid. Hergebruik dezelfde bewerkingscode bij inhoudelijke parafrases. De software signaleert gelijke codes en lexicale overlap. Verschillende codes bewijzen geen semantisch verschil.

Maak vooraf een toetsmatrijs met doelen, niveau, bronnen, punten en verwachte tijd. De lokale formatieve toets neemt één vraag per segment en geeft minder getoetste doelen voorrang. Rapporteer welk deel van de doelen in één afname ontbreekt. Laat in een universitair examen toepassing, analyse en synthese het grootste gewicht dragen. Combineer korte begripsvragen, tekstcommentaar, vergelijking en een zelfstandige synthese. Houd de beschikbaarheid van bronpassages, tijd en moeilijkheid tussen versies vergelijkbaar. De oefentoets toont direct feedback en is daardoor ongeschikt voor een beveiligd summatief examen.

## 4. Correctie en vrijgave

1. Test gesloten vragen met alle afleiders en een verkeerde volgorde. Leg per fout de misvatting uit. Beoordeel open antwoorden per criterium met 0 voor ontbrekend of verkeerd, 1 voor gedeeltelijk en 2 voor onderbouwd met de relevante beperking. Voorzie een model, concurrerende verdedigbare uitwerking en specifieke feedback. Test zwakke, middelmatige en sterke antwoorden op dezelfde rubriek. Controleer op dubbeltelling en beloon geen loutere trefwoorden.
2. Draai `bash scripts/v2/check.sh`, daarna de lokale bouw en de strikte audit uit SOURCE_PROCESSING. Lees zowel fouten als waarschuwingen. Test de toegevoegde vragen in het pakket, navigatie, herstel na onderbreking, offlinegedrag, smalle schermen, opslagfouten en export. Vergelijk voor en na aan de hand van ID’s en revisies. Geen inhoudelijke goedkeuring uit een groen testresultaat.
3. Registreer AI-review apart met versie, datum, argument en onzekerheid. Alleen een onafhankelijk deskundige kan na controle op de gebruikte editie en de argumentatie een menselijke review afgeven. Bewaar reviewer, datum, motivering, `kind: human-independent`, besluit en exacte revisie per koppeling. Controleer de identiteit buiten de software. Bij wijziging vervalt de oude beoordeling voor die koppeling. Kalibreer voor formeel gebruik met onafhankelijke correctoren en echte antwoorden.
4. Bewaar per sessie een privaat, controleerbaar pakket met inhoud, bronnen, tegenspraak, matrix, afgebakende correcties, voorbeelden, beslissingen, tests en herstelpad. Houd de oorspronkelijke index en oude lesversie beschikbaar. Neem in Git alleen generieke tooling, fictieve fixtures en procesdocumentatie op. Publicatie vergt een afzonderlijk besluit.

## Fase 05B · Schema 3 bij nieuwe inhoud

Volg [de kennisarchitectuur](KNOWLEDGE_ARCHITECTURE.md). Oudere schema’s blijven leesbaar. Behoud bestaande doelen als ankers en voeg stabiele alinea-ID’s toe. Koppel een doel aan de alinea’s die de vereiste prestatie uitleggen. Bind elke vraag aan de kenniscomponenten die meetellen in de beoordeling. Leg de afbakening van de AI-review en van een latere menselijke beoordeling per revisie vast. Een voltooiingslabel vereist meer dan een foutloze technische audit.
