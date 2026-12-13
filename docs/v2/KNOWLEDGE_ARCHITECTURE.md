# Productiestandaard 05B · kennis en toetsing

Deze standaard geldt voor nieuwe lessen en revisies vanaf schema 3. Gebruik ook [het lesprotocol](LESSON_PROTOCOL.md). Oudere schema’s blijven leesbaar en behouden hun oorspronkelijke sleutelruimte. Sla hoofdstukteksten, lesgegevens en afgeleiden uitsluitend op in de besloten werkmap.

## Eenheid van registratie

| Entiteit | Sleutel en betekenis | Bewijs van dekking |
|---|---|---|
| Vakgebied en leerpad | scope.discipline, path, period, themes[] | Vaste codes voor navigatie, los van zichtbare namen |
| Les en editie | id, version, schemaVersion | Eén actieve revisie per les. Archiveer vorige pakketten |
| Segment en alinea | units[].id, paragraphs[].id | Tekst met eigen broncodes. Verplaatsen van een alinea vraagt hercontrole van de doelbinding |
| Leerdoel | units[].components[].id, objective, paragraphs[] | Observeerbare prestatie met een of meer lokale alineanummers vanaf 1. De oudere veldnaam components blijft voor compatibiliteit |
| Wetenschappelijke bewering | editiehash, hoofdstuk-ID, claim-ID | Weerlegbare uitspraak met concept, tekstgrond, beperkingen en vindplaats in de editie |
| Bronpassage | sources[].id binnen de les | Verwijst naar de claim of een controleerbare externe vindplaats. Leg genre en directe of indirecte toegang vast |
| Kenniscomponent | knowledge[].id en version | Een concrete beheersbare relatie, vaardigheid of begripsgrens. description, kind en requires[] zijn gelijk voor gedeelde definities. De lokale doelen, alineacodes en refs mogen per les verschillen |
| Vraagfamilie en variant | family, variant, operation | De familie groepeert verwante opdrachten. De variant identificeert de inhoudelijke bewerking in haar bewijscontext. De operation legt de denkhandeling binnen een doel vast |
| Vraag en beoordeling | id, version, component, knows[], level, exam | Eén primair doel en meerdere werkelijk getoetste componenten. Model, feedback en criteria of gesloten sleutel horen bij de vraagversie |
| Toets | exam=true per gereserveerde opgave | Een lokale afname bewaart de gekozen ID’s, starttijd en positie. De afname is formatief en biedt geen geheimhouding van een bestand op het eigen toestel |

Een uitspraak over de vereisten van een regel is een claim. Het kunnen onderscheiden van regel en uitvoering is een kenniscomponent. Het toepassen van dat onderscheid op een ongeziene casus is een toetsbaar doel. Codeer geen onderwerp als doel. Registreer een component pas als getoetst als de oplossing of rubric die prestatie verlangt. Een vermelding in de vraagtekst volstaat niet.

## Protocol voor fase 13

1. Baken onderzoeksvraag, zoekgebied en tegenvoorbeelden af. Noteer doorzochte publicaties, ontbrekende edities en motieven voor uitsluiting in het private dossier.
2. Selecteer relevante hoofdstukken op argument en brongebruik. Controleer auteur, druk en oorspronkelijke folia, ook bij scans met twee pagina’s per beeld.
3. Analyseer het volledige argument, inclusief de noten en het slot. Bewaar in reading de extent, argument, method, comparison, limit, editor en revision. Gebruik scope passages voor deelonderzoek. Alleen bij volledig gecontroleerde tekst, noten en conclusie mogen fullText, notes en conclusion samen waar zijn en scope chapter krijgen. Een bekend paginagat verhindert die status.
4. Ontleed feiten, begrippen, mechanismen, aanspraken, alternatieve verklaringen en onzekerheden. Registreer elk bewijsbaar deel met eigen ID en controleer de feitelijke argumentstap.
5. Vergelijk ten minste de relevante concurrerende lezingen. Twee publicaties die op dezelfde bron teruggaan geven geen twee onafhankelijke waarnemingen.
6. Registreer per discussie overeenkomst, aanvulling, conflict, resterende lacune en welk nieuw gegeven de uitkomst zou veranderen.
7. Definieer kenniscomponenten en controleer eerst bestaande sleutels. Bind gedeelde definities in elke toepasselijke les. Herhaal voor lokale voorkennis de relevante definitie met dezelfde versie. Onderlinge verwijzingen mogen geen kring vormen.
8. Schrijf observeerbare leerdoelen en markeer de onderwijzende alinea’s. Controleer of de vraag daadwerkelijk de veronderstelde handeling uitlokt.
9. Kies pas nu segmenten en lessen. Zorg voor een gerichte terugblik, bronkritiek, een zelfstandige synthese en herhaalbare toepassing. Bestaande ankercodes blijven behouden. Voor een nieuw ID buiten de oude catalogus declareert de redactie expliciet native.goals met de toegestane globale doelcodes voor unit.goal.
10. Ontwikkel de bank per component en kennishiaat. Sluit toetsvarianten uit van de oefenroute. Begin met actieve reproductie, varieer bron en interpretatie, toets cumulatief en schrijf modellen met aanvaardbare afwijkende antwoorden.
11. Controleer structurele en didactische dekking apart. Herlees naast de automatische controle alle bewijsrelaties en vergelijk modellen en vereiste redeneringen tussen vraagfamilies. Leg de grenzen van de inhoudelijke review vast.
12. Archiveer originele gegevens, versiegebonden beoordeling, matrix, lespakketten, wijzigingen, controles en hervatpunten. Herbouw vanuit een nieuwe werkmap. Bewaar versieovergangen met een terugweg en exporteer voortgang vóór omschakeling.

