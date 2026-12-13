import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, score, select, assessment, points, nextReview, day, activeDays } from '../../v2/paideia/course.mjs';
import { integrate } from '../../v2/paideia/integrate.mjs';
import { coverage } from '../../v2/coverage.mjs';
import { sampleLesson } from './sample-course.mjs';

test('Ontbrekende bron, los doel, onveilig protocol en ontbrekende variant worden afgewezen',()=>{
  for (const change of [
    d=>d.units[0].paragraphs[0].refs.push('missing'),d=>d.questions.pop(),
    d=>d.sources[0].url='javascript:alert(1)',d=>d.questions[1].id='a',
    d=>d.units[0].goal='x',d=>d.questions[2].criteria=[],d=>d.questions[0].explain=[],
    d=>d.sources[0].pages='iv',d=>d.timeline=[['1','t','x']],
  ]) {
    const {catalogue,chapters,data}=sampleLesson();change(data);
    assert.throws(()=>integrate(catalogue,chapters,data));
  }
});
test('Alleen een complete zelfbeoordeling levert een open score, exacte correctie voor gesloten antwoorden',()=>{
  const [a,b,c]=validate(sampleLesson().data).questions;
  assert.equal(score(a,0),1);assert.equal(score(a,1),0);
  assert.throws(()=>score(a,'0'));
  assert.equal(score(b,['X','Y']),1);assert.equal(score(b,['Y','X']),0);
  assert.throws(()=>score(b,['X','X']));
  assert.throws(()=>score(c,c.model));assert.throws(()=>score(c,' ',[2,2]));
  assert.throws(()=>score(c,c.model,[2,3]));
  assert.equal(score(c,'Andere redenering',[1,2]),3);assert.equal(points(c),4);
});
test('Eindtoets omvat elke component en varieert zonder eerdere pogingen te veranderen',()=>{
  const {data}=sampleLesson();
  const next=structuredClone(data.units[0]);next.id='z';data.units.push(next);
  data.questions.push(...data.questions.map(q=>({...q,unit:'z',id:q.id+'z'})));
  data.questions.push({...data.questions[2],id:'d'});
  validate(data);
  const a=assessment(data,[]);
  assert.deepEqual(a.map(q=>q.unit),['u','z']);
  const history=[{unit:'u',question:'c',version:'1',time:1,level:4,earned:2,max:4}];
  assert.equal(assessment(data,history)[0].id,'d');
  assert.equal(select(data.questions.slice(0,2),[]).id,'a');
  assert.equal(nextReview(history,'u'),day+1);
  assert.equal(nextReview(history,'z'),0);
  assert.equal(activeDays([...history,{read:true,time:2}]),1);
  assert.equal(history.length,1);
});
test('Privématrix bindt auteur, locatie, component en opgave aan een revisie',()=>{
  function build(label){
    const {data,catalogue,chapters,documents}=sampleLesson();
    data.questions[2].model=label;
    const evidence=integrate(catalogue,chapters,data);
    assert.equal(evidence.length,2);
    assert.equal(evidence[0].component,'u');
    const matrix=coverage(catalogue,documents,chapters,{strict:true});
    assert.equal(matrix.rows[0].stage,'integrated');
    assert.deepEqual(matrix.rows[0].questions,['a','b','c']);
    return matrix.rows[0].revision;
  }
  assert.notEqual(build('model'),build('revisie'));
});
test('Het zelfstandige pakket schermt lesdata af van HTML en bevat geen register of index',()=>{
  const folder=mkdtempSync(join(tmpdir(),'paideia-'));
  try {
    const {data}=sampleLesson();
    data.title='</script><script>leak()</script>';
    writeFileSync(join(folder,'les.private.json'),JSON.stringify(data));
    writeFileSync(join(folder,'register.json'),'secret-value');
    execFileSync(process.execPath,[fileURLToPath(new URL('./package.mjs',import.meta.url)),folder]);
    const html=readFileSync(join(folder,'paideia.private.html'),'utf8');
    assert(!html.includes(data.title) && !html.includes('secret-value'));
    assert.equal(JSON.parse(html.match(/application\/json">(.+?)<\/script>/)[1]).title,data.title);
  } finally {rmSync(folder,{recursive:true,force:true});}
});

test('Schema 2 geeft bij een nieuwe toets voorrang aan minder getoetste doelen',()=>{
  const {data}=sampleLesson();
  data.schemaVersion=2;
  data.units[0].components=[{id:'a'},{id:'b'}];
  for(const q of data.questions) Object.assign(q,{component:'a',operation:'test'});
  data.questions.push({...data.questions[2],id:'d',component:'b'});
  const history=[{unit:'u',level:4,component:'a',exam:123,earned:1,max:2}];
  assert.equal(assessment(validate(data),history)[0].component,'b');
  data.questions[3].component='orphan';
  assert.throws(()=>validate(data),/vraagdoel/);
});
