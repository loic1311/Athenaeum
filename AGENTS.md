# Athenaeum 2.0

Lees eerst [de overdracht](docs/v2/SESSION_HANDOFF.md), [de opdracht](docs/v2/MASTER_SPECIFICATION.md), [de besluiten](docs/v2/DECISIONS.md) en [de roadmap](docs/v2/ROADMAP.md). De opdrachtgever bepaalt scope en vrijgave. Raadpleeg het besloten origineel alleen voor werk dat de privéconfiguratie vereist.

## Werkafspraken

- Controleer git status, HEAD, upstream en de relevante tests vóór wijzigingen. Werk op dev/athenaeum-2.0 of een afgeleide taakbranch. Bewaar bestaande wijzigingen. Geen productiepublicatie, betaalde API, abonnement of destructieve wijziging zonder expliciete toestemming.
- Deze repository is openbaar. Houd bronbestanden, exports, privésleutels, gebruikersgegevens, lokale indexen, persoonlijke zoekzin en mappen buiten GitHub en de webroot. Push alleen de bedoelde ref. Een zoekzin verleent geen rechten.
- Behoud oude les-, vraag- en profiel-ID’s, caches, deeplinks en exportmogelijkheden. Schrijf eerst een reproduceerbare migratieproef met terugweg. Wijzig geen live database tijdens regressietests.
- Astra bewaakt architectuur, ontwerp, synthese, examens en beoordeling. Sol implementeert afgebakende taken, verwerkt materiaal en onderhoudt tests. Dit zijn werkverdelingen voor afzonderlijke sessies. Geen automatische modelaanroepen.
- Gebruik voor nieuwe en herziene lessen het [lesprotocol](docs/v2/LESSON_PROTOCOL.md) en de [kennisarchitectuur](docs/v2/KNOWLEDGE_ARCHITECTURE.md). Bewaar per revisie een gescheiden bron- en didactische controle. Lees voor inhoud [ACADEMIC_STANDARDS](docs/v2/ACADEMIC_STANDARDS.md), [CURRICULUM_DESIGN](docs/v2/CURRICULUM_DESIGN.md) en [QUESTION_GENERATION](docs/v2/QUESTION_GENERATION.md). Gebruik [SOURCE_PROCESSING](docs/v2/SOURCE_PROCESSING.md) voor de lokale index.
- Zie [DATABASE_ARCHITECTURE](docs/v2/DATABASE_ARCHITECTURE.md), [DESIGN_SYSTEM](docs/v2/DESIGN_SYSTEM.md) en [PERFORMANCE_BUDGET](docs/v2/PERFORMANCE_BUDGET.md) voor implementatiekeuzes.
- Draai bash scripts/v2/check.sh, de relevante controles uit .github/workflows/verify.yml en git diff --check. Registreer falende en ontbrekende tests. Werk SESSION_HANDOFF bij met basiscommit, taak, bewijs, beperkingen, terugweg en volgende stap. Gebruik git log -1 voor de laatste commit.
