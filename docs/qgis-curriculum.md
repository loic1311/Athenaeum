# QGIS — Athenaeum 2.0 curriculum
Status: curriculum and first worked lesson; UI, persistence and automated assessment not yet implemented.
Language: Dutch explanations, English QGIS commands and terminology. Use an installed QGIS LTR version; record exact version and operating system. Course design: 32 lessons, estimated 80–100 study hours, three portfolios.

## Sources and rights
- Ujaval Gandhi, Introduction to QGIS, Spatial Thoughts (site copyright 2022, continuously updated), https://courses.spatialthoughts.com/introduction-to-qgis.html — CC BY 4.0, https://creativecommons.org/licenses/by/4.0/.
- Ujaval Gandhi, Advanced QGIS, Spatial Thoughts (site copyright 2021, continuously updated), https://courses.spatialthoughts.com/advanced-qgis.html — CC BY 4.0.
- QGIS official documentation: https://docs.qgis.org/ (select installed version).
Adaptation: original Dutch learning design, additional historical examples and assessment; not an official Spatial Thoughts course or certificate. The web sources are unpaginated; cite section titles/numbers. Preserve separate third-party data credits and licences. Link to the official datasets and videos rather than indiscriminately copying them. Verify licences before redistributing any file. The Historical GIS extension is original and must be independently sourced before publication.

## Lessons
Each row specifies the competency, practice and evidence. I = Introduction, A = Advanced, H = Historical extension (original). A lesson is not complete until the full explanation, tutorial, exercises, feedback and source mapping are present.

| ID | Topic | Source | Practice / assessable result |
|---|---|---|---|
| Q01 | GIS and setup | I setup | Configure interface; save QGZ and project folders; explain layer vs project. |
| Q02 | Vector and raster | I 1.1 | Import points, lines, polygons and grid; identify geometry and attributes; export to GeoPackage. |
| Q03 | CRS and projections | I 5.2 | Compare geographic and metric projected CRS; reproject layer and document units; distinguish assignment from transformation. |
| Q04 | Symbology | I 1.2 | Create categorical and graduated maps; defend classification and colours. |
| Q05 | Labels and layout | I 1.3–1.4 | Produce PDF with legend, scale, sources, date and CRS; inspect legibility. |
| Q06 | Attribute tables and joins | I 2.1 | Join CSV using stable identifiers; report duplicates, unmatched rows and cardinality. |
| Q07 | Normalisation and choropleths | I 2.2 | Compare counts and rates using a justified denominator; explicitly flag missing values. |
| Q08 | Georeferencing | I 3 | Use ground control points on a scan; inspect residuals, independent checkpoints and uncertainty. |
| Q09 | Digitising and forms | I 4 | Create polygon layer, snapping, validated attribute form; check invalid geometry. |
| Q10 | Geoprocessing | I 5 | Obtain OSM data; reproject, buffer, calculate zonal statistics; report raster resolution and boundary effects. |
| Q11 | Processing framework | A concept and 1 | Run algorithms and inspect parameters and log; save a repeatable result. |
| Q12 | ETL | A 1.1 | Clean inconsistent fields and merge compatible datasets; verify schemas and row counts. |
| Q13 | Spatial overlay | A 1.2 | Compare intersection and spatial join; check overlapping geometries and duplicate observations. |
| Q14 | Spatial summary statistics | A 1.2 | Aggregate counts by region and compare with independent calculation; report denominator and sampling limits. |
| Q15 | Batch processing | A 2 | Clip multiple layers to common extent; check CRS and output names. |
| Q16 | Model Designer | A 3.1 | Construct a parameterised model with named inputs and outputs. |
| Q17 | Spatial indexing | A 3.2 | Compare workflow behaviour with/without an index; record timing without inventing performance claims. |
| Q18 | Reproducibility | A 3.3 | Re-run model from raw inputs in a clean project; archive parameters, versions and README. |
| Q19 | Expressions | A 6 | Use field calculator, conditional and aggregate expressions; test null and duplicate cases. |
| Q20 | Automatic attributes | A 6.1 | Configure defaults and calculated fields; validate edits and updates. |
| Q21 | Temporal mapping | A 4.1–4.3 | Configure time fields; export frames/animation; verify chronology and temporal gaps. |
| Q22 | GPS movement | A GPS tracks | Import timestamped GPS data; inspect outliers and animate tracks; explain speed calculation caveats. |
| Q23 | 3D terrain | A 5 | Load elevation data, terrain and camera; produce a fly-through with documented vertical units. |
| Q24 | QGIS and AI | A 7 | Review optional MCP setup and permissions; compare manual and agent-assisted output; never expose keys or research data. |
| Q25 | Historical source criticism | H | Register provenance, date intervals, locational certainty and conflicting attestations. |
| Q26 | Gazetteers | H | Map place identifiers and alternative names; reconcile ambiguities without inventing coordinates. |
| Q27 | Historical cartography | H | Represent attested locations separately from uncertain boundaries; record time validity. |
| Q28 | Archaeological distribution | H | Map finds and survey coverage; discuss preservation and sampling bias. |
| Q29 | Terrain and visibility | H | Compare viewsheds with different elevations and DEM resolutions; document assumptions. |
| Q30 | Least-cost paths | H | Compare two hypothetical routes and friction models; run sensitivity analysis; do not treat computed paths as attestations. |
| Q31 | Network analysis | H | Build a graph with explicit nodes, edges, direction, weights and seasonal assumptions; compare alternative routes. |
| Q32 | Capstone | H | Produce a reproducible historical GIS case study with data dictionary, source register, map, model and critical report. |

