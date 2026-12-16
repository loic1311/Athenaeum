import {validate,levels,day,initialOrder} from '../paideia/course.mjs';
import {attemptEvent,eventId,studyWrite} from '../paideia/progress.mjs';
import {choose,library,plan,replay,streak,dayKey} from './praeceptor.mjs';
import {journal} from './journal.mjs';
import {icon,emblem} from '../wijk/art.mjs';
import {esc} from '../wijk/rooms.mjs';

const shortDate=t=>new Date(t).toLocaleDateString('nl-BE',{day:'numeric',month:'short'});
const lengthLabel=s=>'ca. '+Math.max(1,Math.round(s/60))+' min';
const button=(id,title,cls='')=>'<button type="button" class="'+cls+'" data-do="'+esc(id)+'">'+title+'</button>';
const heading=(top,title)=>'<div class="overline">'+esc(top)+'</div><h1>'+esc(title)+'</h1>';
const linkRow=(id,title,small='')=>button(id,'<span>'+esc(title)+(small?'<small>'+esc(small)+'</small>':'')+'</span>'+icon('right'),'line');
const stamp=()=>new Date().toLocaleDateString('nl-BE',{weekday:'long',day:'numeric',month:'long'});
const minutesOf=items=>lengthLabel(items.reduce((n,i)=>n+i.seconds,0));

async function lessonsOf(local,signal){
  const available=[];
  for(const meta of local.courses){
    let html=meta.html;
    if(!html&&location.hostname==='127.0.0.1'){
      const r=await fetch('/paideia?les='+encodeURIComponent(meta.slug),{cache:'no-store',signal});
      if(!r.ok)throw Error('Leespakket ontbreekt');
      html=await r.text();
    }
    if(!html)continue;
    // Read only the JSON node. Never execute a lesson while planning a session.
    const match=html.match(/<script id="data" type="application\/json">([\s\S]*?)<\/script>/);
    if(!match)throw Error('Onleesbaar pakket');
    const c=validate(JSON.parse(match[1]));
    if(c.id!==meta.id||c.version!==meta.version)throw Error('Onjuiste editie');
    if(c.daily)available.push(c);
  }
  return available;
}
function evidence(x){
  return '<details class="citations"><summary>Bronnen en bewijs · '+x.sources.length+'</summary><p>'+esc(x.u.status)+'</p>'+
  x.ps.map(p=>'<p>'+esc(p.text)+'</p><small>'+p.refs.map(id=>esc(x.sources.find(s=>s.id===id).label)).join(' · ')+'</small>').join('')+
  x.sources.map(s=>'<details><summary>'+esc(s.label)+'</summary><p>'+esc(s.entry)+'</p><p>'+esc(s.note)+'</p>'+
    (s.pages?'<small>Druk p. '+esc(s.pages)+' · pdf vanaf p. '+esc(s.pdf)+'</small>':'')+
    (s.url&&s.url.startsWith('https://')?'<a rel="noreferrer" target="_blank" href="'+esc(s.url)+'">Open bron ↗</a>':'')+'</details>').join('')+
  '<small>Les '+esc(x.c.version)+' · kaart '+esc(x.c.daily.version)+' · redactionele proef, menselijke controle open.</small></details>';
}
function visual(x){
  const {kind,labels}=x.block;
  const parts=x.block.parts;
  const group=kind==='tijd'?'Tijdlijn':kind==='vergelijk'?'Vergelijking':kind==='stroom'?'Geldstroom':'Procedure';
  const steps=x.block.steps||labels.map((_,i)=>Math.round(i*(parts.length-1)/(labels.length-1)));
  const flow=kind==='stroom'&&x.part.scenarios;
  return '<section class="explain '+esc(kind)+'"><div class="overline">'+group+' · '+esc(x.u.title)+'</div>'+
    '<div class="stages">'+labels.map((label,i)=>button('part/'+steps[i],
    '<i>'+('0'+(i+1)).slice(-2)+'</i><span>'+esc(label)+'</span>',steps[i]===x.i?'active':'')).join('')+'</div>'+
    (flow?'<div class="money"><label>Betaling van de stad <select id="scenario">'+flow.map((v,i)=>'<option value="'+i+'">'+esc(v.name)+'</option>').join('')+'</select></label><output aria-live="polite"></output></div>':'')+
    '<div class="compare" aria-live="polite"></div></section>';
}
function voicePanel(){
  return '<div class="listen"><span role="status"></span><select aria-label="Lokale stem"></select><select aria-label="Spreeksnelheid">'+
    [0.8,1,1.2,1.5].map(n=>'<option '+(n===1?'selected':'')+'>'+n+'</option>').join('')+'</select>'+button('play','Voorlezen')+button('pause','Pauze')+'</div>';
}
function initVoice(view,x,signal){
  const box=view.querySelector('.listen');
  if(!box)return;
  const synth=window.speechSynthesis,[voice,rate]=box.querySelectorAll('select'),[play,pause]=box.querySelectorAll('button');
  let list=[],current;
  const status=box.querySelector('span');
  function refresh(){
    list=(synth?.getVoices()||[]).filter(v=>v.localService&&/^nl(-|$)/i.test(v.lang));
    status.textContent=list.length?'Lokale systeemstem':'Geen lokale Nederlandse stem beschikbaar. Je kunt hier verder lezen.';
    for(const el of [voice,rate,play,pause])el.hidden=!list.length;
    voice.replaceChildren(...list.map((v,i)=>new Option(v.name+' · '+v.lang,i)));
    pause.disabled=!current;
  }
  refresh();
  synth?.addEventListener('voiceschanged',refresh,{signal});
  play.onclick=()=>{
    if(!list[voice.value]?.localService)return;
    synth.cancel();
    const text=x.part.text,u=new SpeechSynthesisUtterance(text);
    current=u;u.voice=list[voice.value];u.lang=u.voice.lang;u.rate=Number(rate.value);
    pause.disabled=false;pause.textContent='Pauze';
    const body=view.querySelector('.readtext');
    u.onboundary=e=>{
      if(current!==u||!body.isConnected)return;
      const mark=document.createElement('mark'),end=e.charIndex+(e.charLength||1);
      mark.textContent=text.slice(e.charIndex,end);body.replaceChildren(text.slice(0,e.charIndex),mark,text.slice(end));
    };
    u.onend=u.onerror=e=>{
      if(current!==u)return;
      body.textContent=text;pause.disabled=true;current=null;
      if(e.error)status.textContent='Voorlezen lukt hier niet. De tekst blijft beschikbaar.';
    };
    synth.speak(u);
  };
  pause.onclick=()=>{if(synth.paused){synth.resume();pause.textContent='Pauze'}else{synth.pause();pause.textContent='Hervat'}};
  return ()=>{if(current){current=null;synth.cancel()}};
}

