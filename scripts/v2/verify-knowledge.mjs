import test from 'node:test';
import assert from 'node:assert/strict';
import {checkCollection,checkKnowledge} from '../../v2/paideia/knowledge.mjs';
import {sampleLesson} from './sample-course.mjs';
function fixture(){
  const {data,chapters}=sampleLesson();
  data.schemaVersion=3;
  data.scope={discipline:'languages',path:'it',period:'now',themes:['travel'],
    facets:{language:'it',stage:'A1',skill:'listen'}};
  const u=data.units[0];
  u.paragraphs[0].id='p';
  u.components=[{id:'g',paragraphs:[1]}];
  data.questions.push({...data.questions[2],id:'d',level:3});
  for(const q of data.questions)Object.assign(q,{prompt:q.id,family:'syntax',knows:['k','j'],variant:q.id,component:'g'});
  data.knowledge=['k','j'].map(id=>({id,version:'1',kind:'form',description:'D',requires:[],goals:['g'],refs:['r'],paragraphs:['p']}));
  return {data,chapters};
}
test('Eén vraag telt eenmaal in de bank en bij elk getoetst concept',()=>{
  const {data,chapters}=fixture();
  const report=checkKnowledge(data,chapters);
  assert.deepEqual(report.findings.map(f=>f.code),['missing-levels']);
  assert.equal(report.didactic,true);
  assert.equal(report.complete,false);
  assert.deepEqual(report.rows.map(r=>r.unique),[4,4]);
  assert.deepEqual(checkCollection([data]),{conceptVersions:2,questions:4});
  const other=structuredClone(data);
  other.id='other'; other.knowledge[0].description='Veranderd';
  assert.throws(()=>checkCollection([data,other]),/definitie/);
});
test('Een verwisselde antwoordvolgorde maakt geen nieuwe variant. Onvolledigheid blokkeert vrijgave',()=>{
  const {data,chapters}=fixture();
  const first=data.questions[0];
  data.questions[3]={...first,id:'z',exam:true,options:first.options.toReversed(),answer:1};
  data.complete=true;
  const r=checkKnowledge(data,chapters);
  assert.equal(r.rows[0].variants,3);
  assert.equal(r.complete,false);
  for(const code of ['duplicate-prompt','exam-leak','premature-completion','toepassing','variatie'])
    assert(r.findings.some(f=>f.code===code),code);
});
test('Een nieuwe bewijslezing of vraagrevisie ontkoppelt de eerdere beoordeling',()=>{
  const {data,chapters}=fixture();
  const report=()=>checkKnowledge(data,chapters);
  data.reviews=[{revision:report().revision,accepted:true,kind:'ai',reviewer:'test',date:'2026-12-13',rationale:'test'}];
  assert(report().ai && !report().human);
  chapters[0].claims[0].evidence+='!';
  assert(!report().ai);
  data.reviews[0].revision=report().revision;
  data.questions[0].model+='!';
  assert(!report().ai);
});
test('Geen onbevraagde component, verweesde bron of cyclus wegmiddelen',()=>{
  const {data,chapters}=fixture();
  data.knowledge[0].refs=['x'];
  data.knowledge[0].requires=['j'];
  data.knowledge[1].requires=['k'];
  for(const q of data.questions)q.knows=['j'];
  const r=checkKnowledge(data,chapters);
  for(const code of ['cycle','unsupported','onbevraagd'])assert(r.findings.some(f=>f.code===code));
  assert.equal(r.technical,false);
});

import {transferAttempts} from '../../v2/paideia/progress.mjs';
test('Twee lokale profielen, dubbele import, oude versie, onjuiste score en onderbroken toets',()=>{
  const {data}=fixture();
  const a={question:'a',unit:'u',time:20,component:'g',version:'1',level:1,answer:0,earned:1,max:1,self:false};
  const source={profile:'one',id:data.id,version:'old',events:[a,{...a,time:21,earned:0},{...a,time:22,version:'0'}],attempt:{},drafts:{}};
  assert.throws(()=>transferAttempts(data,source,'two',[]));
  assert.equal(transferAttempts(data,source,'one',[]).added,0);
  data.compatible={old:['a']};
  const plan=transferAttempts(data,source,'one',[]);
  assert.equal(plan.added,1);
  assert.equal(plan.skipped,2);
  assert.equal(plan.attempt,undefined);
  assert.equal(transferAttempts(data,source,'one',plan.events).added,0);
  assert.equal(source.events.length,3);
  assert.throws(()=>transferAttempts(data,{...source,profile:null},'one',[]));
});
test('Spreadcontrole detecteert een ontbrekend blad en een verschoven pdf-anker',()=>{
  const {data,chapters}=fixture();
  const chapter=chapters[0];
  const claim=chapter.claims[0];
  Object.assign(claim,{printedPages:'3–4',pdfPage:2,pdfEnd:3});
  chapter.folioMap={3:{pdf:2,kant:'rechts'},4:{pdf:3,kant:'links'}};
  const failures=()=>checkKnowledge(data,chapters).findings.filter(x=>x.severity==='error').map(x=>x.code);
  assert.deepEqual(failures(),[]);
  chapter.folioMap[4].pdf=2;
  assert(failures().includes('folio-map'));
  chapter.missingPrintedPages=[4];
  assert(failures().includes('missing-folio'));
});
