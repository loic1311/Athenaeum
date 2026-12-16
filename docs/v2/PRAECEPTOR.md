# Dagelijkse studie · versie 223

## Bewijs en planning

Praeceptor herleidt de toestand uit de lokale gebeurtenissen. Een sessieplan bewaart sleutels en versies. Het draagt geen afzonderlijke score. Dezelfde vraag behoudt haar oefen- of toetsbestemming. De adapter voor deze uitgave verwerkt uitsluitend door de lesvalidator toegelaten keuzen, volgordes en open rubrieken. Een andere discipline kan andere beoordelaars vereisen.

De functies in `v2/daily/praeceptor.mjs` zijn deterministisch voor een gegeven bank, tijdstip, profielhistoriek en voorkeur. Een nieuwe poging krijgt bij aanvang een willekeurige identificatiecode. Testen geven tijd en identiteit expliciet mee. Identieke tijdstippen kunnen verschillende pogingen voorstellen.

| Handeling | Effect op activiteit en bewijs |
|---|---|
| Openen, vraag bekijken, hulp vragen | Procesinformatie. Geen studiedag door alleen te openen |
| Lezen bevestigen of de oefening vanuit een gelezen kaart starten | De gekoppelde begrippen zijn geïntroduceerd. De dag telt |
| Lesonderdeel markeren | Dertig dagen recente leesstatus. Latere antwoorden blijven bewaard |
| Zelfbeoordeling | Apart zichtbaar. Plant bij gebrek aan ander bewijs een herhaling na een dag |
| Juist met uitleg of fout | Extra oefening nodig. Na één dag, bij herhaalde fouten na zes uur. Deze termijn betreft planning |
| Automatisch juist, gericht, zonder hulp of voorafgaande uitleg | Bij een eerste poging kan een beginscore ontstaan. Bij volgende pogingen zijn sinds eerdere studie of beantwoording minstens 24 uur nodig |
| Toetspoging | Afzonderlijk toetsverslag. Open rubrieken blijven zelfbeoordeling. Geen automatische promotie door een toets |

De oefenintervallen bedragen standaard 1, 3, 7, 14, 30 en 90 dagen. Ze lopen vanaf de betreffende prestatie. Een eerder gemaakte fout verdwijnt niet uit de historiek. Een nieuwe fout of een hint onderbreekt de reeks. Het oefencriterium vergt voldoende technische dekking en drie zelfstandige successen uit drie verschillende families, waaronder een vraag op niveau III of hoger. Een meerkeuzeantwoord kan berusten op herkenning of raden. De status beschrijft het behaalde criterium binnen deze bank. De kenniskaart toont welke componenten er structureel onvoldoende variatie voor hebben. Open argumentatie vraagt afzonderlijke beoordeling.

De motor groepeert via kennis-ID en versie over lessen heen. Een samengestelde vraag registreert een verband bij elk betrokken begrip. Ze draagt niet bij aan de afzonderlijke succesreeks. Rapporteer daarom geen geschat retentiepercentage. De dertigdagengrens verwijdert geen vaardigheid. Studieactiviteit bepaalt het raamlicht. De dagreeks telt aaneengesloten lokale kalenderdagen tot vandaag of gisteren.

Korte sessies geven automatisch nagekeken oefeningen voorrang. Na een fout verschuift de voorkeur naar de basis. Na een zelfstandig succes komt toepassing eerder aan bod. Eerdere varianten, vragen uit dezelfde familie en vaak gebruikte niveaus krijgen minder gewicht. Als maar één passende variant bestaat, kan die terugkomen. Een open verdieping gaat via de lezer naar een verwant doel. De planning weegt de gekozen les, opgeslagen voorkeuren, beschikbare tijd, fouten, gekoppelde voorkennis en het gewenste aandeel herhaling. Wanneer alleen onbekende voorkennis resteert, biedt de kaart een verwijzing. Het ingestelde aandeel is een voorkeur, geen quota.

## Technische toetsdekking en uitstel

Een component en versie hebben ten minste vier gerichte oefenvarianten nodig. Daaronder vallen drie automatisch controleerbare varianten uit drie families, een toepassing op niveau III of hoger en een open vraag. Minstens twee afzonderlijke toetsvarianten blijven beschikbaar. De productie van de privébundel controleert over alle ingesloten lessen of toetsfamilies terugkeren in de oefenbank. Inhoudelijke verwantschap vergt daarnaast een tegenlezing. Een variant met andere woorden kan nog steeds dezelfde redenering prijsgeven.

