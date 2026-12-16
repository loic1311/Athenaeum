import {score,points} from './course.mjs';

// The daily page and each reader must share the same origin-wide lock.
export function studyWrite(profile,run) {
  let locks;
  try { locks=globalThis.navigator?.locks } catch {}
  if(!locks)return run();
  return locks.request('athenaeum-study/'+encodeURIComponent(profile),run);
}
export function progressKey(course,profile) {
  if(!profile)throw Error('Profiel ontbreekt');
  return 'athenaeum/paideia/local/'+course.id+'/'+course.version+'/'+
    (profile==='lokaal'?'':'profiel/'+encodeURIComponent(profile)+'/');
}
export function eventId(){
  if(globalThis.crypto.randomUUID)return crypto.randomUUID();
  return [...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
}
export function attemptEvent(course,profile,q,answer,{ratings,hint=false,studied=false,exam=null,time=Date.now(),id=eventId()}={}){
  if(!profile||!!q.exam!==(exam!==null))throw Error('Verkeerd profiel of vraagtype');
  const self=!(q.sequence||q.options);
  return {eid:id,profile,lesson:course.id,release:course.version,time,question:q.id,
    version:q.version,unit:q.unit,component:q.component,level:q.level,family:q.family,
    skills:(q.knows||[]).map(k=>[k,course.knowledge.find(x=>x.id===k).version]),
    answer,ratings:self?ratings:undefined,hint,studied,earned:score(q,answer,ratings),max:points(q),self,exam};
}
// Compare the original evidence, not import provenance or derived totals.
function fingerprint(a){
  if(a.read)return JSON.stringify(['read',a.time,a.unit]);
  return JSON.stringify([a.time,a.question,a.version,a.answer,a.ratings??null,a.exam??null,!!a.hint,a.studied!==false||a.hint==null]);
}
export function transferAttempts(course,payload,profile,history,allowLegacy=false) {
  if(!profile||payload?.id!==course.id||!Array.isArray(payload.events)||
    (!payload.profile?!allowLegacy:payload.profile!==profile)||!payload.version)
    throw Error('Verkeerd profiel, bestandsformaat of les');
  const bank=new Map(course.questions.map(q=>[q.id,q]));
  const known=new Map(),legacy=new Set(),prints=new Set();
  for(const a of history){
    const fp=fingerprint(a);
    if(a.eid)known.set(a.eid,fp);else legacy.add(fp);
    prints.add(fp);
  }
  const added=[];
  let skipped=0,conflicts=0;
  for(const a of payload.events){
    if(a?.read===true&&!a.question){
      if(a.profile!==profile||a.lesson!==course.id||a.release!==payload.version||
          (payload.version!==course.version&&!course.readCompatible?.[payload.version]?.includes(a.unit))||
          !course.units.some(u=>u.id===a.unit)||!Number.isSafeInteger(a.time)||a.time<0||a.time>Date.now()||
          typeof a.eid!=='string'||!/^[-a-zA-Z0-9]{1,90}$/.test(a.eid)){skipped++;continue}
      const record={eid:a.eid,lesson:course.id,profile,release:course.version,time:a.time,read:true,unit:a.unit};
      const fp=fingerprint(record);
      if(known.has(a.eid)){if(known.get(a.eid)!==fp)conflicts++;skipped++;continue}
      known.set(a.eid,fp);added.push(record);continue;
    }
    const q=bank.get(a?.question);
    if(!q||q.version!==a.version||q.unit!==a.unit||a.component!==q.component||
      q.level!==a.level||!Number.isSafeInteger(a.time)||a.time<0||a.time>Date.now()||
      (payload.version!==course.version&&!course.compatible?.[payload.version]?.includes(q.id))||
      !(a.exam==null||Number.isSafeInteger(a.exam))||(a.hint!=null&&typeof a.hint!=='boolean')||
      (a.studied!=null&&typeof a.studied!=='boolean')||
      (a.profile!=null&&a.profile!==profile)||(a.lesson!=null&&a.lesson!==course.id)||
      (a.release!=null&&a.release!==payload.version)||
      (a.eid!=null&&(typeof a.eid!=='string'||!/^[-a-zA-Z0-9]{1,90}$/.test(a.eid)))){
      skipped++;continue;
    }
    const fp=fingerprint(a);
    if(a.eid&&known.has(a.eid)){
      if(known.get(a.eid)!==fp)conflicts++;
      skipped++;continue;
    }
    if((a.eid?legacy:prints).has(fp)){skipped++;continue}
    let record;
    try{
      record=attemptEvent(course,profile,q,a.answer,{ratings:a.ratings,hint:!!a.hint,studied:a.studied!==false||a.hint==null,
        exam:a.exam??null,time:a.time,id:a.eid||eventId()});
    }catch{skipped++;continue}
    if(a.earned!==record.earned||a.max!==record.max||a.self!==record.self||
      (a.skills&&JSON.stringify(a.skills)!==JSON.stringify(record.skills))){
      skipped++;continue;
    }
    known.set(record.eid,fp);prints.add(fp);
    if(!a.eid)legacy.add(fp);
    added.push({...record,from:payload.version});
  }
  return {events:[...history,...added].sort((a,b)=>a.time-b.time),added:added.length,skipped,conflicts};
}