## Worked lesson Q01 — First QGIS project (90–120 min)
### Learning objectives
Explain GIS as an environment linking location, attributes and analytical operations; distinguish geometry, data sources and project configuration; create and reopen a portable project.

### Theory
A vector layer represents discrete features as points, lines or polygons. Each feature can have attributes (for example a name or date). A raster represents a grid of cells, each with a value, such as elevation or an image pixel. A QGIS project (.qgz) stores map configuration, layer references, styles and other project settings; it does not necessarily contain the original geodata. A GeoPackage (.gpkg) can store several spatial and non-spatial tables. A coordinate reference system (CRS) specifies how coordinates are interpreted; numeric longitude/latitude pairs are not metric distances. These distinctions matter for preservation and reproducibility.

### Practical tutorial
1. Follow the official QGIS installation instructions linked from the Introduction course. Record the installed version.
2. Download the Introduction data package via the official course's Get the Data Package section. Extract it locally. Keep originals unchanged.
3. Create a working directory with raw/, processed/, projects/, exports/ and notes/. Keep the downloaded originals in raw/.
4. Open QGIS; identify Layers panel, Browser panel, map canvas, status bar and Processing Toolbox. Enable relevant toolbars as described in Gandhi's Configuration and Setup section.
5. In Data Source Manager > Vector, load ne_10m_land.shp from the official package. Preserve the accompanying shapefile components. Use Zoom to Layer and Identify Features. Open the attribute table and examine field names.
6. Right-click layer > Properties > Information: record geometry type, feature count, data source, CRS and extent. Do not copy values from an example if your version differs.
7. Save project as projects/Q01.qgz. Set relative paths where supported. Close and reopen it; verify that the source layer loads.
8. Change the layer colour and name within the project. Verify that this does not change the original data. Save again.
9. In notes/Q01.md, record source URL, licence/credits, QGIS version, date, observations and any errors. Hand in a screenshot showing the loaded layer and project, the QGZ and notes; keep raw data local.

### Retrieval and application questions
1. What is the distinction between raster and vector data? Give a suitable example of each.
2. Why is a QGZ file alone not necessarily enough to reproduce a map?
3. A colleague renames the original shapefile directory. The project reopens with a missing layer. Diagnose the likely issue and propose a fix.
4. An archaeological site has a date range and a doubtful location. Which information belongs in attributes and which in geometry? How would you avoid false precision?
5. Explain why assigning a CRS without checking the source metadata can produce a plausible-looking but incorrect map.

### Feedback key
1. Vector = discrete geometries; raster = cell grid; e.g. site points versus DEM.
2. QGZ references external data and may not embed it. Archive the data, relative paths and provenance.
3. Broken reference; repair layer source, retain portable relative paths and verify the referenced data.
4. Record date bounds, provenance and certainty as attributes; use a suitably qualified point or uncertainty area only when evidence warrants it.
5. Assigning the wrong CRS changes the interpretation of coordinates; it is not the same as transforming coordinates from a verified source CRS.

### Practical assessment (10 points)
- Layer loaded and correctly inspected: 2.
- Working QGZ reopened with valid source reference: 3.
- Accurate metadata and source credit: 3.
- Correct explanation of project vs data and limitations: 2.
Suggested pass: 7/10, with valid reopening mandatory. Reattempt after feedback.

### Source
Gandhi, Introduction to QGIS, Introduction, Software, Get the Data Package, Configuration and Setup and section 1.1 (unpaginated); adaptation and historical transfer questions added.

## Portfolio assessment
- P1 Fundamentals: georeference a scan, digitise sites, join attributes and export a properly sourced map. Show independent accuracy checks and disclose uncertainties.
- P2 Advanced: parameterised processing model, reproducible inputs/outputs, validation and README; use temporal or 3D output where relevant.
- P3 Historical GIS: investigate an explicitly formulated historical question, separating documented evidence from modelled possibilities; archive a data dictionary, workflow, map and critical interpretation. Do not use actual private research data in the public repository.
Suggested grading: 35% practical correctness, 25% reproducibility, 25% interpretation/source criticism, 15% communication. No official certification implied.

## Integration instructions for Codex
1. Inspect active 2.0 branch, repo architecture and existing lesson schemas; coordinate with any concurrent development. Do not overwrite or migrate the deployed 1.6.1 version.
2. Add Overige > Onderzoeksvaardigheden > QGIS within the seven-building design; no eighth building. Use existing component/state conventions and accessible mobile UI.
3. Map Q01–Q32 to stable IDs in the lesson model, source/section, objectives, theory, practical steps, retrieval/application questions, rubrics, evidence type and prerequisites. Keep incomplete lessons explicitly marked as draft. QGIS runs locally; Athenaeum is a learning/assessment companion, not a substitute for the actual desktop GIS.
4. Provide links to official data/video sections. Include a progress dashboard and completion checks, spaced repetition and practice exams. Permit user to record evidence without mandatory upload. If upload implemented, require permission, privacy and size controls. Do not mark self-reported completion as verified technical execution.
5. Test navigation, desktop/mobile, persistence, offline handling if existing PWA, lesson IDs, source attribution and draft states. Add regression tests; preserve previous features. Use branch/PR and report actual commands and outcomes. Do not merge/deploy until the active development branch is confirmed and the changes reviewed.
