import { createHash } from 'node:crypto';

// Lesson-local bindings point to reusable concepts. Never infer understanding from visits.
const hash = data => createHash('sha256').update(JSON.stringify(data)).digest('hex');
const unique = items => [...new Set(items)];
const valid = s => typeof s==='string' && /^[a-z0-9][a-z0-9._-]*$/i.test(s);
const has = s => typeof s==='string' && Boolean(s.trim());
const norm = s => String(s).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const list = a => Array.isArray(a) ? a : [];
const nonempty = a => list(a).length && a.every(has) && unique(a).length===a.length;
const recognized = q => Boolean(q.options);
export const disciplines = {
  history:['chronology','actors','sourceCriticism'], archaeology:['context','dating','material'],
  languages:['language','stage','skill'], economics:['assumptions','variables','scope'],
  mathematics:['definitions','conditions','method'], science:['system','observations','uncertainty']
};

export function checkKnowledge(data, chapters=[], priorErrors=0) {
  const {knowledge=[],questions=[],units=[],sources=[],scope={}}=data;
  const findings=[], rows=[], covered=new Set(), byGoal=new Set();
  const issue=(code,target,severity='error')=>findings.push({code,target,severity});
  const index=(items,label)=>{
    const map=new Map();
    for(const item of list(items)){
      if(!valid(item.id) || map.has(item.id)) issue('invalid-'+label,item.id);
      map.set(item.id,item);
    }
    return map;
  };
  const concepts=index(knowledge,'concept'), refs=index(sources,'source');
  const goals=index(units.flatMap(u=>list(u.components)),'objective');
  const paragraphs=index(units.flatMap(u=>list(u.paragraphs)),'paragraph');
  const segments=new Map(units.flatMap(u=>list(u.paragraphs).map(p=>[p.id,u.id])));
  const locations=new Map(units.flatMap(u=>list(u.components).map(c=>[c.id,list(c.paragraphs).map(n=>u.paragraphs?.[n-1]?.id)])));
  const chapterMap=new Map(chapters.map(c=>[c.id,c]));
  const sourceProof=sources.map(s=>{
    if(!s.claim)return s;
    const c=chapterMap.get(s.chapter), claim=c?.claims.find(x=>x.id===s.claim);
    if(!claim) issue('unknown-claim',s.id);
    else if(list(c.missingPrintedPages).some(n=> {
      const [a,b=a]=String(claim.printedPages).split(/[–-]/).map(Number);
      return a<=n && n<=b;
    })) issue('missing-folio',s.id);
    if(c?.folioMap && claim){
      const [a,b=a]=String(claim.printedPages).split(/[–-]/).map(Number);
      const pages=Object.entries(c.folioMap).filter(([n])=>+n>=a&&+n<=b).sort(([a],[b])=>a-b);
      if(!pages.length || pages.length!==b-a+1 || pages[0][1].pdf!==claim.pdfPage ||
         pages.at(-1)[1].pdf!==(claim.pdfEnd??claim.pdfPage) || pages.some(([,v])=>!has(v.kant)) ||
         pages.some(([,v],i)=>i&&v.pdf<pages[i-1][1].pdf))issue('folio-map',s.id);
    }
    return [s,c?.reading,c?.folioMap,c?.missingPrintedPages,c?.sha256,c?.title,c?.author,c?.year,c?.edition,c?.printedPages,c?.pdfPage,c?.pdfEnd,
      claim && {...claim,links:undefined}];
  });
  const facets=disciplines[scope.discipline]??scope.requiredFacets;
  if(![scope.discipline,scope.path,scope.period].every(valid) || !nonempty(scope.themes) ||
    !nonempty(facets) || !facets.every(f=>has(scope.facets?.[f]))) issue('scope',data.id);
  if(!concepts.size) issue('missing-knowledge',data.id);
  const {reviews,complete,...body}=data;
  for(const q of questions){
    if(q.validated || q.complete || q.status==='validated')issue('self-validation',q.id);
  }
  const revision=hash([body,sourceProof]);
  const checkReview=(r,kind)=>r?.kind===kind && r.revision===revision && r.accepted===true &&
    has(r.reviewer) && has(r.rationale) && /^\d{4}-\d\d-\d\d$/.test(r.date) &&
    Number.isFinite(Date.parse(r.date)) && new Date(r.date).toISOString().slice(0,10)===r.date;
  for(const r of list(reviews))if(r.revision!==revision)issue('stale-review',data.id,'warning');
  const ai=list(reviews).some(r=>checkReview(r,'ai'));
  const human=list(reviews).some(r=>checkReview(r,'human-independent'));
  const asked=new Map(), prompts=new Map(), questionIds=new Set(), variantIds=new Map();
  for(const q of questions){
    if(questionIds.has(q.id)) issue('repeated-question',q.id);
    questionIds.add(q.id);
    const signature=norm(q.prompt);
    if(prompts.has(signature))issue('duplicate-prompt',q.id);
    else prompts.set(signature,q.id);
    if(!valid(q.family)||!valid(q.variant)||!nonempty(q.knows))issue('unclassified-question',q.id);
    if(![1,2,3,4,5].includes(q.level) || (q.level===5 && (q.options||q.sequence||list(q.criteria).length<3)) ||
       (q.type==='Essay' && q.level<4)) issue('classification',q.id);
    if(!has(q.model)||!has(q.feedback)||(!(q.options||q.sequence)&&!nonempty(q.criteria)))issue('correction',q.id);
    if(!list(q.knows).some(id=>list(concepts.get(id)?.goals).includes(q.component)))issue('unrelated-objective',q.id);
    const v=variantIds.get(q.variant);
    if(v && v.exam!==q.exam)issue('exam-leak',q.id);
    variantIds.set(q.variant,q);
    for(const id of unique(list(q.knows))){
      const k=concepts.get(id);
      if(!k){issue('unknown-knowledge',q.id);continue;}
      if(!list(q.refs).some(s=>list(k.refs).includes(s)))issue('no-shared-evidence',q.id+'/'+id);
      if(!asked.has(id))asked.set(id,[]);
      asked.get(id).push(q);
    }
  }
  const visiting=new Set(), done=new Set();
  function visit(id){
    if(done.has(id))return;
    if(visiting.has(id)){issue('cycle',id);return;}
    visiting.add(id);
    for(const x of list(concepts.get(id)?.requires)){
      if(!concepts.has(x))issue('missing-prerequisite',x);
      else visit(x);
    }
    visiting.delete(id);done.add(id);
  }
  for(const [id,k] of concepts){
    visit(id);
    const qs=asked.get(id)??[], gaps=[];
    if(!has(k.description)||!has(k.version)||!has(k.kind)||!Array.isArray(k.requires))issue('definition',id);
    if(!nonempty(k.paragraphs)||!nonempty(k.goals))issue('unbound',id);
    if(!nonempty(k.refs)||list(k.refs).some(s=>!refs.has(s)||!list(k.paragraphs).some(p=>paragraphs.get(p)?.refs?.includes(s)))){
      issue('unsupported',id);gaps.push('bronbasis');
    }
    for(const p of list(k.paragraphs)){
      if(!paragraphs.has(p)||!list(paragraphs.get(p).refs).some(r=>list(k.refs).includes(r)))issue('unsupported-paragraph',p);
      covered.add(p);
    }
    for(const g of list(k.goals)){
      if(!goals.has(g)||!locations.get(g)?.some(p=>list(k.paragraphs).includes(p)))issue('unrelated-goal',g);
      byGoal.add(g);
    }
    if(k.validated||k.complete||k.status==='validated')issue('self-validation',id);
    const variants=unique(qs.map(q=>q.variant)), practice=qs.filter(q=>!q.exam), exam=qs.filter(q=>q.exam);
    const levels=unique(qs.map(q=>q.level)).sort();
    const exception=has(k.exception?.reason)&&has(k.exception?.editor)&&k.exception.version===k.version;
    if(!qs.length)gaps.push('onbevraagd');
    if(variants.length<4&&!exception)gaps.push('variatie');
    if(qs.length>variants.length)issue('same-variant',id,'warning');
    if(k.core&&variants.length<6)issue('core-target',id,'warning');
    if(!practice.some(q=>q.level<=2))gaps.push('basis');
    if(qs.length&&qs.every(recognized))gaps.push('alleen herkenning');
    if(!practice.some(q=>q.level===3))gaps.push('toepassing');
    if(!levels.some(n=>n>=4))gaps.push('analyse of synthese');
    if(!exam.length)gaps.push('geen toets');
    if(unique(exam.map(q=>q.variant)).length<2)gaps.push('toetsvariatie');
    for(const gap of gaps)issue(gap,id,'gap');
    rows.push({...k,lesson:data.id,lessonVersion:data.version,segments:unique(list(k.paragraphs).map(p=>segments.get(p))),
      revision,unique:unique(qs.map(q=>q.id)).length,variants:variants.length,types:unique(qs.map(q=>q.type)),
      families:unique(qs.map(q=>q.family)),levels,missingLevels:[1,2,3,4,5].filter(n=>!levels.includes(n)),
      practice:practice.map(q=>q.id),exam:exam.map(q=>q.id),models:qs.filter(q=>has(q.model)).map(q=>q.id),
      rubrics:qs.filter(q=>q.criteria).map(q=>q.id),gaps,ai,human});
  }
  for(const id of paragraphs.keys())if(!covered.has(id))issue('unmapped-paragraph',id);
  for(const id of goals.keys())if(!byGoal.has(id))issue('unmapped-goal',id);
  const technical=!priorErrors&&!findings.some(x=>x.severity==='error');
  const developed=technical&&sources.length>0&&rows.length>0;
  const present=unique(questions.map(q=>q.level));
  const missingLevels=[1,2,3,4,5].filter(n=>!present.includes(n));
  if(missingLevels.length)issue('missing-levels',data.id,'warning');
  const didactic=developed&&!missingLevels.length&&rows.every(r=>!r.gaps.length);
  for(const row of rows)Object.assign(row,{technical,developed,didactic:developed&&!row.gaps.length});
  if(complete&&!(didactic&&human))issue('premature-completion',data.id);
  return {revision,technical,developed,didactic,ai,human,complete:didactic&&human,missingLevels,rows,findings};
}

