// Embedded as a module with course.mjs by scripts/v2/package.mjs.
const $ = id=>document.getElementById(id);
const course = validate(JSON.parse($('data').textContent));
const {units,questions,sources} = course;
const main = $('content');
const roman = ['I','II','III','IV','V'];
const profile=window.frameElement?.dataset?.studyProfile||new URLSearchParams(location.search).get('profiel')||'lokaal';
const prefix=progressKey(course,profile);
const refs = new Map(sources.map(s=>[s.id,s]));
const byQuestion=new Map(questions.map(q=>[q.id,q]));
const question = id=>byQuestion.get(id);
const unit = id=>units.find(u=>u.id===id);
const number = i=>String(i+1).padStart(2,'0');
const date = n=>new Date(n).toLocaleDateString('nl-BE');
let screen='Les', current='', memory=false;
const cache=new Map();
function warn() {
  memory=true;
  $('alert').hidden=false;
  $('alert').textContent='Lokale opslag niet beschikbaar of onleesbaar. Deze sessie blijft in het geheugen. Exporteer je werk voor je afsluit.';
}
function read(key, initial) {
  if (cache.has(key)) return cache.get(key);
  try {return JSON.parse(localStorage.getItem(prefix+key)) ?? initial;} catch {warn();return initial;}
}
function persist(key,value) {
  cache.set(key,value);
  if (!memory) try {localStorage.setItem(prefix+key,JSON.stringify(value));} catch {warn();}
}
let events = read('events',[]);
let attempt = read('exam',null);
let pending = read('pending',{});
if(!Array.isArray(events)||events.some(a=>!a||a.profile&&a.profile!==profile||!unit(a.unit)||(a.question&&question(a.question)?.version!==a.version))){
  warn(); events=[];
}
if(attempt&&(!Array.isArray(attempt.ids)||!Number.isInteger(attempt.index)||attempt.index<0||
  attempt.index>attempt.ids.length||attempt.ids.some(id=>!question(id)?.exam))){
  warn();attempt=null;
}
if(!pending||typeof pending!=='object'||Array.isArray(pending)){warn();pending={};}
function refreshHistory() {
  const previous=events;
  if(!memory)try{
    const fresh=JSON.parse(localStorage.getItem(prefix+'events')||'[]');
    if(Array.isArray(fresh)&&fresh.length>=events.length&&fresh.every(a=>a&&unit(a.unit)&&(!a.profile||a.profile===profile)))events=fresh;
    else warn();
  }catch{warn()}
  if(memory)events=previous;
}
function log(data) {
  refreshHistory();
  events.push(data.question?attemptEvent(course,profile,question(data.question),data.answer,data):
    {eid:eventId(),profile,lesson:course.id,release:course.version,time:Date.now(),...data});
  persist('events',events);
  navigation();
}
const recent = u=>events.some(a=>a.read && a.unit===u.id && a.time<=Date.now() && Date.now()-a.time<30*day);
function reviewDate(id){
  if(!course.daily||typeof replay!=='function')return nextReview(events,id);
  const s=replay([course],new Map([[course.id,events]]),[],Date.now());
  const ids=unit(id).paragraphs.map(p=>p.id);
  const dates=[...s.skills.values()].filter(k=>k.due&&k.paragraphs.some(pid=>ids.includes(pid))).map(k=>k.due);
  return dates.length?Math.min(...dates):0;
}
const hasDraft=q=>![null,''].includes(read('draft/oefen/'+q.id,null));
const practice = u=>questions.filter(q=>q.unit===u.id && !q.exam);
function el(tag,body,cls) {
  const x = document.createElement(tag);
  if (body!=null) x.textContent=body;
  if (cls) x.className=cls;
  return x;
}
function btn(label,action,cls='outline') {
  const b=el('button',label,cls);
  b.type='button'; b.onclick=action; return b;
}
function group(...nodes) {
  const x=el('div',null,'actions'); x.append(...nodes); return x;
}
const kicker=t=>el('div',t,'kicker');
const p=(t,c)=>el('p',t,c);
function fold(title,...body) {
  const d=el('details'); d.append(el('summary',title),...body);return d;
}
function description(s) {
  const a=el('section');
  a.append(kicker(s.kind),p(s.entry),p(s.note,'small'));
  const dossier=course.dossiers?.find(c=>c.id===s.chapter);
  const claim=dossier?.claims.find(c=>c.id===s.claim);
  if(claim)a.append(fold('Bewering en bewijs · '+s.pages,p(claim.statement),p(claim.evidence)));
  const r=dossier?.reading;
  if(r){
    const labels={argument:'Redenering',method:'Brongebruik',comparison:'Vergelijking',limit:'Beperkingen'};
    const sections=Object.entries(labels).filter(([k])=>r[k]).map(([k,label])=>fold(label,...r[k].split(/\n+/).map(x=>p(x))));
    const scope=r.scope==='chapter'?'Hoofdstukanalyse · '+dossier.printedPages:'Analyse van geselecteerde passages';
    a.append(fold(scope,p('AI-lezing. Onafhankelijke beoordeling staat open.','small'),...sections));
  }
  if(s.chapter && location.hostname==='127.0.0.1'){
    const link=el('a','Open het dossier in Bibliotheca');
    link.href=$('back').href+'#'+encodeURIComponent(s.chapter);
    a.append(link,el('br'));
  }
  if (s.url) {
    const link=el('a','Open de geraadpleegde tekst ↗');
    link.href=s.url;link.target='_blank';link.rel='noopener noreferrer';
    a.append(link);
  }
  return a;
}
function cite(id) {
  const s=refs.get(id);
  const title=el('h2',s.label);
  title.id='dtitle';
  $('dinner').replaceChildren(title,description(s));$('detail').showModal();
}
function citations(ids) {
  const x=el('div',null,'refs');
  for(const id of ids)x.append(btn(refs.get(id).label,()=>cite(id),'ref'));
  return x;
}
function navigation() {
  const count=units.filter(recent).length;
  $('progress').max=units.length;$('progress').value=count;
  $('counter').textContent=count+' / '+units.length+' gelezen';
  $('tabs').replaceChildren();$('toc').replaceChildren();$('jump').replaceChildren(new Option('Lesoverzicht',''));
  for(const [name,fn] of Object.entries({Les:overview,Oefenen:bank,Toets:exam,Bronnen:bibliography,Resultaten:historyView})) {
    const b=btn(name,()=>fn(),'');
    if(screen===name)b.setAttribute('aria-current','page');
    $('tabs').append(b);
  }
  units.forEach((u,i)=>{
    const label=recent(u)?'✓':number(i);
    const b=btn(u.title,()=>study(u),'');
    b.prepend(el('span',label));
    if(current===u.id)b.setAttribute('aria-current','step');
    $('toc').append(b);$('jump').add(new Option(label+'  '+u.title,u.id));
  });
  $('jump').value=current;
}
function page(tab,id='') {
  screen=tab;current=id;
  main.replaceChildren();navigation();main.focus({preventScroll:true});window.scrollTo(0,0);
}
function download(name,body,type='text/plain') {
  const a=el('a');a.href=URL.createObjectURL(new Blob([body],{type:type+';charset=utf-8'}));
  a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function overview() {
  page('Les');
  const next=units.find(u=>!recent(u));
  main.append(kicker(course.path+'    ·    '+course.period),el('h1',course.title),p(course.lead,'lead'));
  const actions=group(btn(next===units[0]?'Start de les  →':next?'Lees verder  →':'Herlees de les',()=>study(next||units[0]),'primary'),
    btn('Oefen gericht',()=>bank()));
  main.append(actions);
  if (course.art==='land') main.append($('land').content.cloneNode(true));
  const dates=el('div',null,'dates');
  for (const [year,text,id] of course.timeline??[]) {
    const b=btn(text,()=>cite(id),'');b.prepend(el('strong',year));dates.append(b);
  }
  main.append(dates,p(course.intro,'summary'),el('h2','Leerdoelen'));
  for(const [i,u] of units.entries())main.append(fold(number(i)+'   '+u.title,p(u.objective),btn('Open onderdeel',()=>study(u))));
  main.append(p('Ontwikkelversie '+course.version+(course.reviewed?' · AI-review geregistreerd.':' · Redactionele controle open.')+' Onafhankelijke menselijke beoordeling staat open.','small'));
}
function study(u,preferred) {
  page('Les',u.id);
  const i=units.indexOf(u), next=units[i+1];
  main.append(kicker(course.period+'   /   '+number(i)+' van '+units.length),el('h1',u.title),
    p(u.objective,'lead'),p(u.status,'small'));
  if(i>0){
    const prior=units[i-1],recap=el('section',null,'box');
    const start=btn('Terugblik · '+prior.title,()=>{
      exercise(recap,select(practice(prior),events),()=>recap.replaceChildren(p('Terugblik afgerond. Ga verder met de nieuwe stof.')));
    });
    recap.append(p('Haal de vorige stof eerst zelf op.','small'),start);
    main.append(recap);
  }
  if(u.components?.length) main.append(fold('Leerdoelen en vraagdekking',...u.components.map(c=>{
    const qs=questions.filter(q=>q.component===c.id);
    return p(c.objective+' · '+qs.filter(q=>!q.exam).length+' oefen- en '+qs.filter(q=>q.exam).length+' toetsvragen');
  })));
  if(course.knowledge){
    const ids=new Set(u.paragraphs.map(p=>p.id));
    const skills=course.knowledge.filter(k=>k.paragraphs.some(id=>ids.has(id)));
    const matrix=new Map(course.coverage.map(r=>[r.id,r]));
    main.append(fold('Kenniscomponenten en dekking · '+skills.length,...skills.map(k=>{
      const row=matrix.get(k.id);
      const pool=questions.filter(q=>q.knows.includes(k.id));
      const practice=pool.filter(q=>!q.exam);
      const body=el('section');
      body.append(el('h3',k.description),p(practice.length+' oefenen · '+(pool.length-practice.length)+' toets · '+row.variants+' varianten · '+(row.gaps.join(', ')||'dekkingscriteria gehaald'),'small'),
        citations(k.refs));
      if(practice.length)body.append(btn('Oefen deze component',()=>bank(k.id)));
      return body;
    })));
  }
  for(const block of u.paragraphs) main.append(p(block.text,'prose'),citations(block.refs));
  main.append(p(u.summary,'summary'),el('h2','Pas toe'));
  const practiceBox=el('section');
  main.append(practiceBox);
  const run=q=>exercise(practiceBox,q,()=>{run(select(practice(u),events));practiceBox.scrollIntoView();});
  run(practice(u).find(q=>q.id===preferred)??practice(u).find(q=>pending['oefen/'+q.id] || hasDraft(q))??select(practice(u),events));
  main.append(group(btn(next?'Gelezen · volgende  →':'Gelezen · naar de toets  →',()=>{
    const currentPage=main.firstChild;
    studyWrite(profile,()=>{
      if(main.firstChild!==currentPage)return;
      log({read:true,unit:u.id});if(next)study(next);else exam();
    });
  },'primary'),btn('Overzicht',overview)));
}
function exercise(box,q,advance,session=null) {
  const key=(session?.start||'oefen')+'/'+q.id;
  const draft='draft/'+key;
  const state=pending[key];
  const open=!q.options && !q.sequence;
  box.replaceChildren(kicker(roman[q.level-1]+' · '+levels[q.level-1]+'   /   '+q.type),p(q.prompt,'lead'));
  const target=units.find(u=>u.id===q.unit)?.components?.find(c=>c.id===q.component);
  if(target && !session) box.append(p(target.objective,'small'));
  const form=el('form');
  let input;
  if(open){
    input=el('textarea');input.required=true;
    input.rows=q.level===5?12:5;
    input.setAttribute('aria-label','Jouw antwoord');
    input.value=state?.answer??read(draft,'');
    input.oninput=()=>persist(draft,input.value);
    form.append(input);
  }else if(q.sequence){
    input=el('ol');
    const savedOrder=state?.answer??read(draft,null);
    const valid=Array.isArray(savedOrder)&&savedOrder.length===q.sequence.length&&new Set(savedOrder).size===savedOrder.length&&savedOrder.every(v=>q.sequence.includes(v));
    const order=valid?savedOrder:initialOrder(q.sequence);
    if(!valid)persist(draft,order);
    function draw(){
      input.replaceChildren();
      order.forEach((v,i)=>{
        const li=el('li',v);
        for(const offset of [-1,1]){
          const target=i+offset;
          const move=btn(offset===1?'↓':'↑',()=>{
            [order[i],order[target]]=[order[target],order[i]];
            persist(draft,order);draw();input.children[target].focus();
          });
          move.disabled=target<0||target>=order.length;
          move.setAttribute('aria-label',v+(offset===1?' later':' eerder'));
          li.append(move);li.tabIndex=-1;
        }
        input.append(li);
      });
    }
    input.order=order;draw();form.append(input);
  }else{
    const options=el('fieldset');options.append(el('legend','Selecteer één antwoord'));
    q.options.forEach((option,i)=>{
      const label=el('label',null,'choice');
      const radio=el('input');radio.type='radio';radio.name='answer';radio.value=i;radio.required=true;
      radio.checked=(state?.answer??read(draft,null))===i;
      radio.onchange=()=>persist(draft,i);
      label.append(radio,el('span',option));options.append(label);
    });
    form.append(options);
  }
  const submit=el('button','Antwoord indienen','primary');
  form.append(submit);box.append(form);
  function reveal(answer) {
    form.querySelectorAll('input,textarea,button').forEach(n=>n.disabled=true);
    submit.hidden=true;
    const result=el('div',null,'box');result.tabIndex=-1;
    const title=open?'Mogelijke uitwerking':score(q,answer)?'Juist':'Nog niet juist';
    result.append(el('h3',title),p(q.model,'model'),p(q.feedback,'summary'),citations(q.refs));
    box.append(result);
    const studied=screen==='Les'&&!session;
    function finish(ratings) {return studyWrite(profile,()=>{
      const earned=score(q,answer,ratings);
      log({question:q.id,version:q.version,component:q.component,unit:q.unit,level:q.level,answer,ratings,earned,max:points(q),
        self:open,studied,exam:session?.start??null});
      delete pending[key];persist('pending',pending);persist(draft,null);
      if(session) {
        session.index++;
        persist('exam',session);
      }
      result.append(p((open?'Zelfbeoordeling':'Automatisch')+' · '+earned+' / '+points(q),'tag'),
        group(btn(session?'Verder  →':'Andere oefening  →',advance,'primary')));
    })}
    if(!open){
      if(q.options)result.append(fold('Toelichting bij alle opties',...q.explain.map((e,i)=>p(q.options[i]+' — '+e))));
      if(q.options)result.prepend(p(q.explain[answer]));
      finish();
    }else{
      const rubric=el('form',null,'rubric');
      rubric.append(el('h3','Beoordeel je eigen redenering'),
        p('Een andere these is verdedigbaar als je haar met het bewijs onderbouwt. De app beoordeelt de tekst niet.','small'));
      const anchors=el('ul',null,'small');
      course.anchors.forEach((a,i)=>anchors.append(el('li',i+' · '+a)));
      rubric.append(anchors);
      const selectors=q.criteria.map(c=>{
        const label=el('label',c);
        const s=el('select');s.required=true;s.add(new Option('Kies een score',''));
        ['Ontbreekt','Gedeeltelijk','Overtuigend'].forEach((a,i)=>s.add(new Option(i+' · '+a,String(i))));
        label.append(s);rubric.append(label);return s;
      });
      rubric.append(el('button','Bewaar zelfbeoordeling','primary'));
      rubric.onsubmit=e=>{
        e.preventDefault();rubric.querySelectorAll('button,select').forEach(n=>n.disabled=true);
        finish(selectors.map(s=>+s.value));
      };
      result.append(rubric);
    }
    result.append(btn('Exporteer antwoord met bronnen',()=>download(q.id+'.txt',
      [course.title,q.prompt,'Mijn antwoord',q.sequence?answer.join(' → '):q.options?.[answer]??answer,'Model',q.model,...(q.criteria||[]),q.feedback,
       ...q.refs.map(id=>refs.get(id).label+' · '+refs.get(id).entry)].join('\n\n'))));
    if(!state)result.focus();
  }
  form.onsubmit=e=>{
    e.preventDefault();
    const answer=open?input.value.trim():q.sequence?[...input.order]:Number(new FormData(form).get('answer'));
    if(open && !answer){input.value='';input.reportValidity();return;}
    pending[key]={answer};persist('pending',pending);reveal(answer);
  };
  if(state)reveal(state.answer);
}
function bank(skill=null) {
  page('Oefenen');
  const pool=questions.filter(q=>!q.exam && (!skill||q.knows?.includes(skill)));
  const box=el('section');
  function run(q) {
    persist('active',q.id);
    box.replaceChildren();
    const a=el('div');
    box.append(el('h2',unit(q.unit).title),a);
    exercise(a,q,()=>{run(select(pool,events));box.scrollIntoView();});
  }
  const picked=pool.find(q=>q.id===read('active',null) &&
    (pending['oefen/'+q.id]||hasDraft(q)))??
    pool.find(q=>pending['oefen/'+q.id])??pool.find(q=>hasDraft(q));
  const due=units.filter(u=>pool.some(q=>q.unit===u.id)).sort((a,b)=>reviewDate(a.id)-reviewDate(b.id))[0];
  main.append(kicker('Praeceptor   /   '+pool.length+' oefeningen'),el('h1',skill?course.knowledge.find(k=>k.id===skill).description:'Oefen gericht'),
    p('Toetsvarianten blijven apart. Na een fout komt het onderdeel sneller terug.','small'),box);
  if(skill)main.append(btn('Alle oefeningen',()=>bank()));
  run(picked??select(pool.filter(q=>q.unit===due.id),events));
  main.append(el('h2','Oefenbank'));
  const search=el('input');search.type='search';search.placeholder='Zoek vraag of vraagtype';
  search.setAttribute('aria-label',search.placeholder);
  const results=el('section');
  function show(start=0) {
    const matches=pool.filter(q=>(q.type+' '+q.prompt).toLowerCase().includes(search.value.toLowerCase()));
    const size=20;
    results.replaceChildren(p(matches.length+' gevonden','small'));
    for(const q of matches.slice(start,start+size))results.append(btn(roman[q.level-1]+' · '+q.type+' — '+q.prompt,()=>{
      run(q);box.scrollIntoView();},'row'));
    if(start)results.append(btn('Vorige',()=>show(start-size)));
    if(start+size<matches.length)results.append(btn('Volgende',()=>show(start+size)));
  }
  search.oninput=()=>show();show();main.append(search,results);
}
function exam() {
  page('Toets');
  main.append(kicker('Cumulatieve oefentoets · '+date(attempt?.start||Date.now())));
  if(attempt){
    if(attempt.index===attempt.ids.length){
      const start=attempt.start;attempt=null;persist('exam',null);historyView(start);return;
    }
    const box=el('section');
    main.append(el('h2','Vraag '+(attempt.index+1)+' van '+attempt.ids.length),box);
    exercise(box,question(attempt.ids[attempt.index]),exam,attempt);return;
  }
  const plan=assessment(course,events);
  main.append(el('h1','Eindtoets'),p('Eén opgave per onderdeel. Na elke inzending volgt het model. Je kunt tussendoor stoppen en later verdergaan.','lead'));
  for(const q of plan)main.append(p(unit(q.unit).title+' · '+roman[q.level-1]+' · '+q.type+' · '+points(q)+' p.','row'));
  main.append(p('Totaal '+plan.reduce((sum,q)=>sum+points(q),0)+' punten. Per open criterium 0–2 punten via zelfbeoordeling. Gesloten scores blijven apart.','summary'),
    btn('Start de toets',()=>{attempt={start:Date.now(),index:0,ids:plan.map(q=>q.id)};persist('exam',attempt);exam();},'primary'));
}
function bibliography(){
  page('Bronnen');
  main.append(kicker('Bibliotheca   /   verantwoording'),el('h1','Bronnen en dekking'),p(course.method));
  const filter=el('input');filter.type='search';filter.placeholder='Zoek auteur, werk of begrip';filter.setAttribute('aria-label',filter.placeholder);
  const out=el('div');
  filter.oninput=()=>{
    out.replaceChildren();
    for(const s of sources){
      const related=units.filter(u=>u.paragraphs.some(b=>b.refs.includes(s.id)));
      if(![s.entry,s.label,s.note,...related.map(u=>u.title)].join(' ').toLowerCase().includes(filter.value.toLowerCase()))continue;
      out.append(fold(s.label+' · '+s.kind,description(s),
        group(...related.map(u=>btn(u.title,()=>study(u)))),
        p('Vragen · '+(questions.filter(q=>q.refs.includes(s.id)).map(q=>q.id).join(', ')||'alleen lesinhoud'),'small')));
    }
    if(!out.children.length)out.append(p('Geen treffers.'));
  };
  filter.oninput();main.append(filter,out);
}
function exportProgress(){
  refreshHistory();
  const drafts={};
  for (const q of questions) {
    for (const scope of ['oefen',...(attempt?[attempt.start]:[])]) {
      const key=scope+'/'+q.id;
      const value=read('draft/'+key,null);
      if(value!==null && value!=='') drafts[key]=value;
    }
  }
  download('voortgang.json',JSON.stringify({id:course.id,version:course.version,profile,events,attempt,pending,drafts},null,2),'application/json');
}
function historyView(start){
  page('Resultaten');
  const list=events.filter(a=>a.question && (!start || a.exam===start));
  main.append(kicker('Studieprofiel '+profile+' · '+activeDays(events)+' studiedagen'),el('h1',start?'Toetsverslag':'Resultaten'),
    p('Gelezen blijft 30 dagen recent. Alle pogingen blijven bewaard in deze browser op dit adres. Bij een los HTML-bestand kan de opslag per browser verschillen.','small'));
  for(const self of [false,true]){
    const part=list.filter(a=>a.self===self);
    if(part.length)main.append(p((self?'Zelfbeoordeling':'Automatisch nagekeken')+' · '+part.reduce((s,a)=>s+a.earned,0)+' / '+part.reduce((s,a)=>s+a.max,0),'summary'));
  }
  main.append(group(btn('Exporteer voortgang',exportProgress),
    btn('Oefenen',()=>bank(),'primary')));
  const file=el('input');file.type='file';file.accept='.json';file.setAttribute('aria-label','Kies eerdere voortgang');
  const note=p('Afgeronde pogingen met ongewijzigde correctie en compatibele leesmarkeringen gaan mee. Lopende toetsen en concepten blijven in de vorige versie. Controleer het profiel bij oudere exports.','small');
  const importBox=el('section');
  file.onchange=async()=>{
    importBox.replaceChildren();
    if(!file.files[0])return;
    try {
      const payload=JSON.parse(await file.files[0].text());
      const plan=transferAttempts(course,payload,profile,events,true);
      importBox.append(p((payload.profile?'Profiel '+profile:'Oud bestand zonder profiel. Bevestig dat dit jouw werk is voor '+profile)+
        ' · '+plan.added+' toevoegen · '+plan.skipped+' overslaan · '+plan.conflicts+' conflicten.'));
      if(plan.added&&!plan.conflicts)importBox.append(btn('Bevestig overdracht',()=>studyWrite(profile,()=>{
        refreshHistory();
        if(memory){importBox.replaceChildren(p('Overdracht gestopt. Controleer eerst de lokale opslag.'));return}
        const current=transferAttempts(course,payload,profile,events,true);
        if(current.conflicts){importBox.replaceChildren(p('Conflict sinds je controle. Niets gewijzigd.'));return}
        events=current.events;persist('events',events);historyView();
      })));
    }catch{importBox.append(p('Overdracht geweigerd. Controleer het profiel, de les en het bestandsformaat.'));}
  };
  main.append(fold('Voortgang overnemen · '+profile,note,file,importBox));
  if(course.schemaVersion>=2) {
    const attempts=new Map();
    for(const a of list) {
      if(!attempts.has(a.component)) attempts.set(a.component,new Set());
      attempts.get(a.component).add(a.question);
    }
    main.append(fold('Dekking per leerdoel',p('Aantal verschillende beantwoorde vragen. Dit is geen beheersingsscore.'),
      ...units.flatMap(u=>u.components.map(c=>p(c.objective+' · '+(attempts.get(c.id)?.size||0)+' / '+questions.filter(q=>q.component===c.id).length)))));
  }
  for(const u of units){
    const rows=list.filter(a=>a.unit===u.id);
    const review=reviewDate(u.id);
    main.append(fold(u.title+' · '+rows.length+' pogingen',
      p(review?'Herhalen vanaf '+date(review):'Nog niet geoefend.'),
      ...rows.reverse().map(a=>{
        const q=question(a.question);
        return fold(date(a.time)+' · '+(a.exam?'Toets':'Oefening')+' · '+(a.self?'Zelf':'Auto')+' '+a.earned+'/'+a.max,
          p(q.prompt),p(q.sequence?a.answer.join(' → '):q.options?.[a.answer]??a.answer,'model'),p(q.model,'summary'),
          ...((a.ratings||[]).map((n,i)=>p(q.criteria[i]+' · '+n+'/2','small'))),citations(q.refs));
      }),btn('Herlees en oefen',()=>study(u))));
  }
}
$('home').onclick=overview;
$('jump').onchange=e=>e.target.value?study(unit(e.target.value)):overview();
$('back').hidden=location.hostname!=='127.0.0.1';
document.title=course.title+' · Athenaeum';
if(profile!=='lokaal')$('back').href='/?profiel='+encodeURIComponent(profile);
const initialUnit=unit(window.frameElement?.dataset?.studyUnit||location.hash.slice(1));
if(initialUnit)study(initialUnit,window.frameElement?.dataset?.studyQuestion);else overview();
