# Wetenschappelijke controle

## Van bron naar bewering

1. Controleer titelblad, editie, jaar, uitgever, hoofdstuktitel en verantwoordelijke auteur. Bij een bundel krijgt de auteur van het hoofdstuk voorrang. Leg redacteurs afzonderlijk vast. Gebruik een bestandsnaam alleen als zoekaanwijzing.
2. Vergelijk de zichtbare paginanummers met de PDF-volgorde. Controleer voorwerk, platen, ontbrekende pagina’s, bijlagen en herbegonnen nummering. Noteer oorspronkelijke pagina’s per bewering en gebruik het PDF-nummer alleen om te navigeren.
3. Scheid gebeurtenis, interpretatie, hypothese, alternatief en onzekerheid. Beschrijf aan welk bewijs de conclusie ontleend is en welke stap interpretatie vergt. Neem een alternatieve lezing alleen op als die aantoonbaar bestaat.
4. Toets onafhankelijkheid, genre, chronologische afstand, geografische representativiteit en overlevering. Twee verwijzingen naar dezelfde getuige leveren geen tweede onafhankelijk bewijs. Benoem consensus alleen na vergelijking van representatieve vakliteratuur.
5. Registreer voor antieke teksten auteur, werk, boek, hoofdstuk of regel, editie en vertaler. Noteer voor epigrafie en papyrologie corpus, nummer, regels en aanvullingen, voor munten type, uitgevende instantie, datering en context, voor archeologie herkomst, stratigrafie en dateringsmethode. Leg vermoedens als zodanig vast.

## Redactionele beslissingen

- **Sterk** vraagt convergentie van onafhankelijke, passende getuigen of rechtstreeks bewijs voor de precies geformuleerde beperkte claim.
- **Voorwaardelijk** vraagt expliciete vermelding van aannames, afhankelijkheid, lacunes of redelijke alternatieven.
- **Zwak of onbeslist** blijft een onderzoeksvraag en mag geen ondubbelzinnig verplicht toetsantwoord worden.

Beoordeel bewijskracht per claim. Een bron kan sterk zijn voor een voorstelling en zwak voor de intenties van een actor. Controleer na redactie de samenhang van leerdoel, tekst, vragen, model en feedback. Een gewijzigde passage of editie vraagt herbeoordeling. Bewaar afgewezen lezingen met reden.

## Volledigheid

Vergelijk de hoofdstuklijst met het volledige werk inclusief relevante excursen en appendices. Leg per hoofdstuk alle onderzochte argumenten, begrippen, tegenwerpingen, gegevens en open vragen vast. Verantwoord uitgesloten stof. Een werk mag pas als afgerond gelden na expliciete eindcontrole van deze lijst, alle integraties en revisies. Gebruik voor schrijfondersteuning Robinson en Jerskey met Fulwiler, Writing Guide with Handbook, na verificatie van de aanwezige editie en paginering. Er zijn hier geen boekpassages als gelezen gemarkeerd.

## Acceptatie van een geïntegreerd segment

Leg per alinea en opgave de exacte vindplaatsen vast. Controleer bij samengestelde werken auteur, editie, hoofdstuk en oorspronkelijke pagina. Noteer de PDF-pagina afzonderlijk. Verantwoord afwijkende drukken, nummeringen, vertalingen en indirect overgeleverde teksten. Twee weergaven van één tekst hebben één bewijsoorsprong. Registreer een extern gecontroleerde passage apart van het lokale corpus.

Vergelijk de context van hele hoofdstukken met de geciteerde pagina’s. Controleer afzonderlijk de handelende personen, chronologie, gebruikte categorieën en wat de bron niet kan aantonen. Een rekenkundig passend getal kan op een andere populatie slaan. Maak een tegenlezing toetsbaar en formuleer welk bewijs tussen lezingen zou kunnen beslissen. Een technische controle en een tweede AI-lezing laten de status op geïntegreerd. Voor academische validatie zijn onafhankelijke menselijke controle en een herleidbare beoordeling van dezelfde versie vereist.

## Automatische controle voor redactie en studie

`node scripts/v2/quality-check.mjs "$work/les.private.json" "$work/hoofdstukken.json" "$work/dekking.json"` levert een JSON-rapport met componenten, alinea’s, bronvermeldingen, lokale claims en openstaande controles. Bewaar dit privaat. De gewone audit controleert ook catalogusdoelen, afgeleide koppelingen en versiegebonden beoordeling. Exitcode 1 wijst op een technische fout.

Gestructureerde bronrecords bevatten auteur, uitgavejaar en oorspronkelijke pagina’s. Gebruik voor canonieke vindplaatsen auteur, werk en passage en vermeld editie of vertaler in het bronrecord. Voor lespakketten met `schemaVersion: 2` zijn die gestructureerde velden verplicht. Oudere externe bronnen krijgen waarschuwingen bij ontbrekende velden. Een lineair paginabereik wordt rekenkundig vergeleken. Laat afwijkende nummeringsreeksen afzonderlijk redactioneel controleren. De opgavencontrole vergelijkt genormaliseerde vraagtekst en overlap in opeenvolgende woordparen. Ook opgaven met verschillende bewoording kunnen hetzelfde vragen.

Een status `validated` voor een geïntegreerde koppeling vereist een actueel revisienummer en een gedocumenteerde beoordeling met `kind: "human-independent"`, naam, datum en motivering. Verifieer de identiteit en onafhankelijkheid van de beoordelaar in het redactieproces. De technische controle kan de herkomst van de verklaring niet zelfstandig vaststellen. Alinea’s kunnen meerdere stellingen bevatten. Een geldige koppeling laat zien welke bron is opgegeven en vormt geen oordeel over de bewijskracht.

## Fase 05

Volg [Lesprotocol 1.0](LESSON_PROTOCOL.md). Registreer voor de controle van bestaande lessen per afzonderlijke deelclaim de oude formulering, vindplaats, classificatie, argument en revisie. Behoud hypothesen als hypothesen. Een lezing in een vertaling en de bijbehorende brontekst tellen samen als één getuigenis. De onafhankelijke review staat apart van de AI-controle.

## Fase 05B · Reikwijdte van een beoordeling

Scheid een gelezen passage, een volledig geanalyseerd hoofdstuk en een gevalideerde bewijsrelatie. Toets afhankelijkheid van getuigen, datering, terminologie en de relatie tussen norm, motief en praktijk. Label indirect bekende literatuur. Een argument waarvan de oorspronkelijke pagina niet vaststaat kan als onderzoeksspoor blijven staan. Maak er geen formele bewijsplaats van. Leg precies vast wie welke revisie beoordeelde en wat de beoordeling uitsluit. [Controleprotocol](KNOWLEDGE_ARCHITECTURE.md).
