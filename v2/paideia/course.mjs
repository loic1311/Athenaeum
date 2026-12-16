// Pure, browser-safe. A private lesson extends an existing course anchor.
export const levels = ['Fundamenta','Comprehensio','Applicatio','Analysis','Synthesis'];
export const day = 86400000;
function check(ok, label) { if (!ok) throw Error('Ongeldige les · ' + label); }
const text = s => typeof s === 'string' && s.trim();
function unique(items, label) {
  check(Array.isArray(items) && items.length && items.every(text) && new Set(items).size === items.length, label);
  return new Set(items);
}
export function validate(data) {
  const {id,version,units,sources,questions} = data;
  check([id,version,data.title,data.lead].every(text), 'titel of versie');
  const keys = unique(units.map(u => u.id), 'component');
  const refs = unique(sources.map(s => s.id), 'bron');
  unique(questions.map(q => q.id), 'vraag');
  if (data.schemaVersion>=2) {
    check(units.every(u=>Array.isArray(u.components) && u.components.length),'leerdoelen');
    const objectives=units.flatMap(u=>u.components.map(c=>[c.id,u.id]));
    unique(objectives.map(([id])=>id),'leerdoel');
    const target=new Map(objectives);
    check(questions.every(q=>target.get(q.component)===q.unit && text(q.operation)),'vraagdoel');
  }
  for (const source of sources) {
    check([source.label,source.entry,source.note,source.kind].every(text),source.id);
    if (source.url) check(new URL(source.url).protocol === 'https:', 'bronlink');
    if (source.claim) check(source.chapter && text(source.pages) && Number.isInteger(source.pdf), 'paginering');
  }
  for (const u of units) {
    check([u.title,u.goal,u.objective,u.status,u.summary].every(text) && u.paragraphs.length, u.id);
    for (const p of u.paragraphs) {
      check(text(p.text) && [...unique(p.refs,'verwijzingen')].every(r=>refs.has(r)), 'verwijzing ' + u.id);
    }
    const bank = questions.filter(q=>q.unit===u.id);
    check(bank.filter(q=>!q.exam).length >= 2 && bank.some(q=>q.exam),'variatie of eindtoets ' + u.id);
  }
  for (const q of questions) {
    check(keys.has(q.unit) && [q.type,q.prompt,q.model,q.feedback,q.version].every(text)
      && Number.isInteger(q.level) && levels[q.level-1] && typeof q.exam==='boolean','vraag ' + q.id);
    check([...unique(q.refs,'vraagbronnen')].every(r=>refs.has(r)), 'bron ' + q.id);
    if (q.sequence) {
      unique(q.sequence,'volgorde');
      check(q.sequence.length>1 && !q.options, 'ordening');
    } else if (q.options) {
      unique(q.options,'opties');
      check(q.options.length > 1 && Number.isInteger(q.answer) && text(q.options[q.answer]),'antwoord ' + q.id);
      check(q.explain?.length===q.options.length && q.explain.every(text),'afleiders');
    } else {
      unique(q.criteria,'rubriek ' + q.id);
    }
  }
  for (const [year,caption,ref] of data.timeline??[]) check(text(year) && text(caption) && refs.has(ref),'tijdlijn');
  check(data.anchors?.length===3 && data.anchors.every(text),'scoreankers');
  return data;
}
export function points(q) { return q.options || q.sequence ? 1 : 2*q.criteria.length; }
export function score(q, answer, ratings) {
  if (q.sequence) {
    check(Array.isArray(answer) && answer.length===q.sequence.length &&
      new Set(answer).size===answer.length && answer.every(x=>q.sequence.includes(x)), 'volgorde');
    return Number(answer.every((x,i)=>x===q.sequence[i]));
  }
  if (q.options) {
    check(Number.isInteger(answer) && text(q.options[answer]),'keuze');
    return Number(answer===q.answer);
  }
  check(text(answer) && ratings?.length===q.criteria.length
    && ratings.every(n=>[0,1,2].includes(n)), 'zelfevaluatie');
  return ratings.reduce((n,x)=>n+x,0);
}
export function select(bank, history) {
  const byVersion = new Map(), seen = new Set(bank.map(q=>q.unit));
  let recent;
  const key=q=>JSON.stringify([q.id,q.version]);
  const lookup = new Map(bank.map(q=>[key(q),{count:0,time:0}]));
  for (const a of history) {
    if (seen.has(a.unit)) recent=a;
    const record=lookup.get(JSON.stringify([a.question,a.version]));
    if (record) { record.count++; record.time=a.time||0; }
  }
  for (const q of bank) byVersion.set(q,lookup.get(key(q)));
  const target = recent ? recent.level + (recent.earned===recent.max ? 1 : -1) : 1;
  let best;
  const compare=(a,b)=>byVersion.get(a).count-byVersion.get(b).count ||
    Math.abs(a.level-target)-Math.abs(b.level-target) || byVersion.get(a).time-byVersion.get(b).time;
  for (const q of bank) if (!best || compare(q,best)<0) best=q;
  return best;
}
export function nextReview(history, unit) {
  const log = history.filter(a=>a.unit===unit && a.question);
  if (!log.length) return 0;
  let gap = 1;
  for (const a of log) gap = a.earned < a.max ? 1 : Math.min(30,gap*2);
  return log.at(-1).time+gap*day;
}
export function activeDays(events) {
  return new Set(events.map(a=>new Date(a.time).toDateString())).size;
}
export function assessment(data, history) {
  const counts=new Map();
  for (const a of history) if (a.exam!=null && a.component)
    counts.set(a.component,(counts.get(a.component)??0)+1);
  return data.units.map(u=>{
    const pool=data.questions.filter(q=>q.exam && q.unit===u.id);
    if (!u.components) return select(pool,history);
    const count=q=>counts.get(q.component)??0;
    const min=pool.reduce((v,q)=>Math.min(v,count(q)),Infinity);
    return select(pool.filter(q=>count(q)===min),history);
  });
}

// Shuffle once per attempt. An already sorted pair is possible by design.
export function initialOrder(sequence,random=Math.random){
  const order=[...sequence];
  for(let i=order.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [order[i],order[j]]=[order[j],order[i]];
  }
  if(order.length>2&&order.every((v,i)=>v===sequence[i]))[order[0],order[1]]=[order[1],order[0]];
  return order;
}
