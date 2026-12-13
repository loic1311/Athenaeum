import { inspectLesson } from '../../v2/paideia/quality.mjs';
import { integrate } from '../../v2/paideia/integrate.mjs';
import { readFile } from 'node:fs/promises';
import { catalogPacks } from '../../academy/catalog-packs.js';
import { makePool } from '../../academy/learning.js';
import { legacyCatalogue, romanPilot } from '../../v2/catalog.mjs';
import { coverage } from '../../v2/coverage.mjs';

const read = async file => JSON.parse(await readFile(file, 'utf8'));
const [manifest, analysis, course] = process.argv.slice(2);
const catalogue = [];
for (const pack of catalogPacks) {
  for (const lesson of pack.url ? await read(pack.url) : await pack.load()) {
    const goals = makePool([lesson]);
    const questions = goals.flatMap(g => [...g.questions, ...g.academic].map(q => ({id:q.id, goal:g.key})));
    const segments = (lesson.structure ?? []).map((s, i) => ({...s,id:s.id ?? 'segment-' + (i + 1)}));
    catalogue.push({id:lesson.id, questions, goals:goals.map(g => g.key), segments});
  }
}
const byId = new Map(catalogue.map(l => [l.id,l]));
const legacy = legacyCatalogue();
if (byId.size !== legacy.length || legacy.some(l => !byId.has(l.id))) throw Error('Catalogus wijkt af');
const chapters = analysis ? await read(analysis) : [];
const data = course ? await read(course) : null;
const evidence = data ? integrate(catalogue,chapters,data) : [];
const matrix = coverage(catalogue, manifest ? await read(manifest) : [], chapters, {strict:true});
if (data) {
  const { findings } = inspectLesson(data,chapters,{lesson:byId.get(data.id),matrix});
  const errors = findings.filter(f=>f.severity==='error');
  if (errors.length) throw Error(errors.map(f=>f.code+' · '+f.target+' · '+f.detail).join('\n'));
}
console.log(JSON.stringify({
  lessons:catalogue.length, questions:catalogue.reduce((n,l) => n + l.questions.length, 0),
  pilot:romanPilot().map(l => {
    const {segments, ...details} = byId.get(l.id);
    return {...l,...details,segments:segments.map(({id,heading})=>({id,heading}))};
  }), evidence, ...matrix,
}, null, 2));