export async function ephemeris(view,env){
  const {local,profileCode:profile,signal,go,note,path}=env;
  const entry=path[1]==='ephemeris';
  view.classList.add('dayview');
  view.innerHTML='<div class="dailyPage" role="status">Je studiesessie opent…</div>';
  const fallback=reason=>{
    view.innerHTML='<div class="dailyPage">'+heading('Athenaeum','Vandaag')+'<p>'+esc(reason)+'</p><a class="major" href="#vandaag">Klassieke studieomgeving →</a> <a href="#wijk">Terug naar de wijk</a></div>';
  };
  let courses,cards;
  try{courses=await lessonsOf(local,signal);cards=library(courses)}
  catch{if(!signal.aborted)fallback('Het pakket kon niet worden gecontroleerd. Open opnieuw vanuit de oorspronkelijke privéversie.');return}
  if(signal.aborted)return;
  if(!cards.length){fallback('De besloten kaarten zijn beschikbaar in het lokale studiepakket.');return}
  const byId=new Map(cards.map(x=>[x.id,x]));
  const db=journal(profile,courses,cards),{prefs,saved}=db;
  let state,run=db.current(),page,stopVoice,localEvents,listen=false;
  const legacy=[...env.progress.values()].map(r=>r.at).filter(Number.isFinite);
  const prerequisites=item=>(item.missing||[]).map(id=>{
    const x=cards.find(card=>card.ks.some(k=>k.id===id));
    return x?'<details><summary>Voorkennis · '+esc(x.part.title)+'</summary><p>'+esc(x.part.text)+'</p>'+evidence(x)+'</details>':'';
  }).join('');
  const $=s=>view.querySelector(s);
  const now=()=>Date.now();
  function refresh(){localEvents=db.notes();state=replay(courses,db.logs(),localEvents,now())}
  const propose=(mode,first='')=>plan(cards,state,{...prefs,minutes:mode==='review'?Math.min(15,Math.max(5,prefs.minutes)):prefs.minutes,saved:[...saved],mode,first});
  const currentCard=()=>byId.get(run?.items[run.index].id);
  const selectedQuestion=()=>currentCard().pool.find(q=>q.id===run.items[run.index].question);
  function persist(){db.hold(run);warning()}
  function warning(){
    if(db.fault&&$('.localwarn'))$('.localwarn').hidden=false;
  }
  function show(name,content){
    stopVoice?.();stopVoice=null;page=name;
    view.innerHTML='<div class="dailyPage '+name+'"><p role="alert" class="localwarn" hidden>Opslag is niet betrouwbaar. Exporteer je pogingen voor je afsluit. '+button('export','Exporteer')+'</p>'+content+'</div>';
    warning();view.scrollTop=0;
    const h=$('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
  }
  signal.addEventListener('abort',()=>stopVoice?.(),{once:true});
  function today(){
    refresh();
    const items=propose('daily'),next=run?.items[run.index]||items[0],x=byId.get(next.id);
    const ongoing=courses.flatMap(c=>(db.logs().get(c.id)||[]).filter(a=>a.unit&&a.exam==null&&a.time<=state.now).map(a=>({a,c}))).sort((a,b)=>b.a.time-a.a.time)[0];
    const resume=ongoing&&cards.find(y=>y.c===ongoing.c&&y.u.id===ongoing.a.unit);
    const done=prefs.done===dayKey(now()),count=cards.filter(c=>!state.exposure.has(c.id)).length;
    const source=local.plates?.['020']||new URL('../../assets/sources/rome/plate-020.jpg',import.meta.url).href;
    const seq=run?run.items.slice(run.index):items;
    const mode=run?'Hervat je sessie':done?'Nog een selectie':'Start mijn selectie';
    show('today','<div class="dayhead"><div>'+heading(stamp(),'Vandaag')+'</div>'+button('prefs',icon('settings')+'<span>Voorkeuren</span>','soft')+'</div>'+
      '<div class="spread"><div><article class="hero"><img alt="" src="'+esc(source)+'">'+emblem(0)+
      '<div class="heroCopy"><div class="overline">Ephemeris &nbsp; / &nbsp; '+(run?'Hervatten':done?'Vandaag afgerond':'Late Republiek')+'</div>'+
      '<h2>'+esc(x.part.title)+'</h2><p>'+seq.length+' '+(seq.length===1?'inzicht':'inzichten')+' · '+minutesOf(seq)+'</p>'+
      button('start',mode+' '+icon('right'),'major')+'</div></article><small class="credit">Pompeius · Tryde, in J.C. Stobart (1912), pl. XIV, p. 104</small>'+
      '<div class="timepick"><span>Studietijd</span><div>'+[2,5,10,15,30,45].map(n=>button('time/'+n,n+'',n===prefs.minutes?'active':'')).join('')+'</div><span>min</span></div>'+
      '<div class="numbers">'+[['Te herhalen',state.due.length],['Nieuwe kaarten',count],['Dagen op rij',streak([...state.days,...legacy],now())]].map(([t,n])=>'<div><strong>'+n+'</strong>'+t+'</div>').join('')+'</div></div>'+
      '<aside class="list"><h2>Zelf kiezen</h2>'+linkRow('discover','Ephemeris · Ontdekken','Een nieuw inzicht · 1–5 min')+linkRow('review','Praeceptor · Herhalen',state.weak.length+' lastige onderdelen · 5–15 min')+
      (resume?linkRow('resumeLesson/'+resume.id,'Hervat je les',resume.u.title+' · '+resume.c.title):'')+
      linkRow('series','Minilessen',courses.reduce((n,c)=>n+c.units.length,0)+' thema’s in Rome')+linkRow('deep','Verdiepen','Volledige les en open vragen')+
      linkRow('listen','Luisteren','Controleer lokale stemmen')+linkRow('saved','Bewaard',saved.size+' inzichten')+
      linkRow('map','Leren en examens','Kenniskaart en resultaten')+'</aside></div>'+
      '<footer>Raamlicht toont studieactiviteit. Alleen toetsbare prestaties tellen voor beheersing. <a href="#vandaag">Klassieke Vandaag ↗</a></footer>');
  }
  const top=()=>button('today','← Vandaag','backday');
  function preferences(){
    show('preferences',top()+heading('Op dit apparaat','Voorkeuren')+
      '<label>Studieprioriteit<select id="focus"><option value="">Beide proeflessen</option>'+courses.map(c=>'<option value="'+esc(c.id)+'">'+esc(c.title)+'</option>').join('')+'</select></label>'+
      '<label>Gewenst aandeel herhaling<select id="mix">'+[0,25,50,75,100].map(n=>'<option value="'+n+'">'+n+'%</option>').join('')+'</select></label>'+
      '<p>Bij onvoldoende herhaling vul ik de selectie met andere kaarten. De beschikbare collectie omvat nu uitsluitend Rome.</p>'+
      '<label><input type="checkbox" id="priority"> Geef bewaarde inzichten voorrang</label>'+
      '<label><input type="checkbox" id="startHere"> Open meteen in Vandaag</label>'+
      button('apply','Opslaan','major')+'<h2>Lokale voortgang</h2><p>Profiel '+esc(profile)+'. Gebruik op gedeelde computers aparte browserprofielen. Dit bestand is niet versleuteld.</p>'+
      '<p>De overdracht bevat pogingen, leesmarkeringen, kaartactiviteit en bladwijzers. Concepten en lopende sessies blijven op dit apparaat.</p>'+
      button('export','Exporteer','soft')+'<label>Voortgang samenvoegen<input type="file" id="restore" accept=".json"></label><div id="confirm" role="status"></div>');
    $('#focus').value=prefs.focus;$('#mix').value=prefs.review;$('#priority').checked=prefs.priority;$('#startHere').checked=prefs.start;
    $('#restore').onchange=async e=>{
      const message=$('#confirm');
      try{
        const data=JSON.parse(await e.target.files[0].text()),r=db.restore(data);
        message.textContent=r.added+' nieuwe registraties · '+r.skipped+' overgeslagen · '+r.conflicts+' conflicten.';
        if(!r.conflicts){
          const confirm=document.createElement('button');confirm.textContent='Bevestig samenvoegen';confirm.className='major';
          confirm.onclick=()=>{
            confirm.disabled=true;
            studyWrite(profile,()=>{
              try{
                const result=db.restore(data,true);
                if(signal.aborted)return;
                run=db.current();today();note(result.conflicts?'Conflict. Niets gewijzigd.':'Overdracht verwerkt.');
              }catch(err){
                message.textContent='Overdracht gestopt. '+err.message;warning();
              }
            });
          };
          message.append(confirm);
        }
      }catch{message.textContent='Controleer gebruikersprofiel, formaat en versies. Er is niets gewijzigd.'}
    };
  }
  function coursesPage(mode){
    const deep=mode==='deep';
    show('collection',top()+heading('Paideia · Rome',deep?'Verdiepen':'Minilessen')+
      courses.map(c=>'<section><h2>'+esc(c.title)+'</h2>'+(deep?'<a class="soft" href="#wijk/paideia/les/'+esc(c.id)+'">Volledige les →</a>':'')+
      c.daily.series.map(b=>{
        const x=cards.find(x=>x.block===b);
        return linkRow((deep?'unit/':'mini/')+x.id,x.u.title,b.parts.length+' kaarten · '+(deep?'open opdracht':minutesOf(mini(b))));
      }).join('')+'</section>').join(''));
  }
  function mini(b){
    return cards.filter(x=>x.block===b).map(x=>{
      const q=choose(x,state);return {id:x.id,unit:x.u.id,question:q.id,version:q.version,reason:'Miniles',seconds:x.seconds+(q.sequence?55:30)};
    });
  }
  function shelf(){
    show('collection',top()+heading('Mijn collectie','Bewaarde inzichten')+
      ([...saved].map(id=>byId.get(id)).filter(Boolean).map(x=>linkRow('one/'+x.id,x.part.title,x.c.title)).join('')||'<p>Bewaar een inzicht tijdens het lezen om het hier terug te vinden.</p>'));
  }
  function overview(){
    refresh();
    const list=[...state.skills.values()];
    const count=f=>list.filter(f).length;
    const rows=list.filter(k=>k.intro).sort((a,b)=>Number(b.weak)-Number(a.weak)||(a.due||Infinity)-(b.due||Infinity));
    const exams=new Map();
    for(const {a,c} of state.exams){
      const key=c.id+'/'+a.exam;
      if(!exams.has(key))exams.set(key,{c,start:a.exam,auto:0,max:0,self:0});
      const r=exams.get(key);if(a.self)r.self++;else{r.auto+=a.earned;r.max+=a.max}
    }
    const diagnosis=k=>{
      const r=k.coverage,issues=[...k.mistakes.values()].sort((a,b)=>b.count-a.count||b.last-a.last);
      const x=cards.find(x=>x.skills.includes(k.id));
      return '<details class="skill"><summary>'+esc(k.description)+'</summary>'+
        '<p>'+r.exercises.size+' gerichte oefenvarianten · '+r.auto.size+' automatisch · '+r.tests.size+' toetsvarianten</p>'+
        (r.gaps.length?'<p>Nog nodig voor dekking · '+esc(r.gaps.join(', '))+'</p>':'')+
        '<p>'+k.count+' pogingen · '+k.assisted+' met hulp · '+k.study+' na uitleg of onbekend · '+k.self+' zelf beoordeeld · '+k.links+' over verbanden</p>'+
        '<p>'+k.success+' verschillende gespreide successen in deze reeks · '+k.transfer+' zelfstandige toepassingen in totaal</p>'+
        (k.delayed.length?'<h3>Uitgestelde pogingen</h3>'+k.delayed.slice(-5).reverse().map(d=>'<p>'+shortDate(d.time)+' · na '+Math.floor(d.days)+' d · '+(d.correct?'juist':'fout')+' · '+(d.repeat?'bekende variant':'andere variant in deze reeks')+'</p>').join(''):'<p>Nog geen uitgestelde meting.</p>')+
        issues.map(e=>'<p><b>'+e.count+' × '+esc(e.reason)+'</b><br>'+esc(e.feedback)+'</p>').join('')+
        (x?button('focusSkill/'+k.id,'Oefen gericht','soft'):'')+'</details>';
    };
    show('overview',top()+heading('Rome · Paideia','Leren en examens')+
      '<div class="numbers"><div><strong>'+rows.length+'</strong>Geïntroduceerd</div><div><strong>'+count(k=>k.independent)+'</strong>Zelfstandig juist</div><div><strong>'+count(k=>k.mastered)+'</strong>Oefencriterium gehaald</div></div>'+
      '<p>'+count(k=>k.count>1)+' herhaald · '+count(k=>k.self)+' met zelfbeoordeling · '+count(k=>k.weak)+' lastig · '+state.due.length+' aan herhaling toe</p>'+
      '<p>Drie verschillende vraagfamilies, minstens één toepassing en telkens 24 uur afstand tot eerdere studie of pogingen. Hulp en zelfbeoordeling tellen apart. Dit oefencriterium bewijst geen duurzame beheersing. Voor '+count(k=>k.eligible)+' van de '+list.length+' onderdelen bevat de huidige bank voldoende gerichte oefen- en toetsvarianten volgens de technische controle.</p>'+
      '<details><summary>Dekking en foutenanalyse · '+list.length+' onderdelen</summary>'+list.map(diagnosis).join('')+'</details>'+
      '<h2>Kenniskaart</h2>'+ (rows.map(k=>{
        const x=cards.find(x=>x.skills.includes(k.id));
        return linkRow('one/'+x.id,k.description,[k.weak?'Opnieuw oefenen':k.mastered?'Oefencriterium gehaald':k.independent?'Zelfstandig juist':k.self?'Zelfbeoordeling':'Gelezen',
          k.count+' pogingen'+(k.eligible?'':' · beperkt toetsbaar'),k.due?(k.due<=state.now?'Herhaal nu':'Herhaal '+shortDate(k.due)):'Nog geen planning'].join(' · '));
      }).join('')||'<p>Je eerste gelezen kaart of poging verschijnt hier.</p>')+
      '<h2>Leerdoelen en toetsing</h2>'+courses.map(c=>'<details><summary>'+esc(c.title)+'</summary>'+
      c.units.map(u=>'<p><b>'+esc(u.title)+'</b> · '+((db.logs().get(c.id).some(a=>a.read&&a.unit===u.id&&a.time<=state.now&&state.now-a.time<30*day))?'Recent doorgenomen':'Geen recente leesmarkering')+'</p>'+
        u.components.map(g=>'<small>'+esc(g.objective)+' · '+state.attempts.filter(a=>a.c===c&&a.q.component===g.id).length+' pogingen · '+c.questions.filter(q=>q.exam&&q.component===g.id).length+' toetsvarianten</small>').join('')).join('')+
      '<a class="soft" href="#wijk/paideia/les/'+esc(c.id)+'/toets">Naar de toets</a></details>').join('')+
      '<p>Geen examendatum gekoppeld in deze proef. Open vragen gebruiken zelfbeoordeling. Toetspogingen blijven apart.</p>'+
      [...exams.values()].map(r=>'<p>'+esc(r.c.title)+' · '+shortDate(r.start)+' · automatisch '+r.auto+'/'+r.max+' · '+r.self+' zelfbeoordelingen</p>').join(''));
  }
  function start(items,mode='daily'){
    if(!items.length){today();note(mode==='review'?'Begin eerst met een kaart of een les.':'Geen nieuwe kaarten beschikbaar.');return}
    if(run&&mode!=='resume'&&!confirm('Je hebt een lopende selectie. Deze vervangen? Gemaakte oefeningen blijven bewaard.'))return;
    if(mode!=='listen')listen=false;
    run={items,index:0,profile,mode,phase:mode==='review'||items[0].cold?'quiz':'read',token:eventId()};
    persist();draw();
  }
  function deepLink(x){
    const q=choose(x,state,true);
    go('wijk/paideia/les/'+x.c.id+'/dag/'+x.u.id+'/'+(q?.id||''));
  }
  function answerOf(x){
    return db.logs().get(x.c.id).find(a=>a.eid===run.token&&a.question===selectedQuestion().id);
  }
  function draw(){
    const x=currentCard(),q=selectedQuestion(),item=run.items[run.index],answer=answerOf(x);
    if(answer)run.phase='result';
    else if(run.phase==='result')run.phase='quiz';
    const i=run.index,n=run.items.length,info=(i+1)+' / '+n+' · '+minutesOf(run.items.slice(i))+' resterend';
    const bar='<div class="readingtop">'+top()+'<span>'+info+'</span>'+button('save',saved.has(x.id)?'✓ Bewaard':'Bewaar','soft')+'</div>'+
      '<progress value="'+(i+Number(!!answer))+'" max="'+n+'" aria-label="Voortgang"></progress>';
    const trail='<div class="trailday">'+button('unit/'+x.id,'Volledige les en open vraag ↗','soft')+button('pauseRun','Later verder')+'</div>';
    if(run.phase==='read'){
      if(!run.opened){db.observe('opened',x);run.opened=true;persist()}
      const first=x.sources.find(s=>s.pages)||x.sources[0];
      show('reading',bar+heading(item.reason+'  /  '+x.c.title,x.part.title)+
        prerequisites(item)+'<p class="readtext">'+esc(x.part.text)+'</p>'+visual(x)+
        '<small class="refline">'+esc(first.label)+' · '+esc(x.u.status)+'</small>'+evidence(x)+
        '<div class="actions">'+button('quiz','Oefen dit inzicht '+icon('right'),'major')+
        button('mark','Gelezen · verder')+button('audio','Luisteren','soft')+'</div>'+
        (listen?voicePanel():'')+trail);
      if(listen)stopVoice=initVoice(view,x,signal);
      const selector=$('#scenario');
      if(selector){
        selector.onchange=()=>{
          const v=x.part.scenarios[Number(selector.value)];
          $('.money output').innerHTML=[['Rome',v.rome],['Marge vóór kosten',v.city-v.rome],['Stad bespaart',x.part.scenarios[0].city-v.city]].map(([label,value])=>
            '<span>'+label+' <b>'+value+'</b><meter min="0" max="'+x.part.scenarios[0].city+'" value="'+value+'"></meter></span>').join('');
        };selector.onchange();
      }
      return;
    }
    if(run.phase==='quiz'){
      if(!run.seen){db.observe('viewed',x,q);run.seen=true;persist()}
      if(q.sequence&&!run.order){run.order=initialOrder(q.sequence);persist()}
      const order=run.order||[];
      const input=q.options?q.options.map((option,j)=>'<label class="option"><input type="radio" name="choice" value="'+j+'" '+(run.selected===j?'checked':'')+' required><span>'+esc(option)+'</span></label>').join(''):
        order.map((s,j)=>'<div class="order"><span>'+esc(s)+'</span>'+button('up/'+j,'↑<span class="sr"> Naar boven · '+esc(s)+'</span>')+button('down/'+j,'↓<span class="sr"> Naar beneden · '+esc(s)+'</span>')+'</div>').join('');
      show('reading',bar+heading(levels[q.level-1]+' · '+q.type,q.prompt)+
        '<form id="task">'+input+'<div class="actions"><button class="major" type="submit">Controleer '+icon('right')+'</button>'+button('hint','Toon uitleg')+'</div></form>'+
        (run.hint?'<p class="readtext">'+esc(x.part.text)+'</p><small>Deze poging telt als oefening met hulp.</small>':'')+trail);
      $('#task').onchange=e=>{run.selected=Number(e.target.value);persist()};
      $('#task').onsubmit=e=>{
        e.preventDefault();
        const value=q.options?Number(new FormData(e.target).get('choice')):order;
        const a=attemptEvent(x.c,profile,q,value,{id:run.token,hint:!!run.hint,studied:!!run.opened});
        const form=e.target;
        form.querySelector('[type=submit]').disabled=true;
        studyWrite(profile,()=>{
          const result=db.append(x.c,a);
          if(signal.aborted||run?.token!==a.eid||!form.isConnected)return;
          if(result.conflicts){note('Poging botst met een andere registratie. Heropen de sessie.');return}
          run.phase='result';persist();refresh();draw();
        });
      };
      return;
    }
    const got=answer.earned===answer.max;
    const review=q.knows.map(k=>state.skills.get(k+'@'+x.c.knowledge.find(v=>v.id===k).version)?.due).filter(Boolean);
    show('reading',bar+heading(answer.hint?'Met uitleg':'Automatisch nagekeken',got?'Juist':'Bekijk de redenering')+
      '<small>Jouw antwoord · '+esc(q.options?q.options[answer.answer]:answer.answer.join(' → '))+'</small><p class="readtext">'+esc(q.options?q.explain[answer.answer]:q.sequence.join(' → '))+'</p>'+
      '<div class="modelanswer"><small>Modelantwoord</small><p>'+esc(q.model)+'</p></div><p>'+esc(q.feedback)+'</p>'+
      (review.length?'<p>Volgende herhaling · '+shortDate(Math.min(...review))+'</p>':'')+
      '<div class="actions">'+button('next',i+1===n?'Sessie afronden':'Volgend inzicht →','major')+button('unit/'+x.id,'Verdiep in de les ↗','soft')+'</div>'+
      '<details><summary>Vindplaatsen bij deze vraag</summary>'+q.refs.map(id=>x.c.sources.find(s=>s.id===id)).filter(Boolean).map(s=>'<p>'+esc(s.label)+' · '+esc(s.note)+'</p>').join('')+'</details>'+evidence(x));
  }
  function advance(){
    if(run.index+1<run.items.length){
      run={profile,items:run.items,index:run.index+1,mode:run.mode,phase:run.mode==='review'||run.items[run.index+1].cold?'quiz':'read',token:eventId()};
      persist();refresh();draw();return;
    }
    const n=run.items.length;
    if(run.mode==='daily'){prefs.done=dayKey(now());db.save()}
    run=null;persist();refresh();
    const due=[...state.skills.values()].filter(k=>k.due>now()).sort((a,b)=>a.due-b.due)[0];
    show('finished',heading('Ephemeris · '+stamp(),'Sessie afgerond')+
      '<p class="readtext">'+n+' '+(n===1?'inzicht':'inzichten')+' doorgenomen. '+(due?'Volgende geplande herhaling op '+shortDate(due.due)+'.':'Je kunt hier stoppen.')+'</p>'+
      '<div class="actions">'+button('today','Naar Vandaag','major')+button('map','Bekijk kenniskaart','soft')+'<a href="#wijk">Naar het plein</a></div>');
  }
  view.addEventListener('click',e=>{
    const el=e.target.closest('[data-do]');if(!el)return;
    const [action,...rest]=el.dataset.do.split('/'),arg=rest.join('/'),x=currentCard();
    switch(action){
      case 'today':case 'pauseRun':today();break;
      case 'start':listen=false;if(run)draw();else start(propose('daily'));break;
      case 'review':case 'discover':listen=false;start(propose(action).slice(0,action==='discover'?1:Infinity),action);break;
      case 'listen':listen=true;if(run&&run.phase!=='read'){note('Luisteren is beschikbaar tijdens het lezen. Hervat eerst je lopende oefening.');break}if(run)draw();else start(propose('daily').slice(0,1),'listen');break;
      case 'focusSkill':{
        const k=state.skills.get(arg);
        const y=cards.find(y=>y.skills.includes(k.id)&&y.pool.some(q=>q.knows.length===1&&q.knows[0]===k.original&&(q.options||q.sequence)));
        if(!y){note('Geen gerichte automatische oefening beschikbaar.');break}
        const q=choose({...y,pool:y.pool.filter(q=>q.knows.length===1&&q.knows[0]===k.original)},state);
        start([{id:y.id,unit:y.u.id,question:q.id,version:q.version,reason:'Praeceptor',seconds:60,cold:true}],'review');break;
      }
      case 'one':start(mini(byId.get(arg).block).filter(i=>i.id===arg),'one');break;
      case 'deep':case 'series':coursesPage(action);break;
      case 'resumeLesson':{const y=byId.get(arg);go('wijk/paideia/les/'+y.c.id+'/dag/'+y.u.id+'/');break}
      case 'unit':deepLink(byId.get(arg));break;
      case 'mini':start(mini(byId.get(arg).block),'mini');break;
      case 'map':overview();break;
      case 'time':prefs.minutes=Number(arg);db.save();today();if(run)note('Deze tijd geldt vanaf je volgende selectie.');break;
      case 'saved':shelf();break;
      case 'prefs':preferences();break;
      case 'apply':Object.assign(prefs,{focus:$('#focus').value,review:Number($('#mix').value),priority:$('#priority').checked,start:$('#startHere').checked});db.save();today();break;
      case 'export':{
        const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db.backup())],{type:'application/json'}));
        a.download='Athenaeum-voortgang.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);break;
      }
      case 'save':if(saved.has(x.id))saved.delete(x.id);else saved.add(x.id);
        db.save();el.textContent=saved.has(x.id)?'✓ Bewaard':'Bewaar';warning();break;
      case 'audio':listen=!listen;draw();$('.listen')?.scrollIntoView({block:'nearest'});break;
      case 'part':{
        const y=cards.find(c=>c.block===x.block&&c.i===Number(arg));
        $('.compare').innerHTML='<b>'+esc(y.part.title)+'</b><p>'+esc(y.part.text)+'</p>'+evidence(y);
        $('.stages').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b===el));break;
      }
      case 'mark':db.observe('marked',x);advance();break;
      case 'quiz':db.observe('read',x);run.phase='quiz';persist();draw();break;
      case 'hint':if(!run.hint)db.observe('hint',x,selectedQuestion());run.hint=true;persist();draw();break;
      case 'up':case 'down':{
        const seq=selectedQuestion().sequence,j=Number(arg),k=j+(action==='up'?-1:1);
        if(k<0||k>=seq.length)return;
        [run.order[j],run.order[k]]=[run.order[k],run.order[j]];
        persist();draw();view.querySelector('[data-do="'+action+'/'+k+'"]').focus();break;
      }
      case 'next':advance();break;
    }
  },{signal});
  view.parentNode.querySelector('[aria-label="Vandaag"][href]')?.addEventListener('click',e=>{
    if(path[1]==='vandaag'){e.preventDefault();today()}
  },{signal});
  view.parentNode.querySelector('[aria-label="Ephemeris"][href]')?.addEventListener('click',e=>{
    if(entry){e.preventDefault();if(run)draw();else today()}
  },{signal});
  refresh();
  if(entry&&run)draw();
  else if(entry&&prefs.done!==dayKey(now()))start(propose('daily'));
  else if(path[2]==='kennis')overview();
  else today();
}
