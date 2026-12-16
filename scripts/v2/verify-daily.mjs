import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sampleLesson} from './sample-course.mjs';
import {day,initialOrder} from '../../v2/paideia/course.mjs';
import {attemptEvent,transferAttempts,progressKey} from '../../v2/paideia/progress.mjs';
import {gaps,library,choose,plan,replay,streak} from '../../v2/daily/praeceptor.mjs';
import {journal,dailyKey} from '../../v2/daily/journal.mjs';
import {momentsBetween} from '../../v2/wijk/rome.mjs';

function example(name='one'){
 const {data:c}=sampleLesson();c.id=name;
 c.units[0].components=[{id:'g'}];c.units[0].paragraphs[0].id='p';
 c.units[0].paragraphs[0].text+=' '+name;
 c.knowledge=[{id:name,version:'1',requires:[],paragraphs:['p'],goals:['g']}];
 c.questions[1].level=3;
 c.questions.push({...c.questions[2],exam:false,id:'d'});
 c.questions.push({...c.questions[0],id:'e',level:3,prompt:'Afzonderlijke toepassing'},
   {...c.questions[2],id:'f',prompt:'Toets met een nieuwe bron'});
 for(const q of c.questions)Object.assign(q,{family:q.id,knows:[name],component:'g',id:name+q.id});
 c.reviews=[{revision:'abc',accepted:true}];
 c.daily={revision:'abc',version:'1',lesson:c.id,release:c.version,series:[
  {unit:'u',labels:['A','B'],parts:[{title:'T',id:'a',refs:['p'],text:'Test '+name}]}]};
 return c;
}
const c=example(),cards=library([c]),t=Date.UTC(2020,1,14,12);
const event=(n=0,days=0,response=0,opts={})=>attemptEvent(c,'user',c.questions[n],response,{time:t+days*day,...opts});
const state=(events=[],days=0,notes=[])=>replay([c],new Map([[c.id,events]]),notes,t+days*day);
const skill=(...args)=>state(...args).skills.get('one@1');
const transfer=(events,history=[],course=c)=>transferAttempts(course,{id:c.id,version:c.version,profile:'user',events},'user',history);
test('Een nieuw profiel begint bij de basis en blijft binnen de korte selectie',()=>{
 const rows=plan(cards,state(),{minutes:2});assert.equal(rows.length,1);assert.equal(rows[0].question,'onea');
 assert.deepEqual(rows,plan(cards,state(),{minutes:2}));assert.equal(plan(cards,state(),{mode:'review'}).length,0);
});
test('Openen en bekijken tellen niet als studie. Lezen is geen bewijs',()=>{
 const obs={lesson:c.id,release:c.version,skills:cards[0].skills,time:t,card:cards[0].id};
 for(const kind of ['opened','viewed','hint'])assert.equal(state([],0,[{...obs,kind}]).days.length,0);
 const k=skill([],0,[{...obs,kind:'read'}]);assert(k.intro&&!k.mastered&&!k.independent);
});
test('Terugkerende fouten verkorten het interval en leiden tot een andere variant',()=>{
 const a=event(0,0,1),s=state([a]);assert.equal(s.weak.length,1);assert.equal(s.weak[0].due,t+day);
 assert.equal(choose(cards[0],s).id,'oneb');assert.equal(skill([a,event(0,1,1)],1).due,t+1.25*day);
});
test('Een fout in toepassing blijft zichtbaar naast een correct feit',()=>{
 const s=skill([event(),event(1,1,['Y','X'])],1);assert.equal(s.independent,1);assert(s.weak&&!s.mastered);
});
test('Zelfbeoordeling, toets en hulp leveren geen zelfstandig succes',()=>{
 const list=[event(3,0,'A',{ratings:[2,2]}),event(2,1,'B',{ratings:[2,2],exam:t}),event(0,2,0,{hint:true})];
 const s=state(list,2);assert.equal(s.exams.length,1);assert.equal(s.attempts.length,2);
 const k=skill(list,2);assert.equal(k.independent,0);assert.equal(k.self,1);assert(!k.mastered);
});
test('Drie gespreide prestaties uit verschillende families inclusief toepassing',()=>{
 const list=[event(),event(1,1,['X','Y']),event(4,4)];
 assert.equal(skill(list,4).delayed.length,2);
 assert(!skill([event(),event(1,1,['X','Y']),event(0,4)],4).mastered);
 assert.equal(skill(list,4).due,t+11*day);assert(skill(list,4).mastered);
 assert(!skill([event(),event(0,1),event(0,4)],4).mastered);
 assert(!skill([event(),event(1,0,['X','Y']),event()],0).mastered);
 assert.equal(state(list,120).due.length,1);assert.equal(skill(list,120).independent,3);
});
test('Twee keer dezelfde ID levert één bewijs. Gelijktijdige verschillende pogingen blijven bestaan',()=>{
 const a=event(),b=event();assert.notEqual(a.eid,b.eid);
 assert.equal(transfer([a,b,a]).added,2);assert.equal(skill([a,b,a]).count,2);
 assert.equal(transfer([{...event(0,0,1),eid:a.eid}],[a]).conflicts,1);
});
test('Historische overdracht bewaart de oude poging, weigert gewijzigde sleutel en examenomleiding',()=>{
 const {eid,...old}=event();assert.equal(transfer([old,old]).added,1);assert.equal(transfer([old],[event()]).added,0);
 const other=example();other.questions[0].version='2';assert.equal(transfer([event()],[],other).added,0);
 assert.equal(transfer([{...event(2,0,'A',{ratings:[1,1],exam:t}),exam:null}]).added,0);
 assert.equal(transfer([{...event(),profile:'guest'}]).added,0);
});
test('Bij gewijzigde versie van een component vervalt oud bewijs',()=>{
 const next=example();next.knowledge[0].version='2';
 assert.equal(transfer([event()],[],next).added,0);
 assert.equal(replay([next],new Map([[c.id,[event()]]]),[],t).attempts.length,0);
});
test('Alleen oefenbank, ook bij de open opdracht en gemengde vakken',()=>{
 const other=example('other');other.scope={discipline:'languages'};
 const set=library([c,other]),s=replay([c,other],new Map(),[],t);
 assert.equal(plan(set,s,{minutes:5,focus:'other'})[0].question,'othera');
 assert.deepEqual(set.map(x=>choose(x,s,true).id),['oned','otherd']);
 assert(!set.flatMap(x=>x.pool).some(q=>q.exam));
});
test('Controle stopt dubbele kaarten, verweesde bronnen, doelen en verouderde claims',()=>{
 for(const change of [d=>d.daily.series.push(d.daily.series[0]),d=>d.daily.revision='old',
  d=>d.sources=[],d=>d.knowledge=[],d=>d.daily.release='0',d=>d.daily.version='',d=>d.daily.series[0].unit='none']){
   const data=example();change(data);assert.throws(()=>library([data]));
 }
});
test('Herhalingsintervallen en studieactiviteit blijven controleerbaar',()=>{
 for(const invalid of [[],[1,0],[2,2],[2,1],[1,NaN]])assert.throws(()=>replay([],new Map(),[],t,invalid));
 assert.deepEqual(gaps,[1,3,7,14,30,90]);assert.equal(streak([t,t,t-day],t),2);assert.equal(streak([t],t+30*day),0);
});
test('Offline onderbreking, herstel, profielscheiding en incrementele overdracht',()=>{
 const data=new Map();globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 const open=(name='user')=>journal(name,[c],cards);
 const db=open();db.observe('marked',cards[0]);db.append(c,event());db.saved.add(cards[0].id);db.save();
 db.hold({index:0,profile:'user',phase:'read',token:'id',items:plan(cards,state())});assert(open().current());
 assert.equal(open('guest').current(),null);assert.equal(open('guest').logs().get(c.id).length,0);
 const backup=db.backup();assert.throws(()=>open('guest').restore(backup,true));
 assert.equal(db.backup(backup.courses[0].events.map(a=>a.eid)).courses[0].events.length,0);
 data.clear();const dest=open();assert.equal(dest.restore(backup,true).added,2);assert.equal(dest.restore(backup,true).added,0);
 assert(dest.saved.has(cards[0].id));
 data.set(progressKey(c,'user')+'events','{');dest.logs();assert(dest.fault);
 dest.append(c,event());assert.equal(data.get(progressKey(c,'user')+'events'),'{');
 data.set(dailyKey('guest')+'/run','{"index":0}');assert.equal(open('guest').current(),null);
 delete globalThis.localStorage;
});
test('Kaartmomenten blijven discreet en chronologisch begrensd',()=>{
 assert.deepEqual(momentsBetween('rome',-100,10).map(m=>m.year),[-60]);
 assert.equal(momentsBetween('rome',-59,-58).length,0);assert.equal(momentsBetween('rome',117,201).length,2);
});
test('Grote synthetische bank met 10.000 opgaven en 50.000 pogingen',()=>{
 const big=example();const e=event();
 big.questions=Array.from({length:10000},(_,i)=>({...c.questions[0],id:'v'+i}));
 const log=Array.from({length:50000},(_,i)=>({...e,eid:'e'+i,question:'v'+(i%10000),time:t+i}));
 const begin=performance.now();const s=replay([big],new Map([[big.id,log]]),[],t+day);
 assert.equal(s.attempts.length,50000);assert.equal(s.uses.size,10000);
 assert.equal(plan(library([big]),s).length,1);
 console.log('synthetic replay and selection ms',Math.round(performance.now()-begin));
});

