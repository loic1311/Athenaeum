import {progressKey,transferAttempts,eventId} from '../paideia/progress.mjs';
const volatile=new Map();
export const dailyKey=profile=>'athenaeum/v2/daily/'+encodeURIComponent(profile);
export function dailyRead(key,alt,fail=()=>{}){
  if(volatile.has(key)){fail();return volatile.get(key)}
  try{return JSON.parse(localStorage.getItem(key))??alt}catch{fail();return alt}
}
export function journal(profile,courses,cards){
  const base=dailyKey(profile),allowed=new Map(cards.map(x=>[x.id,x]));
  let fault=false;
  const damaged=new Set();
  function get(key,alt){
    const value=dailyRead(key,alt,()=>{fault=true;damaged.add(key)});
    if(typeof value!==typeof alt||Array.isArray(value)!==Array.isArray(alt)){
      fault=true;damaged.add(key);return alt;
    }
    return value;
  }
  function put(key,value){
    if(!damaged.has(key))try{
      localStorage.setItem(key,JSON.stringify(value));volatile.delete(key);return;
    }catch{fault=true}
    volatile.set(key,value);
  }
  const key=c=>progressKey(c,profile)+'events';
  function logs(){
    return new Map(courses.map(c=>{
      const list=get(key(c),[]);
      if(list.some(a=>!a||a.profile&&a.profile!==profile||a.lesson&&a.lesson!==c.id)){
        fault=true;damaged.add(key(c));return [c.id,[]];
      }
      return [c.id,list];
    }));
  }
  function append(c,a){
    const list=logs().get(c.id);
    const result=transferAttempts(c,{id:c.id,version:c.version,profile,events:[a]},profile,list);
    if(result.added)put(key(c),result.events);
    return result;
  }
  function valid(e){
    const x=allowed.get(e?.card);
    return !!x&&e.profile===profile&&e.lesson===x.c.id&&e.release===x.c.version&&
      Number.isSafeInteger(e.time)&&e.time>0&&e.time<=Date.now()&&
      typeof e.eid==='string'&&/^[-a-zA-Z0-9]{1,90}$/.test(e.eid)&&
      ['opened','viewed','read','marked','hint'].includes(e.kind)&&
      JSON.stringify(e.skills)===JSON.stringify(x.skills);
  }
  const notes=()=>get(base+'/notes',[]).filter(valid);
  function observe(kind,x,q){
    const entry={eid:eventId(),time:Date.now(),kind,profile,lesson:x.c.id,release:x.c.version,unit:x.u.id,
      card:x.id,skills:x.skills,question:q?.id,version:q?.version,family:q?.family,level:q?.level};
    const history=get(base+'/notes',[]);
    if(valid(entry))put(base+'/notes',[...history,entry]);
  }
  const config=get(base,{});
  const saved=new Set((Array.isArray(config.saved)?config.saved:[]).filter(s=>typeof s==='string'));
  const prefs={minutes:[2,5,10,15,30,45].includes(config.minutes)?config.minutes:5,
    focus:courses.find(c=>c.id===config.focus)?.id||'',review:[0,25,50,75,100].includes(config.review)?config.review:50,
    priority:!!config.priority,start:!!config.start,done:typeof config.done==='string'?config.done:''};
  function save(){put(base,{...prefs,saved:[...saved]})}
  function current(){
    const r=get(base+'/run',{});
    if(!Array.isArray(r.items)||!r.items.length||!['read','quiz','result'].includes(r.phase)||
       typeof r.token!=='string'||!/^[-a-zA-Z0-9]{1,90}$/.test(r.token)||!Number.isInteger(r.index)||r.index<0||r.index>=r.items.length||
       r.profile!==profile||!r.items.every(v=>Number.isFinite(v?.seconds)&&v.seconds>0&&(!v.missing||Array.isArray(v.missing))&&
         allowed.get(v.id)?.pool.some(q=>q.id===v.question&&q.version===v.version&&(q.options||q.sequence))))return null;
    const item=r.items[r.index],q=allowed.get(item.id).pool.find(q=>q.id===item.question);
    if(r.order&&(!Array.isArray(r.order)||!q.sequence||r.order.length!==q.sequence.length||
      new Set(r.order).size!==r.order.length||r.order.some(v=>!q.sequence.includes(v))))return null;
    return r;
  }
  const hold=run=>put(base+'/run',run||{});
  // Use an ID set, not a wall-clock watermark. Offline events can arrive out of order.
  function backup(known=[]){
    const seen=new Set(known),history=logs();
    return {schema:1,profile,saved:[...saved],notes:notes().filter(e=>!seen.has(e.eid)),
      courses:courses.map(c=>({id:c.id,version:c.version,profile,
        events:history.get(c.id).filter(a=>a.question&&!seen.has(a.eid))}))};
  }
  function restore(data,apply=false){
    if(data?.schema!==1||data.profile!==profile||!Array.isArray(data.courses)||
       !Array.isArray(data.notes)||!Array.isArray(data.saved))throw Error('Profiel of formaat wijkt af');
    const history=logs(),entries=get(base+'/notes',[]),ids=new Map(entries.map(e=>[e?.eid,e]));
    let added=0,skipped=0,conflicts=0;
    for(const source of data.courses){
      const c=courses.find(x=>x.id===source.id);
      if(!c){skipped+=source.events.length;continue}
      const result=transferAttempts(c,source,profile,history.get(c.id));
      added+=result.added;skipped+=result.skipped;conflicts+=result.conflicts;
      history.set(c.id,result.events);
    }
    for(const e of data.notes){
      if(!valid(e)){skipped++;continue}
      if(ids.has(e.eid)){
        if(JSON.stringify(ids.get(e.eid))!==JSON.stringify(e))conflicts++;
        skipped++;continue;
      }
      ids.set(e.eid,e);entries.push(e);added++;
    }
    if(apply&&!conflicts){
      for(const c of courses)put(key(c),history.get(c.id));
      put(base+'/notes',entries);
      for(const id of data.saved)if(allowed.has(id))saved.add(id);
      save();
    }
    return {added,skipped,conflicts};
  }
  return {logs,append,observe,notes,prefs,saved,save,current,hold,backup,restore,get fault(){return fault}};
}