De diagnose houdt foute keuzes en hun frequentie, hulp, combinaties, zelfbeoordeling, zelfstandig beantwoorde toepassingen en de tussenpozen van uitgestelde pogingen bij. Identieke tijdstippen voor één component zijn ongeschikt voor bewijs van spreiding, ook als een sortering ze in een bepaalde volgorde zet. Een ontbrekende hulpaanduiding geldt als onzeker. De geplande intervallen zijn een ontwerphypothese. De gebruiker ziet een oefencriterium. De vraagbank en de eigen prestaties hebben afzonderlijke indicatoren.

## Empirische basis

De paginabereiken hieronder zijn de tijdschriftpaginering. Bij elektronische artikelnummers staat de geraadpleegde rubriek vermeld. De controle gebruikte samenvattingen en geselecteerde passages.

| Onderwerp en bewijskracht | Toepassing en beperking |
|---|---|
| Roediger & Karpicke (2006), [pp. 249–255](https://doi.org/10.1111/j.1467-9280.2006.01693.x), experimenten | Later ophalen oefenen naast herlezen. Directe vertrouwdheid en voorspelde prestaties zijn gebrekkige maatstaven voor uitgestelde herinnering |
| Cepeda, Pashler, Vul, Wixted & Rohrer (2006), [pp. 354–380](https://doi.org/10.1037/0033-2909.132.3.354), kwantitatieve synthese | Voor verbale herinnering is spreiding goed onderbouwd. Het gewenste retentietijdstip beïnvloedt het geschikte interval |
| Dunlosky, Rawson, Marsh, Nathan & Willingham (2013), [pp. 4–58, §§8–10](https://pubmed.ncbi.nlm.nih.gov/26173288/), overzicht | Oefentoetsen en spreiding krijgen prioriteit. Afwisseling is afhankelijk van de leerstof |
| Brunmair & Richter (2019), [pp. 1029–1052](https://pubmed.ncbi.nlm.nih.gov/31556629/), meta-analyse | De werking van afwisseling hangt af van het materiaal. Een miniles volgt een vaste volgorde, de dagselectie kan afwisselen |
| Pan & Rickard (2018), [pp. 710–756](https://doi.org/10.1037/bul0000151), meta-analyse | Een geslaagde reproductie garandeert geen toepassing in een nieuwe context. Gebruik casussen en vergelijk verklaringen |
| Wisniewski, Zierer & Hattie (2020), [artikel 3087, abstract](https://doi.org/10.3389/fpsyg.2019.03087), meta-analyse | De effecten van feedback zijn heterogeen. Geef een verklaring en model, ook bij een juiste keuze |
| Mayer & Moreno (2003), [pp. 43–52](https://doi.org/10.1207/S15326985EP3801_6), multimediaonderzoek | Verdeel uitleg in zelf bedienbare stappen. Vermijd gelijktijdige beweging rond een leestaak |
| De Gagne et al. (2019), [e13997, Results en Conclusions](https://mededu.jmir.org/2019/2/e13997/), verkennend literatuuroverzicht | Korte eenheden zijn bruikbaar voor de organisatie. De studies over zorgopleidingen bewijzen geen langetermijnwinst bij geschiedenisstudenten |

De intervallen, drempels en voorkeurgewichten zijn ontwerpkeuzes. Een vergelijking met SM-2 of FSRS vergt betekenisvolle beoordelingen en uitgestelde waarnemingen met een duidelijk omschreven retentiedoel. Er is geen schatting van persoonlijke vergeetcurves of bewering dat deze planning beter werkt. Vergelijk eerst met een vaste planning en meet uitgestelde reproductie en transfer afzonderlijk.

## Controle

Voer `node --test scripts/v2/verify-daily.mjs` uit. De controle gebruikt fictieve vragen. Test daarnaast offline in een leeg profiel en valideer de werkelijke brondossiers buiten Git. Bij wijziging van het model moeten oude gebeurtenissen opnieuw kunnen worden afgespeeld. Kalibreer op echte uitgestelde prestaties vóór een wetenschappelijke effectclaim.