test('Ontbrekende toetsvariant blokkeert promotie ondanks drie zelfstandige prestaties',()=>{
 const d=example();d.questions.pop();
 const k=replay([d],new Map([[d.id,[event(),event(1,1,['X','Y']),event(4,4)]]]),[],t+4*day).skills.get('one@1');
 assert.equal(k.success,3);assert(!k.eligible&&!k.mastered);
});
test('Geen retentiebewijs door lezen, combinatie, directe herkansing of onbekende hulpstatus',()=>{
 const note={lesson:c.id,release:c.version,skills:cards[0].skills,time:t+day,card:cards[0].id,kind:'read'};
 const list=[event(),event(1,1,['X','Y']),event(4,4)];
 assert(!skill(list,4,[note]).mastered);
 assert(!skill([event(0,0,0,{studied:true}),...list.slice(1)],4).mastered);
 const {studied,...legacy}=event();
 assert(!skill([legacy,...list.slice(1)],4).mastered);
 const k=skill([event(0,0,1),event(0,0,1),event(4,0)],0);
 assert.equal(k.independent,0);assert.equal([...k.mistakes.values()][0].count,2);
 const d=example();d.knowledge.push({...d.knowledge[0],id:'second'});
 d.questions[0].knows.push('second');
 const s=replay([d],new Map([[d.id,[attemptEvent(d,'user',d.questions[0],0,{time:t})]]]),[],t);
 for(const x of s.skills.values()){assert.equal(x.links,1);assert.equal(x.success,0)}
});
test('Leesmarkeringen blijven gescheiden van pogingen en conflicten blokkeren samenvoeging',()=>{
 const read={read:true,time:t,eid:'one-read',unit:'u',profile:'user',lesson:c.id,release:c.version};
 const r=transfer([read,read]);assert.equal(r.added,1);
 assert.equal(transfer([{...read,time:t+10}],r.events).conflicts,1);
 assert.equal(transfer([{...read,unit:'bad'}]).added,0);
 assert.equal(skill([read]).count,0);assert(skill([read]).intro);
});
test('Een ordening start niet altijd met dezelfde verschuiving en verandert de sleutel niet',()=>{
 const order=['a','b','c','d'],out=new Set();
 for(const x of [0,.31,.52,.76,.98]){
   const v=initialOrder(order,()=>x);assert.notDeepEqual(v,order);out.add(v.join());
   assert.deepEqual(v.toSorted(),order);
 }
 assert(out.size>=3);
});
test('Gelijktijdige pogingen zijn activiteit ongeacht de volgorde van de identificatiecodes',()=>{
 for(const [first,second] of [['a','z'],['z','a']]){
   const k=skill([event(0,0,0,{id:first}),event(1,0,['Y','X'],{id:second})],0);
   assert.equal(k.count,2);assert.equal(k.independent,0);assert.equal(k.errors,1);assert(k.weak);
   const other=skill([event(),event(0,2,0,{id:first}),event(1,2,['X','Y'],{id:second})],2);
   assert.equal(other.success,1);assert.equal(other.delayed.length,0);
 }
 const {hint,...unknown}=event();
 assert.equal(skill([unknown]).independent,0);
 assert.equal(skill(transfer([unknown]).events).independent,0);
});
test('Fout op de tweede opslagstap herstelt de bestaande pogingen en bladwijzers',()=>{
 const data=new Map(),storage=globalThis.localStorage;
 let counter=0;
 try{
   globalThis.localStorage={getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k),setItem:(k,v)=>{
     if(++counter===2)throw Error('quota');
     data.set(k,v);
   }};
   const db=journal('quota',[c],cards);
   const payload=db.backup();payload.saved.push(cards[0].id);payload.courses[0].events=[{...event(),profile:'quota'}];
   data.set(progressKey(c,'quota')+'events',JSON.stringify([{...event(0,1),profile:'quota'}]));
   const previous=[...data];
   assert.throws(()=>db.restore(payload,true),/behouden/);
   assert.deepEqual([...data],previous);assert.equal(db.saved.size,0);assert(db.fault);
 }finally{if(storage)globalThis.localStorage=storage;else delete globalThis.localStorage}
});
test('Grote tweelessenimport herstelt alle vier schrijffasen en voegt een herimport maar eenmaal toe',()=>{
 const old=globalThis.localStorage;
 const courses=[example('large-one'),example('large-two')],profile='large-fixture';
 const catalog=library(courses),store=new Map();
 let faultAt=0,writes=0;
 const open=()=>journal(profile,courses,catalog);
 try{
   globalThis.localStorage={getItem:k=>store.get(k)??null,removeItem:k=>store.delete(k),setItem:(k,v)=>{
     if(++writes===faultAt)throw Error('quota');
     store.set(k,v);
   }};
   const payload=open().backup();
   payload.saved=[catalog[0].id];
   for(const [j,course] of courses.entries()){
     const make=i=>attemptEvent(course,profile,course.questions[0],0,{time:t+i,id:'trial-'+j+'-'+i});
     store.set(progressKey(course,profile)+'events',JSON.stringify([make(0)]));
     payload.courses[j].events=Array.from({length:6000},(_,i)=>make(i+1));
   }
   const before=[...store];
   assert(JSON.stringify(payload).length>3000000);
   for(faultAt=1;faultAt<=4;faultAt++){
     writes=0;const db=open();
     assert.throws(()=>db.restore(payload,true),/behouden/);
     assert.deepEqual([...store],before);assert(!db.saved.size);
   }
   faultAt=0;
   assert.equal(open().restore(payload,true).added,12000);
   assert.equal(open().restore(payload,true).added,0);
   const reloaded=open().backup();assert.equal(reloaded.saved.length,1);
   for(const {events} of reloaded.courses)assert.equal(events.length,6001);
   payload.courses[0].events[0].time++;
   const snapshot=[...store];assert.equal(open().restore(payload,true).conflicts,1);
   assert.deepEqual([...store],snapshot);
 }finally{if(old)globalThis.localStorage=old;else delete globalThis.localStorage}
});