## Vakgebonden velden

Gebruik bij scope.facets de volgende tekstvelden. Beschrijf de feitelijke parameters en onzekerheid.

| discipline | Velden | Passende opdrachten |
|---|---|---|
| history | chronology, actors, sourceCriticism | chronologie, dubbele bronanalyse, betoog |
| archaeology | context, dating, material | stratigrafie, vondstcontext en dateringsmarge |
| languages | language, stage, skill | productie in context, vertaling en register. Klassieke fasen 1–5 en ERK-niveaus gescheiden houden |
| economics | assumptions, variables, scope | scenario, incidentie en gevoeligheidsanalyse |
| mathematics | definitions, conditions, method | berekening, bewijs en tegenvoorbeeld |
| science | system, observations, uncertainty | grafiek, modelvergelijking en meetfout |
| andere | requiredFacets[] met de eigen veldnamen | verantwoord de keuze per vakgebied |

De vakvelden ondersteunen de classificatie. Een gespecialiseerd instrument voor kaarttekenen, formule-equivalentie of uitspraak vereist een aparte correctiemodule. Zolang die ontbreekt, gebruik een toetsbare open rubric.

## Dekkingsregels

De volgende aantallen zijn redactionele richtwaarden en hebben geen functie als stopregel.

| Lestype | Doelen | Componenten | Unieke vragen |
|---|---:|---:|---:|
| Kort | 5–10 | 10–20 | 45–100 |
| Regulier universitair | 10–20 | 25–50 | 100–250 |
| Uitgebreid universitair | 20–40+ | 50–100+ | 200–500+ |

- Tel unieke vraag-ID’s één keer per bank, ook als verscheidene componenten worden getoetst. Ken dezelfde variantcode toe aan herformuleringen en herschikte keuzes. Rapporteer aantallen records en variantcodes afzonderlijk. Een gelijke prompt of gedeelde variant tussen oefenen en toets vraagt correctie. Menselijke of redactionele vergelijking blijft nodig bij semantische overlap.
- Standaard vier verschillende varianten. Voor een kerncomponent streeft de redactie naar zes tot tien of meer. Een gemotiveerde afwijking bij minder dan vier vereist exception.reason, editor en de toepasselijke componentversie. Zij heft de andere dekkingscriteria niet op.
- Vereis binnen de les niveaus I tot V. Controleer per component een basisoefening op I of II, een toepassingsoefening op III, analyse of synthese, variatie buiten louter herkenning en minstens twee toetsvarianten. Niet elke component hoeft elk afzonderlijk niveau te hebben. Bekijk missingLevels en gaps. Laat bij gebrek aan bewijs een lacune staan.
- Een vraag met opties kan toepassing toetsen als de student een regel moet overdragen naar een nieuwe situatie. Een cosmetisch gewijzigd voorbeeld blijft reproductie. Een essay vereist minstens een beargumenteerde these, tegenargument en afweging. Gebruik voor formele calibratie prestaties van echte studenten en meerdere onafhankelijke correctoren.
- De matrix houdt technische geldigheid, uitgewerkte inhoud, didactische criteria, AI-review en onafhankelijke menselijke controle afzonderlijk bij. developed duidt een onderbouwde redactionele uitwerking aan. didactic is een toets van gemodelleerde dekking. Geen van beide bewijst retentie, correcte interpretatie of consensus. Een onafhankelijk beoordeelde les vergt bovendien actuele goedkeuring van de relevante bewijskoppelingen.

## Bouw en controle

Gebruik een besloten kopie van de werkmap. Het primaire lesbestand heet les.private.json. Extra lessen volgen les-code.private.json, met een kleine letter of cijfer vooraan en verder kleine letters, cijfers, koppeltekens of underscores. Eén actief bestand per ID. De bronindex, redactiegegevens en voortgang hebben een andere levenscyclus dan de vervangbare vraagindex.

```bash
bash scripts/v2/check.sh
python3 scripts/v2/register.py "$work" build
for lesson in "$work"/les*.private.json
do
  node scripts/v2/quality-check.mjs "$lesson" "$work/hoofdstukken.json" "$work/dekking.json" > "$lesson.audit.json"
done
python3 scripts/v2/register.py "$work" serve
```

Open op loopback de lokale Bibliotheca. De lezer werkt ook als apart HTML-bestand. Single-file leespakketten bevatten de geselecteerde les inclusief modellen en toetsen. Bescherm ze als privébestanden. Zie [opslag](DATABASE_ARCHITECTURE.md) voor de overdracht.

Gebruik de revision uit de eerste audit voor het registreren van een gemotiveerde review met reviewer, date, kind, accepted en rationale. Bouw daarna opnieuw. Oude beoordelingen bewaren als historiek. Een nieuw label op een ongewijzigde inhoud mag de revisie niet veranderen. Een wijziging in bewijs, folia, kennisstructuur of vraag maakt eerdere beoordelingen ontoereikend. De identiteit en onafhankelijkheid van een beoordelaar vereisen controle buiten de software.
