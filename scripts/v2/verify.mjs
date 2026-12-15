import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { buildings, paths, legacyCatalogue, romanPilot, readingProgress } from '../../v2/catalog.mjs';
import { coverage } from '../../v2/coverage.mjs';

test('Zeven gebouwen en zeven richtaantallen, alle bestaande lessen blijven bereikbaar', () => {
  assert.deepEqual(buildings,['Paideia','Lingua','Bibliotheca','Encyclopaedia','Traditio','Examens','Overige']);
  assert.deepEqual(paths.map(x => x.target),[10,20,25,25,25,25,25]);
  const list = legacyCatalogue();
  assert.ok(list.length >= 612);
  assert.equal(new Set(list.map(x => x.id)).size, list.length);
  assert.ok(list.filter(l => l.track === 'roman').length >= 102);
  list[0].id = 'changed';
  assert.notEqual(legacyCatalogue()[0].id, 'changed');
});

test('De werkelijke leesreeks en alle vraagsets laden zonder impliciete validatie', () => {
  const script = fileURLToPath(new URL('./audit.mjs',import.meta.url));
  const result = JSON.parse(execFileSync(process.execPath,[script],{maxBuffer:Infinity}));
  assert.equal(result.lessons, result.unlinkedLessons.length);
  assert.equal(result.rows.length,0);
  assert.ok(result.questions >= 5691);
  assert.deepEqual(result.pilot.map(p => p.id),romanPilot().map(p => p.id));
  assert.ok(result.pilot.length >= 9 && result.pilot.every(l => l.questions.length));
});

test('Recente lectuur vervalt na dertig dagen zonder profielvermenging of verlies', () => {
  const day = 86400000, now = Date.UTC(2026,1,1,12);
  const event = (profile,at,lesson) => ({profile,at,kind:'prefs',data:{name:'history-read',value:true,lesson}});
  const records = [event('a',now-30*day,'old'),event('b',now,'old'),event('a',now+1,'future'),
    event('a',now-30*day+1,'new'),event('a',now-31*day,'new'),
    {profile:'a',kind:'draft',data:{daily:{cursor:1,stages:[{id:'read'}],readAt:now,units:[{id:'hodie'}]}}}];
  const saved = structuredClone(records);
  const {latest, days} = readingProgress(records,'a',now);
  assert.equal(latest.size,3);
  assert.equal(latest.get('old').recent,false);
  assert.equal(latest.get('new').recent,true);
  assert.equal(latest.get('hodie').recent,true);
  assert.equal(days.size,3);
  assert.deepEqual(records,saved);
});

const catalogue = [{id:'lesson',questions:[{id:'q'}]},{id:'other',questions:[]}];
const doc = {sha256:'a'.repeat(64),state:'extracted',pages:5};
const link = {lesson:'lesson',segment:'S1',questions:['q']};
const claim = {id:'C1',concept:'test',statement:'test',evidence:'fixture',printedPages:'iii',pdfPage:4,links:[link]};
const chapter = {id:'H1',sha256:doc.sha256,title:'test',author:'fixture',edition:'test',year:2000,claims:[claim]};
const matrix = (patch, document = doc) => coverage(catalogue,[document],[{...chapter,claims:[{...claim,...patch}]}]);

test('Extractie, analyse, integratie, revisie en beoordeling blijven afzonderlijk', () => {
  assert.equal(coverage(catalogue,[doc],[]).rows[0].stage,'open');
  assert.equal(matrix({links:[]}).rows[0].stage,'analysed');
  assert.equal(matrix({}).rows[0].stage,'integrated');
  assert.deepEqual(matrix({}).unlinkedLessons,['other']);
  for (const accepted of [true,false]) {
    const review = {reviewer:'test',date:'2026-12-13',rationale:'fixture',accepted};
    const row = matrix({links:[{...link,review}]}).rows[0];
    assert.equal(row.stage, accepted ? 'validated' : 'revision');
    assert.equal(row.printedPages,'iii');
  }
});

test('Geen losse koppelingen, dubbelzinnige sleutels of verzonnen paginering', () => {
  for (const patch of [{pdfPage:6},{printedPages:''},{links:[{...link,lesson:'other'}]},
    {links:[{...link,lesson:'missing'}]},{links:[{...link,review:{accepted:true}}]}]) {
    assert.throws(() => matrix(patch));
  }
  assert.throws(() => matrix({}, {...doc,state:'check'}));
  assert.throws(() => coverage(catalogue,[doc],[chapter,chapter]));
  assert.throws(() => coverage(catalogue,[],[chapter]));
});
