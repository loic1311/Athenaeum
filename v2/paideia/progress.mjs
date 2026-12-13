import {score,points} from './course.mjs';
// Old exports lack a profile. They need a deliberate, explicitly scoped import.
// Only finished attempts are transferable. Drafts and assessments stay in their own version.
export function transferAttempts(course, payload, profile, history, allowLegacy=false) {
  if(!profile || payload?.id!==course.id || !Array.isArray(payload.events) ||
    (!payload.profile ? !allowLegacy : payload.profile!==profile) || !payload.version)
    throw Error('Verkeerd profiel, bestandsformaat of les');
  const bank=new Map(course.questions.map(q=>[q.id,q]));
  const known=new Set(history.map(a=>JSON.stringify([a.time,a.question,a.version])));
  const added=[];
  let skipped=0;
  for(const a of payload.events){
    const q=bank.get(a?.question);
    const key=JSON.stringify([a?.time,a?.question,a?.version]);
    if(!q || q.version!==a.version || q.unit!==a.unit || a.component!==q.component ||
      q.level!==a.level || !Number.isSafeInteger(a.time)||a.time<0||a.time>Date.now()||known.has(key) ||
      (payload.version!==course.version && !course.compatible?.[payload.version]?.includes(q.id)) ||
      !(a.exam==null || Number.isSafeInteger(a.exam))) {skipped++;continue;}
    const self=!(q.sequence||q.options);
    let earned;
    try{earned=score(q,a.answer,a.ratings);}catch{skipped++;continue;}
    if(a.earned!==earned || a.max!==points(q) || a.self!==self){skipped++;continue;}
    known.add(key);
    added.push({time:a.time,question:q.id,unit:q.unit,component:q.component,level:q.level,version:q.version,
      answer:a.answer,ratings:self?a.ratings:undefined,earned,max:a.max,self,exam:a.exam??null,from:payload.version});
  }
  return {events:[...history,...added].sort((a,b)=>a.time-b.time),added:added.length,skipped};
}
