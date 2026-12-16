import {ephemeris} from '../daily/ephemeris.mjs';
import {dailyKey,dailyRead} from '../daily/journal.mjs';
import {buildings,paths} from '../catalog.mjs';
import {activity,ids,light} from './model.mjs';
import {icon,planArt} from './art.mjs';
import {zone} from './zone.mjs';
import {exhibit,esc} from './rooms.mjs';
const storeKey='athenaeum/v2/court';
const titles=Object.fromEntries(ids.map((id,i)=>[id,buildings[i]]));
const getPrefs=()=>{
 try{
   const p=JSON.parse(localStorage.getItem(storeKey))||{};
   return {quality:['plan','high','low'].includes(p.quality)?p.quality:'auto',
     hour:['8','11','18','23'].includes(p.hour)?p.hour:'',
     season:['lente','zomer','herfst','winter','uit'].includes(p.season)?p.season:'',
     still:p.still===true};
 }catch{return {}}
};
const setPrefs=p=>{try{localStorage.setItem(storeKey,JSON.stringify(p));return true}catch{return false}};
let current=-1;
const opts=(list,value)=>list.map(([k,label])=>`<option value="${k}" ${String(k)===String(value)?'selected':''}>${label}</option>`).join('');
const tiny=(k,name,link,label='')=>`<${link?'a href="#'+link+'"':'button data-pane="'+k+'"'} title="${name}" aria-label="${name}">${icon(k)}${label?'<span>'+label+'</span>':''}</${link?'a':'button'}>`;
const media=()=>matchMedia('(prefers-reduced-motion: reduce)');
export function mount(root,env){
 const {path,records,profile,lessons,packs,privateData,base,progress,extra}=env;
 const [,route='',key='',tab='']=path;
 const daily=['vandaag','ephemeris'].includes(route);
 const page=ids.includes(route)||daily?route:'';
 const sub=page==='paideia'?key:'';
 const local=privateData||{courses:[]};
 const idx=ids.indexOf(page);
 const profileCode=profile?.id||new URLSearchParams(location.search).get('profiel')||'lokaal';
 const state=buildings.map(()=>[]);
 const courseEvents=new Map();
 for(const c of local.courses){
   try{
     const arr=JSON.parse(localStorage.getItem('athenaeum/paideia/local/'+c.id+'/'+c.version+'/'+(profileCode==='lokaal'?'':'profiel/'+encodeURIComponent(profileCode)+'/')+'events')||'[]');
     const dates=arr.filter(x=>x.read||x.question).map(x=>x.time);
     courseEvents.set(c.id,dates);
     for(const t of dates)state[0].push(t);
     for(const e of arr)if(e.exam)state[5].push(e.time);
   }catch{}
 }
 const notes=dailyRead(dailyKey(profileCode)+'/notes',[]);
 if(Array.isArray(notes))for(const e of notes){
   if(e?.profile===profileCode&&['read','marked'].includes(e.kind))state[0].push(e.time);
 }
 const byId=new Map(lessons.map(l=>[l.id,l]));
 for(const [id,row] of progress){
   const item=byId.get(id);
   if(item)state[['la','grc','it','fr','en'].includes(item.track)?1:item.track==='knowledge'?3:item.track==='traditio'?4:0].push(row.at);
 }
 for(const rec of records)if(profile&&rec.profile===profile.id&&rec.kind==='exam')state[5].push(rec.at);
 const states=state.map(arr=>activity(arr));
 const prefs=getPrefs(),reduce=media();
 root.dataset.lite=String(prefs.quality==='low'||innerWidth<700);
 const exam=sub==='les'&&path[4]==='toets';
 const parent=path[4]==='dag'?'wijk/ephemeris':route==='ephemeris'?'wijk/vandaag':exam?'wijk/examens':sub==='les'?'wijk/paideia/rome':sub?'wijk/paideia':page?'wijk':'vandaag';
 const go=target=>{if(location.hash==='#'+target)env.refresh();else location.hash=target};
 const crumb=sub==='les'?local.courses.find(c=>c.id===tab)?.title:sub==='historiai'?'Historiai':sub==='rome'?'Rome':null;
 const label=daily?(route==='ephemeris'?'Ephemeris':'Vandaag'):page?(exam?'Examens':titles[page])+(sub?'  /  '+(crumb||paths[Number(sub)]?.name||''):''):'Academische wijk';
 const hud=root.querySelector('.hud');
 root.dataset.page=page;
 delete root.dataset.destination;
 root.className=(prefs.still||reduce.matches)?'still':'';
 root.innerHTML=`<header class="hud ${page?'':'glaze'}">
 <a class="sig" href="#wijk" aria-label="Athenaeum · Naar de wijk">${icon('temple')}<span>Athenaeum</span></a>
 <div class="trail">${page?`<a class="back" title="Terug" aria-label="Terug" href="#${parent}">${icon('back')}</a>`:'<b>·</b>'}<span>${esc(label)}</span></div>
 <nav class="tools" aria-label="Snel naar">${tiny('search','Zoeken',null,'Zoeken').replace('data-pane','class="finder" data-pane')}${tiny('sun','Vandaag',local.courses.length?'wijk/vandaag':'vandaag','Vandaag')}${local.courses.length?tiny('book','Ephemeris','wijk/ephemeris','Ephemeris'):''}${tiny('bars','Studievoortgang')}${tiny('bell','Meldingen','meer/meldingen')}${tiny('settings','Beeld en instellingen')}${tiny('user','Profiel')}</nav></header>
 <section class="court-view" tabindex="-1" aria-label="${esc(label)}"></section>
 <dialog class="sheet" aria-labelledby="sheet-title"></dialog><div class="message" role="status"></div>`;
 if(hud&&hud.querySelector('[aria-label="Ephemeris"]')?.tagName===root.querySelector('[aria-label="Ephemeris"]')?.tagName){
   hud.classList.toggle('glaze',!page);
   hud.querySelector('.trail').replaceWith(root.querySelector('.trail'));
   root.querySelector('.hud').replaceWith(hud);
 }
 const view=root.querySelector('.court-view'),sheet=root.querySelector('dialog'),notice=root.querySelector('.message');
 const abort=new AbortController(),{signal}=abort;
 let live,interval,noteTimer,closed=false;
 function note(text){notice.textContent=text;clearTimeout(noteTimer);noteTimer=setTimeout(()=>notice.textContent='',4000)}
 function clean(){closed=true;abort.abort();live?.destroy();clearInterval(interval);clearTimeout(noteTimer)}
 const time=()=>light(new Date(),prefs.hour||null);
 function settings(){
   const select=(title,code,rows,value)=>`<label>${title}<select data-option="${code}">${opts(rows,value)}</select></label>`;
   return select('Weergave','quality',[['auto','Automatisch'],['plan','2D · plattegrond'],['low','3D · licht'],['high','3D · fijn']],prefs.quality||'auto')+
   select('Licht','hour',[['','Lokale tijd'],[8,'Ochtend'],[11,'Dag'],[18,'Avond'],[23,'Nacht']],prefs.hour)+
   select('Seizoen','season',[['','Lokaal seizoen'],['lente','Lente'],['zomer','Zomer'],['herfst','Herfst'],['winter','Winter'],['uit','Geen decoratie']],prefs.season)+
   `<label>Minder beweging<input data-option="still" type="checkbox" ${prefs.still||reduce.matches?'checked':''} ${reduce.matches?'disabled':''}></label>
   <p>${reduce.matches?'Je toestel vraagt om minder beweging. ':''}Bij minder beweging opent de plattegrond. Je leest en oefent op dezelfde plaats verder.</p>
   <button class="primary" data-save>Toepassen</button>
   ${location.protocol!=='file:'&&navigator.serviceWorker?'<button class="secondary" data-offline>3D en Romeinse platen offline bewaren of herstellen</button><p class="feedback" role="status"></p>':''}<a href="#meer">Alle instellingen en offlinebestanden →</a>`;
 }
 async function pane(key){
   const headings={settings:'Weergave',sun:'Licht en seizoen',moon:'Licht en seizoen',search:'Zoeken',bars:'Studieactiviteit',user:'Mijn profiel'};
   const body=key==='search'?' <input type="search" aria-label="Zoeken in Athenaeum" placeholder="Gebouw of les"><div class="matches"></div>':
    key==='bars'?buildings.map((name,i)=>`<div class="row">${name}<span>${states[i].label}</span></div>`).join('')+'<p>Verlichte ramen tonen recente activiteit. Beheersing vergt afzonderlijke toetsgegevens.</p><a href="#voortgang">Leren en examens →</a>':
    key==='user'?`<p>${esc(profile?.name||'Lokaal profiel')}</p><button class="primary" data-profile>Account en profielen</button><a href="#meer">Instellingen en synchronisatie →</a>`:settings();
   sheet.innerHTML=`<button class="sq" aria-label="Sluiten" data-dismiss>${icon('close')}</button><h2 id="sheet-title">${headings[key]}</h2>${body}`;
   sheet.showModal();
   const input=sheet.querySelector('[type=search]');
   if(!input)return;
   input.focus();
   const results=sheet.querySelector('.matches');
   const find=()=>{
     const q=input.value.trim().toLocaleLowerCase('nl');
     if(local.discovery&&q===local.discovery){
       results.innerHTML='<section style="background:linear-gradient(112deg,#4c3326,#173832);padding:24px;color:#edce9c"><h3>Aerarium</h3><p>Vergrendeld · Alleen beschikbaar na autorisatie.</p></section>';
       return;
     }
     const hits=[...buildings.map((name,i)=>[name,'wijk/'+ids[i]]),['Historiai','wijk/paideia/historiai'],['Scriptorium','scriptorium'],['Bronnenanalyse','onderzoek'],
       ...local.courses.map(c=>[c.title,'wijk/paideia/les/'+c.id]),...lessons.map(c=>[c.title,'les/'+c.id])].filter(([name])=>name.toLowerCase().includes(q));
     let start=0;
     function append(){
       results.querySelector('button')?.remove();
       results.insertAdjacentHTML('beforeend',hits.slice(start,start+12).map(([title,url])=>`<a href="#${esc(url)}">${esc(title)}</a>`).join(''));
       start+=12;
       if(hits.length>start){
         const more=document.createElement('button');more.textContent='Meer resultaten';more.onclick=append;results.append(more)
       }
     }
     results.textContent=hits.length?'':'Geen resultaten.';append();
   };
   input.oninput=find;find();
 }
 function change(options){
   Object.assign(prefs,options);
   const saved=setPrefs(prefs);
   sheet.close();
   root.dataset.lite=String(prefs.quality==='low'||innerWidth<700);
   if(page){root.classList.toggle('still',!!prefs.still||reduce.matches);note(saved?'Weergave bewaard':'Bewaren niet beschikbaar');return}
   live?.destroy();view.querySelector('canvas')?.remove();showZone();
   if(!saved)note('Deze voorkeur geldt alleen voor de geopende weergave.');
 }
 root.addEventListener('click',e=>{
   const el=e.target.closest('button,a');
   if(!el)return;
   if(el.dataset.pane)pane(el.dataset.pane);
   if(el.hasAttribute('data-offline')){
     const status=sheet.querySelector('.feedback'),worker=navigator.serviceWorker?.controller;
     if(!worker){status.textContent='Herlaad eerst online om offlinegebruik te activeren.';return}
     const channel=new MessageChannel();
     const done=text=>{clearTimeout(timer);channel.port1.close();el.disabled=false;status.textContent=text};
     const timer=setTimeout(()=>done('Geen reactie. Probeer opnieuw zodra je online bent.'),20000);
     el.disabled=true;status.textContent='3D en platen ophalen…';
     channel.port1.onmessage=e=>done(e.data.ok?'3D en platen zijn opgeslagen. Herlaad om een herstelde versie te openen.':'Download onderbroken. Probeer opnieuw zodra je online bent.');
     worker.postMessage({type:'CACHE_DISTRICT'},[channel.port2]);
   }
   if(el.hasAttribute('data-dismiss')||el.tagName==='A')sheet.close();
   if(el.hasAttribute('data-profile')){sheet.close();env.account()}
   if(el.dataset.mode)change({quality:el.dataset.mode});
   if(el.hasAttribute('data-save'))change(Object.fromEntries([...sheet.querySelectorAll('[data-option]:enabled')].map(i=>[i.dataset.option,i.type==='checkbox'?i.checked:i.value])));
 },{signal});
 reduce.addEventListener('change',()=>{if(!page)change({});else root.classList.toggle('still',reduce.matches||!!prefs.still)},{signal});
 let generation=0;
 async function showZone(){
   const turn=++generation;
   const now=time(),season=prefs.season||now.season;
   root.classList.toggle("still",!!prefs.still||reduce.matches);
   if(season!=="uit"&&prefs.quality!=="plan"&&!prefs.still&&!reduce.matches)try{now.palette=(await import('./seasons.mjs')).seasons[season]}catch{}
   if(closed||turn!==generation)return;
   const cam=(k,name,i=k)=>`<button data-camera="${k}" aria-label="${name}" title="${name}">${icon(i)}</button>`;
   view.innerHTML=`<h1 class="sr">Academische wijk</h1><nav aria-label="Zeven gebouwen" class="terrain">
    ${planArt(states)}<div class="sky"></div>${buildings.map((name,i)=>`<a class="pin" href="#wijk/${ids[i]}" data-site="${i}" aria-label="${name}" aria-describedby="state-${i}"><span>${name}</span><small class="sr" id="state-${i}">${states[i].label}</small></a>`).join('')}</nav>
    <div class="clock glaze">${tiny(now.phase==='Nacht'?'moon':'sun','Licht en seizoen',null,now.phase+(season==='uit'?'':' · '+season))}</div>
    <div class="cam glaze" role="group" aria-label="Camera">${cam('left','Links draaien')+cam('right','Rechts draaien','rotate')}<hr>${cam('out','Uitzoomen')+cam('home','Overzicht')+cam('in','Inzoomen')+cam('stop','Beweging afbreken','close')}</div>
    <div class="modes glaze"><button data-mode="plan">2D</button><button data-mode="high">3D</button></div>`;
   live=zone(root,{names:buildings,states,light:now,quality:prefs.quality||'auto',motion:!reduce.matches&&!prefs.still,
     returning:env.returning,
     onEnter(i){current=i;go('wijk/'+ids[i])},
     onMode(space,reason){
       view.querySelectorAll('[data-mode]').forEach(n=>n.setAttribute('aria-pressed',String((n.dataset.mode==='plan')!==space)));
       if(reason)note(reason);
     }});
   if(current>=0)view.querySelector('[data-site="'+current+'"]')?.focus({preventScroll:true});
   clearInterval(interval);
   interval=setInterval(()=>{
     const t=time();
     if(!document.hidden&&!prefs.hour){
       live.refresh(t);
       const label=view.querySelector('.clock span');
       if(label)label.textContent=t.phase+(season==='uit'?'':' · '+season);
     }
   },60000);
   return live.ready;
 }
 view.focus({preventScroll:true});
 if(daily){
   root.dataset.mode='reading';
   clean.ready=ephemeris(view,{...env,profileCode,local,signal,go,note}).catch(error=>{
     if(!closed){view.innerHTML='<p style="padding:2em">Sessie niet geladen. <a href="#wijk">Terug naar het plein</a></p>';console.error(error)}
   });
 }else if(!page){root.dataset.mode='plan';clean.ready=showZone()}
 else{
   current=idx;
   clean.ready=exhibit(view,{...env,lite:prefs.quality==="low"||innerWidth<700,idx,local,key,tab,courseEvents,profileCode,signal,note,go,states}).catch(error=>{
     if(!closed){view.innerHTML='<p style="padding:2em">Dit onderdeel kon niet laden. <a href="#wijk">Terug naar de wijk</a></p>';note('Probeer het opnieuw zodra de verbinding is hersteld.');console.error(error)}
   });
 }
 return clean;
}

