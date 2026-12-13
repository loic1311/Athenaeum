import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectLesson } from '../../v2/paideia/quality.mjs';
import { integrate } from '../../v2/paideia/integrate.mjs';
import { coverage } from '../../v2/coverage.mjs';
import { sampleLesson } from './sample-course.mjs';

function fixture() {
  const {data,chapters,catalogue,documents}=sampleLesson();
  const chapter=chapters[0];
  data.sources[0].pages=chapter.claims[0].printedPages='2';
  chapter.printedPages='1–2';
  data.sources[1].author='Auteur';
  data.sources[1].year=2010;
  data.sources[1].pages='70';
  data.questions[0].prompt='Kies het juiste begrip';
  data.questions[1].prompt='Zet de twee gebeurtenissen in de juiste volgorde';
  data.questions[2].prompt='Vergelijk het bronnenmateriaal';
  return {data,chapters,catalogue,documents};
}

test('Controle bundelt tekortkomingen in relaties, bronnen, rubrics, variatie en bewijs',()=>{
  const {data,chapters,catalogue}=fixture();
  const u=data.units[0];
  u.goal='verkeerd';
  u.paragraphs[0].refs.push('fout');
  u.paragraphs.push({text:'Geen bron'});
  data.questions[0].model='';
  data.questions[2].criteria=[];
  data.questions[2].unit='losstaand';
  data.sources[0].author='';
  data.sources[0].pdf=1;
  data.sources[0].pages='3';
  data.sources[1].year=0;
  chapters[0].claims[0].evidence='';
  const report=inspectLesson(data,chapters,{lesson:catalogue[0]});
  const codes=new Set(report.findings.map(f=>f.code));
  for (const code of ['missing-goal-link','bad-reference','missing-evidence','missing-model','missing-rubric',
    'missing-component-link','missing-bibliography-field','source-mismatch','page-offset','printed-out-of-range',
    'insufficient-variants']) assert(codes.has(code),code);
});

test('Ontbrekende, dubbele of verouderde koppelingen kunnen geen validatie opleveren',()=>{
  const {data,chapters,catalogue,documents}=fixture();
  integrate(catalogue,chapters,data);
  const matrix=coverage(catalogue,documents,chapters,{strict:true});
  assert.equal(inspectLesson(data,chapters,{matrix}).counts.errors,0);
  assert(inspectLesson(data,chapters,{matrix:{rows:[]}}).findings.some(f=>f.code==='coverage-mismatch'));
  assert(inspectLesson(data,chapters,{matrix:{rows:[...matrix.rows,...matrix.rows]}}).findings.some(f=>f.code==='duplicate-coverage-link'));
  const r=matrix.rows[0];
  r.stage='validated';
  const claim=chapters[0].claims[0];
  const review={reviewer:'Vaklezer',date:'2026-12-13',rationale:'Gecontroleerde proef',accepted:true,revision:r.revision};
  claim.links[0].review=review;
  assert(inspectLesson(data,chapters,{matrix}).findings.some(f=>f.code==='unsupported-validation'));
  review.kind='human-independent';
  assert.equal(inspectLesson(data,chapters,{matrix}).counts.errors,0);
  review.revision='oude versie';
  assert(inspectLesson(data,chapters,{matrix}).findings.some(f=>f.code==='unverified-review'));
  data.status='validated';
  assert(inspectLesson(data,chapters,{matrix}).findings.some(f=>f.code==='unsupported-validation' && f.target==='lesson'));
});

test('Normalisatie detecteert duplicaten en sterke woordoverlap zonder gelijkwaardigheid te veronderstellen',()=>{
  const {data,chapters}=fixture();
  data.questions[0].prompt='Vergelijk de uiteenlopende interpretaties in beide verklaringen van dezelfde politieke gebeurtenis.';
  data.questions[1].prompt=data.questions[0].prompt.toUpperCase()+'!';
  data.questions[2].prompt=data.questions[0].prompt+' Onderbouw.';
  const report=inspectLesson(data,chapters);
  assert(report.findings.some(f=>f.code==='duplicate-question' && f.other==='a'));
  assert(report.findings.some(f=>f.code==='overlapping-question' && f.other==='a'));
  assert(report.findings.some(f=>f.code==='insufficient-variants'));
});

test('Schema 2 controleert per leerdoel de bewerking, het bewijs en de variatie',()=>{
  const {data,chapters}=fixture();
  data.schemaVersion=2;
  const u=data.units[0];
  u.components=[{id:'one',objective:'Begrip toepassen',paragraphs:[1]}];
  for (const q of data.questions) Object.assign(q,{component:'one',operation:q.id});
  const audit=()=>inspectLesson(data,chapters);
  assert.equal(audit().counts.errors,0);
  assert.equal(audit().objectives[0].practice,2);
  data.sources[0].pdfEnd=3;
  assert.ok(audit().findings.some(f=>f.code==='page-end'));
  data.questions[1].operation='a';
  data.questions[2].component='unknown';
  u.components.push({id:'two',objective:'Tweede',paragraphs:[99],validated:true});
  const codes=audit().findings.map(f=>f.code);
  for (const code of ['unsupported-validation','semantic-overlap','question-objective','objective-coverage','objective-evidence'])
    assert.ok(codes.includes(code),code);
});
