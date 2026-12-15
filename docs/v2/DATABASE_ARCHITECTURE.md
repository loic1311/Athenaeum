# Gegevensstromen en migratie

## Bestaande toestand

De browser laadt index.html, shared/store.js en shared/sync.js, gevolgd door academy/app.js met hashrouter, weergaven en dynamische lespakketten. De serviceworker gebruikt sw-assets.js. Scriptorium 8.1 heeft een eigen omgeving, serviceworker en profielgebonden IndexedDB. academy/scriptorium.js verzorgt de overdracht.

academy/storage.js gebruikt IndexedDB athenaeum_learning versie 1, store records met sleutel [profile,id]. Lokale wijzigingen blijven pending tot bevestiging. De client controleert de actieve account bij synchronisatie en verzendt batches via athenaeum_save_learning. Het resetpad is afzonderlijk. Back-ups van deze module sluiten importrecords uit. Een back-up van alleen deze store dekt Scriptorium en de bronbestanden dus onvolledig.

| Publieke tabel, voorvoegsel athenaeum_ | Sleutel | Migratieafspraak |
|---|---|---|
| state | user_id, profile_key | Behoud oude voorkeuren en profielen |
| learning | user_id, record_id | Behoud record_id, kind, changed_ms en payload |
| scriptorium_works | user_id, work_id | Geen bronbestanden toevoegen |
| scriptorium_settings | user_id, setting_key | Behoud profielkeuzes |
| scriptorium_shared_catalog | owner_id, item_id | Geauthenticeerde gebruikers kunnen gedeelde metadata lezen. Ongeschikt voor privédossiers |
| telegram_pairing | id | Bestaande koppelingen ongemoeid laten |
| webpush_devices | endpoint | Behoud lokale tijd en meldingsschema |
| ai_usage | user_id, usage_date | Bestaand gebruik apart houden. Geen nieuwe aanroepen |

RLS staat op alle acht tabellen aan. De controle van beleidsregels en sleutels is geen volledige autorisatieproef. Supabase gebruikt PostgreSQL 17. Edge Functions voor AI-coach, push en Telegram bestaan al. Behandel hun instellingen onafhankelijk van de nieuwe leermotor.

De laatste migratie uncap_learning_history draagt in Git een andere tijdstempel dan in Supabase. Het functielichaam van academy_private.save_learning(jsonb) kwam bij de controle overeen. Dat bewijst geen volledige schemagelijkheid. Vergelijk grants, policies, functies en migratiehistoriek vóór elke nieuwe migratie. Pas de bestaande migratie nooit blind opnieuw toe.

## Bouwstenen en contracten

1. De huidige catalogus levert ID’s en volgorde via v2/catalog.mjs. De leesprojectie ontvangt alleen lokaal gelezen records met profielveld. Exports zonder profiel moeten eerst expliciet aan de juiste eigenaar worden verbonden.
2. scripts/v2/bibliotheca.py beheert een zelfstandige lokale database. Uitgaande gegevens zijn een technisch manifest zonder tekst of paden en een afzonderlijk redactioneel bestand. Beide blijven privé.
3. v2/coverage.mjs controleert hoofdstukken, argumenten en les- en vraagkoppelingen. scripts/v2/audit.mjs levert een reproduceerbare momentopname voor redactie.
4. Ontworpen voor later zijn een privé-opslaglaag per eigenaar, Praeceptor als pure selectie- en scoringsfuncties en verwisselbare 2D- en 3D-weergaven. De leermotor moet zonder netwerk werken.

## Volgorde voor migratie

- Maak eerst een herstelbare export van elk profiel, alle IndexedDB-stores, voorkeuren, eigen decks, Scriptorium, geplande toetsen en lokale analyses. Registreer schema, tellingen en hashes apart. Test herstel met fictieve gegevens.
- Begin met een leesadapter. Vergelijk per sleutel het resultaat voor een gast, twee accounts en offline wijzigingen. Leg ontbrekende of dubbele sleutels ter beoordeling voor.
- Voeg indien nodig een geversioneerde schaduwopslag toe. Gebruik een deterministische mapping, per profiel een checkpoint en herhaalbare transacties. Bij volle opslag of netwerkuitval blijft de bron intact. Toon openstaande synchronisatie.
- Test herhaalde migratie, onderbreking, conflicten, verwijdermarkeringen, accountwissel en back-upherstel. Voor cloudopslag moeten eigenaar, tweede gebruiker en anonieme toegang apart getest worden. Beperk grants, gebruik RLS en servercontrole per aanvraag. Beheerbevoegdheden blijven van de client af.
- Schakel pas daarna per profiel om. Houd 1.x beschikbaar tot proefherstel en reconciliatie van nieuwe wijzigingen zijn geslaagd. Bij afwijkingen schrijfverkeer pauzeren, verschillen exporteren en terugschakelen. Geen automatische verwijdering van oude data.

## Gegevens van de lokale lezer

De les en de hoofdstukclaims blijven in afzonderlijke besloten JSON-bestanden. De koppeling in geheugen controleert bereik, beginpagina, auteur, jaar, hoofdstuk en claim voordat de dekkingsmatrix wordt afgeleid. Alleen het lespakket gaat naar de zelfstandige lezer. Geen originele PDF’s, volledige index, sleutels of Drive-inventaris in de webbundel.