// Preserve the shell and HUD. Only the spatial viewport participates in the
// transition. Dispose the old GPU resources before loading the next scene.
export function journey(from,to){
 if(!from||from===to||/^wijk\/(vandaag|ephemeris)/.test(to))return '';
 const map=path=>/^wijk\/paideia(?:\/kaart(?:\/[^/]+)?)?$/.test(path);
 if(from==='wijk')return map(to)?'rise':'enter';
 if(to==='wijk')return map(from)?'land':'retreat';
 if(map(from))return map(to)?'':'dive';
 if(map(to))return 'orbit';
 return from.startsWith('wijk/paideia/les/')?'close':'read';
}
export function navigate(root,env,previous){
 const before=root.dataset.route;
 if(!location.hash&&env.privateData?.courses?.length){
   const profile=env.profile?.id||new URLSearchParams(location.search).get('profiel')||'lokaal';
   if(dailyRead(dailyKey(profile),{}).start===true)env={...env,path:['wijk','vandaag']};
 }
 const to=env.path.join('/'),kind=journey(before,to);
 const prefs=getPrefs(),html=document.documentElement;
 const reduced=media();
 const animate=previous&&kind&&!reduced.matches&&!prefs.still&&prefs.quality!=='plan';
 let remove,transition,closed=false,skipped=false;
 previous?.finish();
 function update(){
   if(closed)return;
   previous?.();previous=null;
   root.dataset.route=to;
   remove=mount(root,{...env,backToAtlas:kind==='orbit',origin:before,returning:!skipped&&animate&&['retreat','land'].includes(kind)&&ids.includes(before.split('/')[1])?current:-1});
   return remove.ready;
 }
 function finish(){
   if(!transition)return;
   if(to==='wijk'){
     skipped=true;
     root.querySelector('.threshold.leaving')?.remove();
   }
   transition.skipTransition();
   end();
 }
 function end(){
   if(!transition)return;
   transition=null;
   delete html.dataset.journey;
   document.removeEventListener('keydown',escape,true);
   reduced.removeEventListener('change',finish);
 }
 function escape(e){if(e.key==='Escape'){finish();e.stopPropagation()}}
 function clean(){closed=true;finish();(remove||previous)?.()}
 clean.finish=finish;
 if(animate)reduced.addEventListener('change',finish);
 // At a doorway the destination already fills the frame. Mount it
 // synchronously and animate only the furnishings, avoiding an empty GPU
 // snapshot between the final WebGL paint and the new interactive layer.
 if(animate&&kind==='enter'&&ids.slice(1).includes(env.path[1])&&root.querySelector('.threshold .gallery')){
   update();
   html.dataset.journey=kind;
   document.addEventListener('keydown',escape,true);
   const actions=['.wall','.shelf'].map((selector,i)=>root.querySelector(selector)?.animate?.([
     {opacity:0,transform:'translateY('+(i?32:14)+'px) scale(.96)'},
     {opacity:1,transform:'none'}
   ],{duration:540,delay:i*90,easing:'cubic-bezier(.2,.6,.22,1)',fill:'backwards'})).filter(Boolean);
   transition={skipTransition(){actions.forEach(a=>a.cancel())}};
   Promise.allSettled(actions.map(a=>a.finished)).then(end);
 }else if(animate&&document.startViewTransition){
   html.dataset.journey=kind;
   document.addEventListener('keydown',escape,true);
   transition=document.startViewTransition(update);
   transition.ready.catch(()=>{});
   transition.finished.then(end,end);
 }else{
   update();
   if(animate){
     document.addEventListener('keydown',escape,true);
     const action=root.querySelector('.court-view').animate?.([
     {opacity:.25,transform:'scale('+(kind==='rise'||kind==='orbit'?1.13:.93)+')'},
     {opacity:1,transform:'scale(1)'}],{duration:680,easing:'cubic-bezier(.22,.6,.23,1)'});
     transition={skipTransition(){action?.cancel()}};
     Promise.resolve(action?.finished).then(end,end);
   }
 }
 return clean;
}
