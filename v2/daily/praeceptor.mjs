import {day,score,points} from '../paideia/course.mjs';

export const gaps=[1,3,7,14,30,90];
const keyOf=k=>k.id+'@'+k.version;
export const dayKey=ms=>{const d=new Date(ms);return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-')};
export function streak(times,now){
  const dates=new Set(times.filter(t=>t<=now).map(dayKey));
  const d=new Date(now);
  if(!dates.has(dayKey(now)))d.setDate(d.getDate()-1);
  let n=0;
  while(dates.has(dayKey(d))){n++;d.setDate(d.getDate()-1)}
  return n;
}
// Only targeted variants contribute to the independent evidence threshold.
export function coverageOf(courses){
  const rows=new Map();
  for(const c of courses){
    const keys=new Map(c.knowledge.map(k=>[k.id,keyOf(k)]));
    for(const id of keys.values())if(!rows.has(id))rows.set(id,{
      exercises:new Set(),tests:new Set(),auto:new Set(),families:new Set(),application:false,open:false});
    for(const q of c.questions){
      if(q.knows.length!==1)continue;
      const r=rows.get(keys.get(q.knows[0])),v=q.variant||q.id;
      if(!r)continue;
      if(q.exam){r.tests.add(v);continue}
      r.exercises.add(v);
      if(q.sequence||q.options){
        r.auto.add(v);r.families.add(q.family||q.id);
        if(q.level>=3)r.application=true;
      }else r.open=true;
    }
  }
  for(const r of rows.values()){
    r.gaps=[];
    if(r.exercises.size<4)r.gaps.push('vier oefenvarianten');
    if(r.auto.size<3||r.families.size<3)r.gaps.push('drie automatisch nagekeken families');
    if(!r.application)r.gaps.push('toepassing');
    if(!r.open)r.gaps.push('open reproductie of analyse');
    if(r.tests.size<2)r.gaps.push('twee toetsvarianten');
    if([...r.tests].some(v=>r.exercises.has(v)))r.gaps.push('gescheiden varianten');
  }
  return rows;
}
export function replay(courses,logs,observations,now,intervals=gaps){
  if(!intervals.length||intervals.some((g,i)=>!Number.isSafeInteger(g)||g<1||g>3650||(i&&g<=intervals[i-1])))throw Error('Ongeldig interval');
  const skills=new Map(),attempts=[],exams=[],seen=new Set(),days=[],exposure=new Map(),uses=new Map(),families=new Map(),levelsUsed=new Map();
  const coverage=coverageOf(courses),readings=new Map();
  const readAt=(id,time)=>{
    if(!readings.has(id))readings.set(id,[]);
    readings.get(id).push(time);
  };
  const coursesById=new Map(courses.map(c=>[c.id,c]));
  for(const c of courses){
    for(const k of c.knowledge){
      const id=keyOf(k);
      if(!skills.has(id))skills.set(id,{...k,id,original:k.id,intro:false,count:0,self:0,errors:0,success:0,
        coverage:coverage.get(id),eligible:!coverage.get(id).gaps.length,
        assisted:0,study:0,links:0,transfer:0,delayed:[],mistakes:new Map(),tested:new Set(),
        evidence:null,maintenance:0,weak:false,due:0,last:null,independent:0,mastered:false,variants:new Set(),applied:false});
    }
    const bank=new Map(c.questions.map(q=>[q.id,q]));
    const components=new Map(c.knowledge.map(k=>[k.id,keyOf(k)]));
    for(const a of logs.get(c.id)||[]){
      if(!a||!Number.isSafeInteger(a.time)||a.time<0||a.time>now||a.lesson&&a.lesson!==c.id||
         a.release&&a.release!==c.version||a.eid&&seen.has(a.eid))continue;
      if(a.eid)seen.add(a.eid);
      if(a.read){
        const unit=c.units.find(u=>u.id===a.unit);if(!unit)continue;
        days.push(a.time);
        for(const k of c.knowledge)if(unit.paragraphs.some(p=>k.paragraphs.includes(p.id))){
          skills.get(keyOf(k)).intro=true;readAt(keyOf(k),a.time);
        }
        continue;
      }
      const q=bank.get(a.question);
      if(!q||q.version!==a.version||a.unit!==q.unit||!!q.exam!==(a.exam!=null)||a.component!==q.component||
         a.self!==!(q.options||q.sequence)||a.level!==q.level||points(q)!==a.max)continue;
      try{if(score(q,a.answer,a.ratings)!==a.earned)continue}catch{continue}
      const ids=q.knows.map(id=>components.get(id));
      if(a.skills&&JSON.stringify(a.skills)!==JSON.stringify(q.knows.map(k=>[k,c.knowledge.find(v=>v.id===k).version])))continue;
      days.push(a.time);
      (q.exam?exams:attempts).push({a,q,ids,c});
    }
  }
  for(const e of observations){
    const course=coursesById.get(e.lesson);
    if(!course||e.release!==course.version||e.time>now||!['read','marked'].includes(e.kind))continue;
    for(const id of e.skills)if(skills.has(id)){skills.get(id).intro=true;readAt(id,e.time)}
    days.push(e.time);exposure.set(e.card,Math.max(exposure.get(e.card)||0,e.time));
  }
  for(const times of readings.values())times.sort((a,b)=>b-a);
  attempts.sort((x,y)=>x.a.time-y.a.time||String(x.a.eid).localeCompare(String(y.a.eid)));
  // The sequence of simultaneous responses is unknown, even after sorting by ID.
  // Keep the activities and their errors, but never award independent evidence.
  const simultaneous=new Set();
  for(let i=0;i<attempts.length;){
    const time=attempts[i].a.time;
    let j=i+1;
    while(j<attempts.length&&attempts[j].a.time===time)j++;
    if(j-i>1){
      const ids=new Set();
      for(let n=i;n<j;n++)for(const id of attempts[n].ids){
        if(ids.has(id))simultaneous.add(time+'/'+id);
        ids.add(id);
      }
    }
    i=j;
  }
  for(const {a,q,ids} of attempts){
    for(const [map,id] of [[uses,q.id],[families,q.family],[levelsUsed,q.level]])map.set(id,(map.get(id)||0)+1);
    for(const id of ids){
      const k=skills.get(id);if(!k)continue;
      const studyTimes=readings.get(id);
      while(studyTimes?.length&&studyTimes.at(-1)<=a.time)k.lastRead=studyTimes.pop();
      const last=Math.max(k.last??-Infinity,k.lastRead??-Infinity),gap=a.time-last;
      k.intro=true;k.count++;k.last=a.time;
      if(ids.length>1){k.links++;k.due=k.due||a.time+day;continue}
      if(a.self){k.self++;k.due=k.due||a.time+day;continue}
      const correct=a.earned===a.max,variant=q.variant||q.id,family=q.family||q.id;
      if(a.hint)k.assisted++;
      const supported=a.studied!==false||a.hint==null;
      if(supported)k.study++;
      const isolated=!simultaneous.has(a.time+'/'+id);
      const delayed=isolated&&!a.hint&&!supported&&Number.isFinite(last)&&gap>=day;
      if(delayed)k.delayed.push({time:a.time,days:gap/day,correct,variant,level:q.level,repeat:k.tested.has(variant)});
      if(!correct||a.hint){
        if(!correct){
          k.errors++;
          const reason=q.options?q.options[a.answer]:a.answer.join(' → ');
          const key=JSON.stringify([q.id,reason]),old=k.mistakes.get(key);
          k.mistakes.set(key,{reason,count:(old?.count||0)+1,feedback:q.explain?.[a.answer]||q.feedback,last:a.time});
        }
        k.weak=true;k.success=0;k.maintenance=0;k.mastered=false;k.applied=false;k.variants.clear();k.tested.clear();
        k.due=a.time+(k.errors>=2?day/4:day);continue;
      }
      if(!isolated||supported||gap<day){
        if(!k.due||k.due<=a.time)k.due=a.time+day;
        continue;
      }
      k.independent++;
      if(q.level>=3)k.transfer++;
      // A repeated key maintains the schedule but adds no new evidence.
      if(k.tested.has(variant)||k.variants.has(family)){
        if(k.mastered&&a.time>=k.due){
          k.maintenance++;
          k.due=a.time+day*intervals[Math.min(intervals.length-1,k.success+k.maintenance-1)];
        }else if(k.due<=a.time)k.due=a.time+day;
        continue;
      }
      k.evidence=a.time;k.success++;k.variants.add(family);k.tested.add(variant);
      if(q.level>=3)k.applied=true;
      k.weak=false;
      k.mastered=k.eligible&&k.success>=3&&k.applied;
      k.due=a.time+day*intervals[Math.min(intervals.length-1,k.success-1)];
    }
  }
  const all=[...skills.values()];
  return {skills,attempts,exams,days,exposure,uses,families,levelsUsed,
    due:all.filter(k=>k.due&&k.due<=now),weak:all.filter(k=>k.weak),
    last:attempts.at(-1)?.q.id,now};
}

// Each editorial range addresses original paragraphs. No duplicated text or answer key.
export function library(courses){
  const cards=[],used=new Set(),texts=new Set(),shortTexts=new Set();
  for(const c of courses){
    const refs=new Map(c.sources.map(s=>[s.id,s]));
    const units=new Map(c.units.map(u=>[u.id,u]));
    const pack=c.daily;
    if(!pack||pack.lesson!==c.id||pack.release!==c.version||!pack.version||!pack.revision||
       !c.reviews.some(r=>r.revision===pack.revision&&r.accepted))throw Error('Controleer de lesrevisie');
    const byUnit=new Map();
    for(const q of c.questions)if(q.exam===false){
      if(!byUnit.has(q.unit))byUnit.set(q.unit,[]);
      byUnit.get(q.unit).push(q);
    }
    for(const block of pack.series){
      const u=units.get(block.unit);
      if(!u||!block.parts.length)throw Error('Onbekend onderdeel');
      const goals=new Set(u.components.map(g=>g.id));
      for(const [i,part] of block.parts.entries()){
        const id=[c.id,c.version,pack.version,u.id,part.id].join('/');
        const ps=part.refs.map(ref=>u.paragraphs.find(p=>p.id===ref));
        if(!part.id||!part.title||!part.text?.trim()||used.has(id)||!ps.length||ps.some(p=>!p||!p.refs.length||p.refs.some(ref=>!refs.get(ref)?.entry)))throw Error('Onvolledige kaart');
        const norm=ps.map(p=>p.text).join('').toLowerCase().replace(/[^\p{L}\d]/gu,'');
        if(!norm||texts.has(norm))throw Error('Dubbele tekst');
        const short=part.text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\d]/gu,'');
        if(!short||shortTexts.has(short))throw Error('Herhaalde kaart');
        shortTexts.add(short);
        texts.add(norm);used.add(id);
        const ks=c.knowledge.filter(k=>k.paragraphs.some(pid=>part.refs.includes(pid))&&k.goals.some(g=>goals.has(g)));
        const pool=(byUnit.get(u.id)||[]).filter(q=>q.knows.some(k=>ks.some(x=>x.id===k)));
        if(!ks.length||ks.some(k=>!k.version)||!pool.length)throw Error('Ontbrekende oefenkoppeling');
        const sources=[...new Set(ps.flatMap(p=>p.refs))].map(r=>refs.get(r));
        cards.push({id,c,u,part,ps,ks,skills:ks.map(keyOf),pool,sources,block,i,
          seconds:Math.ceil(part.text.split(/\s+/).length/3)+22});
      }
    }
  }
  return cards;
}
export function choose(card,state,deep=false,avoid=''){
  const {skills,now,uses,families,levelsUsed}=state;
  const ranked=card.pool.filter(q=>!q.exam&&(deep?!q.options&&!q.sequence:q.options||q.sequence));
  function weight(q){
    const ks=card.ks.filter(k=>q.knows.includes(k.id)).map(k=>skills.get(keyOf(k)));
    const need=ks.some(k=>k.weak),target=deep?4:need?1:ks.some(k=>k.independent)?3:1;
    const familiar=ks.some(k=>k.variants.has(q.family||q.id)||k.tested.has(q.variant||q.id));
    return (familiar?30:0)+(q.knows.length>1?12:0)+(q.id===avoid||q.id===state.last?10000:0)+Math.abs(q.level-target)*4+
      Math.min(10,uses.get(q.id)||0)*7+Math.min(6,families.get(q.family)||0)*2+
      Math.min(5,levelsUsed.get(q.level)||0)-15*Number(need)-12*Number(ks.some(k=>k.due&&k.due<=now))-
      3*Number(ks.every(k=>!k.count))+q.knows.filter(k=>!card.ks.some(x=>x.id===k)).length*2;
  }
  return ranked.map(q=>({q,w:weight(q)})).sort((x,y)=>x.w-y.w)[0]?.q;
}
export function plan(cards,state,{minutes=5,mode='daily',focus='',saved=[],priority=false,review=50,first=''}={}){
  const {now,skills,exposure}=state;
  if(!Number.isFinite(minutes)||minutes<=0||!Number.isFinite(review)||review<0||review>100)throw Error('Studietijd of verhouding ongeldig');
  const available=new Set([...skills.values()].filter(k=>k.intro).map(k=>k.original));
  let budget=60*minutes;
  const items=[];
  const rows=cards.map((card,index)=>{
    const ks=card.skills.map(k=>skills.get(k));
    const q=choose(card,state);
    const due=ks.some(k=>k.due&&k.due<=now),weak=ks.some(k=>k.weak);
    const recent=exposure.get(card.id)||0;
    const needs=new Set(ks.flatMap(k=>k.requires).filter(k=>!card.ks.some(x=>x.id===k)));
    const fresh=!recent&&ks.some(k=>!k.intro);
    const reason=weak?'Eerder lastig':due?'Herhaling voorzien':priority&&saved.includes(card.id)?'Bewaard inzicht':fresh?'Nieuw onderwerp':'Verder oefenen';
    const rank=(card.id===first?-10000:0)+(weak?-28:due?-20:0)+(focus&&focus!==card.c.id?14:0)+
      (priority&&saved.includes(card.id)?-9:0)+(recent?20:0)+(fresh?-4:0)+index*.01;
    return {card,rank,reason,q,needs,fresh,review:weak||due,seen:ks.some(k=>k.intro),cost:card.seconds+(q?.sequence?55:30)};
  }).filter(r=>r.q&&(mode!=='review'||r.seen)&&(mode!=='discover'||r.fresh));
  let reviewed=0;
  while(rows.length&&budget>0){
    const wantReview=reviewed<(items.length+1)*(review/100);
    const weight=r=>r.rank+([...r.needs].some(n=>!available.has(n))?45:0)+
      (mode==='daily'&&r.review!==wantReview?38:0)+(items.at(-1)?.unit===r.card.u.id?5:0);
    const candidates=rows.filter(r=>r.cost<=budget).sort((x,y)=>weight(x)-weight(y));
    if(!candidates.length)break;
    const r=candidates[0],{card,q}=r;
    const missing=[...r.needs].filter(k=>!available.has(k));
    items.push({id:card.id,unit:card.u.id,question:q.id,version:q.version,seconds:r.cost,
      cold:mode==='review'||(mode==='daily'&&r.review),reason:missing.length?'Met voorkennis':r.reason,missing});
    if(r.review)reviewed++;
    for(const k of card.ks)available.add(k.id);
    budget-=r.cost;
    for(let i=rows.length-1;i>=0;i--)if(rows[i]===r||rows[i].q.id===q.id)rows.splice(i,1);
  }
  return items;
}