De lezer gebruikt `athenaeum/paideia/local/<les>/<versie>/` in lokale browseropslag voor gebeurtenissen, toetspositie, concepten en ingediende open antwoorden. Leesmarkeringen vervallen na dertig dagen. De gebeurtenissen blijven bestaan zolang de browser ze bewaart. Bij opslagproblemen waarschuwt de lezer en werkt hij tijdelijk in geheugen. De export bevat persoonlijke antwoorden. Gebruik een privéprofiel, een vast adres en een afzonderlijke back-up. De ontwikkelversie ondersteunt nog geen terugimport, accountisolatie binnen hetzelfde browserprofiel of synchronisatie met Supabase. Het aantal actieve dagen is geen aaneengesloten studiereeks.

## Fase 05

Geen nieuwe migratie. De strikte matrix controleert elke gemarkeerde pagina in een expliciet bereik. Een afgeleid einde of kernanker maakt deel uit van de correctierevisie. Een ontbrekend soort beoordelaar levert in strikte modus geen menselijke geldigverklaring op. Het besloten pakket blijft per oorsprong, les en versie in de browser. Onderbroken antwoorden staan ook in de lokale voortgangsexport. Verbind geen gedeeld browserprofiel met een account zonder een afzonderlijk geteste toewijzing en conflictafhandeling.

## Fase 05B · Lokale revisies en vraagselectie

De afgeleide vragen.sqlite bevat release (les, versie en SHA-256), item (globaal uniek ID, versie, les, toetsvlag, niveau, familie en JSON) en binding (component en vraag). Eén synchronisatie verwerkt een volledige actieve set lesbestanden in een transactie. Ongewijzigde digests blijven staan. Gewijzigde lessen worden per les vervangen. Niet langer opgenomen lessen verdwijnen alleen uit deze afgeleide index. Sleutelconflicten draaien de transactie terug. Bewaar dus altijd de oorspronkelijke lesversies. Selectie gebruikt de index op les, toetsvlag en ID met een optioneel componentfilter.

```bash
python3 scripts/v2/bank.py "$work" "$lesson" --skill "$component" --size 20
python3 scripts/v2/bank.py "$work" "$lesson" --exam --after "$last_id" --size 20
```

Voortgang staat los van deze index. De parameter `profiel` in de lokale URL scheidt testprofielen en biedt geen toegangscontrole. Gebruik in de oude lezer de export en in de nieuwe Resultaten → Voortgang overnemen. Controleer profiel, les en revisie vóór bevestiging. Alleen afgeronde gebeurtenissen voor toegestane ongewijzigde vraagversies worden herberekend en ontdubbeld. Behoud een oude revisie voor conceptantwoorden en lopende toetsen. Opslag bij een lokaal bestand verschilt per browser en pad. Bij uitval blijft oefenen mogelijk met waarschuwing. Er is geen automatische overdracht naar Supabase.

## Fase 06 · Lokale verbinding met de wijk

Geen migratie of nieuwe tabel. De oude catalogus, voortgang, SQLite-index, bronclaims en lesbestanden blijven leidend. De loopbackserver staat per request de eigen host en poort toe. Hij levert onder `/app/` uitsluitend runtimebestanden uit het publieke offline-manifest. `/zoeken` opent per thread een afzonderlijke SQLite-verbinding met `mode=ro`. De bestaande herstel- en importcommando’s zijn ongewijzigd.

`/wijk-data` ontsluit een tijdelijk lokaal overzicht van bibliografie, dekking, hiaten, les-ID, versies, aantallen en kaartinstellingen. Alleen de gekozen les komt via `/paideia` in een frame van dezelfde oorsprong. Deze antwoorden gebruiken `no-store` en vallen buiten het pad van de serviceworker. Geen pdf, rij uit de volledige tekstindex of privéles gaat naar Pages. De lokale server vereist een vertrouwd toestel en een vertrouwd browserprofiel. Loopback en een profielnaam bieden geen toegangscontrole tussen gebruikers van één toestel. Publiceer dit proces nooit als netwerkdienst.

`athenaeum/v2/court` bewaart alleen beeldvoorkeuren. `athenaeum/wijk/view` en `athenaeum/wijk/as/<pad>` zijn tabgebonden. Het activiteitenoverzicht leest bestaande gegevens per profiel, les-ID en versie. De zelfstandige lezer blijft eigenaar van antwoorden, toetsconcepten, rubrieken, resultaten en expliciete overdracht. Een los lokaal bestand en de loopbackserver delen geen opslag. Controleer bij verhuizing het profiel en gebruik de bestaande export. Voor fase 07 blijven cloudconflicten, identiteitscontrole en een expliciet bewaarbeleid voor concepten open.

De losse HTML-variant werkt met een lokale bronbeschrijving en twee ingesloten lezers. Het aanvullende startpakket scheidt de bestandsboom van de app en de afgeleide gegevens in twee tijdelijke mappen. Het opent geen oorspronkelijke publicatie en wijzigt de bestaande index niet. Volledige tekstzoekopdrachten horen uitsluitend bij de oorspronkelijke werkmap. Gebruik op een gedeeld toestel een afzonderlijk, vertrouwd browserprofiel. Verwijder bij een normale update geen lokale opslag.

## Dagroute 220

Zie [opslag en overdracht](EPHEMERIS.md). Geen nieuw productieschema. De aparte test op de tijdelijke loopbackstack gebruikt uitsluitend een synthetische poging. Voer deze nooit tegen een live account uit. De server moet de eigenaar uit de sessie afleiden. Een lokale profielcode volstaat niet.