// Reject conflicting definitions of a shared component or a question within a release.
export function checkCollection(lessons,{exclusiveFamilies=false}={}) {
  const pools=new Map();
  const skills=new Map(), ids=new Set(), bank=new Map(), variants=new Map(), prompts=new Map();
  for(const lesson of lessons){
    if(ids.has(lesson.id))throw Error('Dubbele les');
    ids.add(lesson.id);
    for(const k of list(lesson.knowledge)){
      const key=k.id+'@'+k.version, definition=hash([k.description,k.kind,k.requires]);
      if(skills.has(key)&&skills.get(key)!==definition)throw Error('Strijdige definitie '+key);
      skills.set(key,definition);
    }
    for(const q of lesson.questions){
      if(bank.has(q.id))throw Error('Dubbele vraag-ID '+q.id);
      bank.set(q.id,q.version);
      if(exclusiveFamilies){
        if(!valid(q.family))throw Error('Vraagfamilie ontbreekt '+q.id);
        const family=norm(q.family);
        if(pools.has(family)&&pools.get(family)!==q.exam)throw Error('Toetsfamilie in oefenbank '+q.id);
        pools.set(family,q.exam);
      }
      if(!q.variant)continue;
      if(variants.has(q.variant)&&variants.get(q.variant)!==q.exam)throw Error('Toetsvariant in oefenbank');
      variants.set(q.variant,q.exam);
      const key=norm(q.prompt);
      if(prompts.has(key))throw Error('Dubbele vraagtekst '+q.id);
      prompts.set(key,q.id);
    }
  }
  return {conceptVersions:skills.size,questions:bank.size,variants:variants.size};
}
