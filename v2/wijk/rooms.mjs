import {romanExtents,mapMoments,momentsBetween} from './rome.mjs';
import {sphere,regions} from './globe.mjs';
import {buildings,paths} from '../catalog.mjs';
import {icon,mural,compass} from './art.mjs';
import {activity,clamp} from './model.mjs';
export const esc=t=>String(t??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const colours=['#996340','#deb328','#326ba4','#a93730','#397752','#d97028','#8652a1'];
const dates=['Vroege steden en rijken','Nijlvallei en dynastieën','Bronstijd tot Romeins bestuur','Koningstijd tot late oudheid','Late oudheid tot ca. 1500','Eerste verbindingen tot ca. 1800','Revoluties tot heden'];
const areaNames=['Italië','Egeïsche Zee','Nijlvallei','Tweestromenland','West-Europa','Atlantische wereld','Oost-Azië'];
export const areas=[[3,4,5,6],[2,3,4,5,6],[1,2,3,4,5,6],[0,2,3,4,5,6],[3,4,5,6],[5,6],[4,5,6]];
export const pathURL=i=>'wijk/paideia/'+(i===3?'rome':i);
const pathLink=i=>`<a class="pathEntry" href="#${pathURL(i)}" style="--colour:${colours[i]}"><i></i><span>${paths[i].name}<small>${dates[i]}</small></span>${icon('right')}</a>`;
const num=n=>String(n).padStart(2,'0');
const link=(route,title,info='')=>`<a class="rowLink" href="#${esc(route)}"><span>${esc(title)}${info?'<small>'+esc(info)+'</small>':''}</span>${icon('right')}</a>`;
const year=t=>Math.abs(t)+(t<0?' v.Chr.':' n.Chr.');
const viewState=new Map();
function readState(i,groups){
 const init={at:i===3?1:0,filter:'',topic:'',q:'',size:1,current:null,list:false,offset:0};
 try{
   const s=JSON.parse(sessionStorage.getItem('athenaeum/wijk/as/'+i));
   if(!s||!Number.isInteger(s.at)||!groups[s.at]||!Number.isInteger(s.size)||s.size<1||s.size>6||
     typeof s.q!=='string'||typeof s.filter!=='string'||!['','0','1','2'].includes(s.topic)||
     !Number.isSafeInteger(s.offset)||s.offset<0)return init;
   return s;
 }catch{return init}
}
function saveState(i,s){
 viewState.set(i,s);
 try{sessionStorage.setItem('athenaeum/wijk/as/'+i,JSON.stringify(s))}catch{}
}
async function resource(data,file){
 if(data)return data;
 const response=await fetch(new URL(file,import.meta.url));
 if(!response.ok)throw Error('Bestand ontbreekt');
 return response.json();
}
export function coastlines(geo){
 const xy=([x,y])=>[(x+180)*3,270-y*3].map(Math.round).join(' ');
 return geo.geometries.map(g=>(g.type==='Polygon'?[g.coordinates]:g.coordinates).map(poly=>poly.map(r=>'M'+r.map(xy).join('L')+'Z').join('')).join('')).join('');
}
let atlasState,medallion;
// Only camera coordinates and public filters survive a reload in this tab.
// Never serialize the scene, reader, path or profile in the atlas bookmark.
const atlasKey='athenaeum/wijk/atlas';
function atlasBookmark(){
 try{
   const s=JSON.parse(sessionStorage.getItem(atlasKey));
   if(!s||!Number.isInteger(s.area)||s.area< -1||s.area>=areas.length||
      typeof s.flat!=='boolean'||!['-1','0','1','2','3'].includes(s.layer)||
      !['','-60','117','200'].includes(s.epoch)||!Array.isArray(s.pose)||
      s.pose.length!==3||!s.pose.every(Number.isFinite))return;
   const [lon,lat,z]=s.pose;
   if(Math.abs(lon)<=36000&&Math.abs(lat)<=74&&z>=1&&z<=2.15)return s;
 }catch{}
}
// Reuse the projection on return to a dated map. A link to a different
// year must still open its own reconstruction at the default position.
export function atlasViewState(requested,saved){
 if(!requested||saved?.epoch===String(requested.year))return saved;
 return {epoch:String(requested.year),area:-1,layer:'-1',flat:false,pose:[17,39,2.14]};
}
async function atlas(view,env){
 const {signal,local}=env;
 const requested=mapMoments.find(m=>env.path[2]==='kaart'&&String(m.year)===env.path[3]);
 const saved=atlasViewState(requested,env.backToAtlas?atlasState||atlasBookmark():null);
 let area=saved?.area??-1,flat=saved?.flat??false,earth,coast;
 view.innerHTML=`<div class="atlasView"><section class="sea">
 <div class="latitudes"><select class="epoch" aria-label="Kaartlaag">
 <option value="">Zoekgebieden</option><optgroup label="Romeins gebied · reconstructie">
 <option value="-60">Rome · 60 v.Chr.</option><option value="117">Rome · 117 n.Chr.</option><option value="200">Rome · 200 n.Chr.</option></optgroup></select><button class="secondary extent">Vlakke kaart</button></div>
 <div class="mapField"><div class="globe">
 <canvas tabindex="0" aria-label="Wereldbol. Sleep of draai met de pijltoetsen. Home herstelt het overzicht."></canvas>
 <svg class="threads" aria-hidden="true"></svg>
 ${areaNames.map((name,i)=>`<button class="zoneName" data-region="${i}" hidden>${name}</button>`).join('')}</div>
 <div class="flatMap" hidden></div></div>
 <div class="turns"><button class="sq" aria-label="Draai westwaarts">${icon('back')}</button><button class="recenter">Overzicht</button><button class="sq" aria-label="Draai oostwaarts">${icon('right')}</button></div>
 <div class="key">${compass(43)}<span>Zoekgebieden zonder rijksgrenzen · kies bovenaan een jaar voor Rome</span></div></section>
 <div class="folio"><span class="caps">Paideia &nbsp; / &nbsp; Geschiedenis</span><h1>Kies je leerpad</h1>
 <div class="layers"><select aria-label="Periode"><option value="-1">Alle periodes</option><option value="0">Oudheid</option><option value="1">Middeleeuwen</option><option value="2">Vroegmodern</option><option value="3">Modern</option></select>
 <select aria-label="Zoekgebied" class="regionFilter"><option value="-1">Alle regio’s</option>${areaNames.map((name,i)=>`<option value="${i}">${name}</option>`).join('')}</select>
 <button class="secondary reset" aria-label="Wis filters">Wis</button></div>
 <div class="provenance" hidden><p>De rode vlakken geven een vereenvoudigde reconstructie van Romeins gebied. De werkelijke controle kon lokaal variëren. Kleine eilanden en betwiste grenszones zijn op deze schaal niet afzonderlijk weergegeven.</p>
 <small><a target="_blank" rel="noreferrer" href="https://github.com/AWMC/geodata/tree/7ecf8bccea2efe1e1e9df2daf6001942de73fb87/Cultural-Data/political_shading">Ancient World Mapping Center</a> · Barrington Atlas · © OpenStreetMap-bijdragers · <a target="_blank" rel="noreferrer" href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL 1.0</a></small></div>
 <p class="map-title" aria-live="polite"></p><div class="pathList"></div>
 <a href="#wijk/paideia/historiai" class="primary">Historiai · Dossiers ${icon('right')}</a> <a class="secondary" href="#paideia">Alle vakken</a></div></div>`;
 const $=s=>view.querySelector(s),field=$('.globe'),epoch=$('.epoch'),select=$('.layers select'),filter=$('.regionFilter');
 epoch.value=saved?.epoch||'';
 const extent=()=>romanExtents[epoch.value];
 const overview=$('.key span').textContent;
 select.value=saved?.layer||'-1';
 const displayed=i=>+select.value===-1||(+select.value===0?i<4:i===+select.value+3);
 const visible=i=>areas[i].some(displayed);
 function show(){
   const rings=extent();
   $('.layers').hidden=!!rings;
   $('.provenance').hidden=!rings;
   $('.key span').textContent=rings?'Romeins gebied · reconstructie van het AWMC':overview;
   filter.value=String(area);
   for(const option of filter.options)option.disabled=+option.value>=0&&!visible(+option.value);
   $('.pathList').innerHTML=paths.map((_,i)=>displayed(i)&&(area<0||areas[area].includes(i))?pathLink(i):'').join('')||'<p>Geen leerpad voor deze combinatie.</p>';
   $('.map-title').textContent=area===-1?'Alle zoekgebieden':areaNames[area]+' · beschikbare tijdlagen';
   if(rings){
     $('.map-title').textContent=epoch.selectedOptions[0].textContent;
     $('.pathList').innerHTML=pathLink(3);
   }
   $('.extent').textContent=flat?'Wereldbol':'Vlakke kaart';
   field.hidden=flat;$('.turns').hidden=flat;$('.flatMap').hidden=!flat;
   if(flat&&coast){
     const layer=rings?`<path role="button" tabindex="0" data-flat="0" aria-label="Rome" fill="#b4362a" stroke="#ffe0a2" stroke-width=".8" fill-rule="evenodd" d="${rings.map(r=>'M'+r.map(([x,y])=>[540+x*.3,270-y*.3].join(' ')).join('L')+'Z').join('')}"/>`:regions.map(([a,b,col,poly],i)=>visible(i)?`<polygon tabindex="0" role="button" aria-label="${areaNames[i]}" data-flat="${i}" points="${poly.map(([x,y])=>[(180+x)*3,270-y*3].join(',')).join(' ')}" fill="${col}" stroke="${area===i?'white':'#143234'}" stroke-width="2"/>`:'').join('');
     $('.flatMap').innerHTML=`<svg viewBox="0 0 1080 540" aria-label="Vlakke wereldkaart"><path fill="#d2bd8e" fill-rule="evenodd" d="${coast}"/>${layer}</svg>`;
   }
   atlasState={area,flat,layer:select.value,epoch:epoch.value};
 }
 epoch.onchange=()=>{
   select.value='-1';area=-1;show();
   if(extent())earth?.recenter();else earth?.reset();
 };
 function choose(i){
   if(extent()){
     if(i<0)earth?.recenter();
     else $('.pathEntry').click();
     return;
   }
   area=i;show();
   if(i<0)earth?.reset();else earth?.focus(i);
 }
 select.onchange=()=>choose(-1);
 filter.onchange=()=>choose(+filter.value);
 $('.reset').onclick=()=>{select.value='-1';choose(-1)};
 $('.extent').onclick=()=>{flat=!flat;show();if(!flat)extent()?earth?.recenter():area<0?earth?.reset():earth?.focus(area)};
 $('.recenter').onclick=()=>choose(-1);
 $('.turns').firstElementChild.onclick=()=>{area=-1;show();earth?.move(-40)};
 $('.turns').lastElementChild.onclick=()=>{area=-1;show();earth?.move(40)};
 function act(e){
   const el=e.target.closest('[data-region],[data-flat]');if(!el)return;
   choose(+(el.dataset.region??el.dataset.flat));
   if(!e.detail)$('.pathEntry')?.focus();
 }
 $('.mapField').onclick=act;
 $('.flatMap').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();act(e)}};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))choose(-1)},{signal});
 show();
 try{
   coast=local.coast||coastlines(await resource(null,'../../academy/content/atlas-land.json?v=13r9'));
   if(signal.aborted)return;
   earth=sphere(field,coast,{extent,visible,select:choose,signal,still:()=>view.closest('.still')||matchMedia('(prefers-reduced-motion: reduce)').matches,
     lightweight:env.lite,selected:area,initial:saved?.pose??(extent()?[17,39,2.14]:area<0?[19,29,1]:[...regions[area].slice(0,2),1.68])});
   signal.addEventListener('abort',()=>{
     atlasState.pose=earth.position();
     try{sessionStorage.setItem(atlasKey,JSON.stringify(atlasState))}catch{}
   },{once:true});
   view.addEventListener('click',e=>{
     if(!e.target.closest('.pathEntry'))return;
     if(extent()){
       const group=+epoch.value<0?1:2;
       const state=viewState.get(3)||readState(3,eras[3]);
       if(state.at!==group||state.filter||state.q||state.topic||state.list)
         saveState(3,{at:group,filter:'',topic:'',q:'',size:state.size,current:null,list:false,offset:0});
     }
     medallion=null;
     if(flat)return;
     const tile=document.createElement('canvas');
     tile.width=tile.height=192;
     tile.getContext('2d').drawImage(field.querySelector('canvas'),0,0,192,192);
     tile.dataset.path=e.target.closest('.pathEntry').hash.slice(1);
     medallion=tile;
   },{capture:true,signal});
   show();
 }catch{
   if(signal.aborted)return;
   $('.extent').hidden=true;
   if(coast){flat=true;show()}
   else $('.sea').innerHTML='<p>Kaart niet beschikbaar. Kies een leerpad uit de lijst.</p>';
 }
 // Wait until the final render. Replacing the list destroys its focus.
 if(env.backToAtlas&&document.activeElement===view){
   const entry=[...view.querySelectorAll('.folio a')].find(a=>a.hash==='#'+env.origin);
   if(entry){
     entry.focus({preventScroll:true});
     entry.scrollIntoView({block:'nearest',behavior:'instant'});
   }
 }
}
export function dateWindow(row){
 // Only unambiguous single-era intervals. Preserve the full label and its qualifications.
 const m=/^(?:ca\.\s*)?(\d+)\s*[–-]\s*(\d+)\s*([vn])\.\s*Chr\./i.exec(row.period);
 if(!m)return [row.date,row.date];
 const sign=m[3].toLowerCase()==='v'?-1:1;
 return [sign*Number(m[1]),sign*Number(m[2])].sort((a,b)=>a-b);
}
const themes=[['Bestuur en conflict',/oorlog|leger|imperium|macht|politiek|republiek|rijk|staat|keizer|bestuur|koning|wet|revolutie|senaat/i],
 ['Samenleving en economie',/economie|handel|belasting|betaal|samenleving|social|slav|land|stad|arbeid|burger|geld/i],
 ['Cultuur en bewijs',/goden|myth|cult|relig|kerk|kunst|bron|schrift|geloof|tempel|literatuur|taal/i]];
const eras=[
 [[-5000,'Stad en schrift']], [[-4000,'Nijlvallei'],[-1000,'Laat en hellenistisch Egypte']],
 [[-2000,'Bronstijd'],[-800,'Archaïsche wereld'],[-480,'Klassieke periode'],[-323,'Hellenistische wereld'],[-30,'Romeinse tijd']],
 [[-1000,'Koningen en Republiek'],[-133,'Late Republiek'],[-27,'Principaat'],[235,'Late oudheid']],
 [[250,'Vroege middeleeuwen'],[950,'Hoge middeleeuwen'],[1250,'Late middeleeuwen']],
 [[1300,'Werelden in contact'],[1600,'Handel en macht'],[1750,'Revoluties']],
 [[1750,'Lange negentiende eeuw'],[1914,'Wereldoorlogen'],[1945,'Na 1945']]
];
export function timelineRows(periods,lessons,i,courses=[]){
 const titles=new Map(lessons.map(row=>[row.id,row.title]));
 const data=periods.filter(row=>row[1]===i&&titles.has(row[0])).map(([id,,date,period,theme])=>({id,date,period,theme,title:titles.get(id),href:'les/'+id}));
 if(i===3)for(const c of courses){
   if(!Number.isSafeInteger(c.year))continue;
   data.push({...c,date:c.year,theme:'Proefles',href:'wijk/paideia/les/'+c.id,private:true});
 }
 return data.sort((a,b)=>a.date-b.date||Number(!!b.private)-Number(!!a.private));
}
// The book's attributions are historical metadata, not authentication.
const plates=[
 ['012','Via Appia',8,40,'Anderson','Gezicht op de weg met grafmonumenten. De foto toont de toestand van de weg ten tijde van de opname.'],
 ['027','Caesar?',19,136,'Graphic Gesellschaft','De auteur betwijfelt zelf of dit als Caesar gepubliceerde portret uit de oudheid stamt. De afbeelding documenteert de toeschrijving in 1912.'],
 ['032','Augustus',24,148,'Anderson','Augustus van Prima Porta. Welke indruk wekt de houding van de figuur?'],
 ['082','De twee bogen',71,258,'R. C. Smith','Links de boog van Titus, rechts die van Constantijn. Alleen de rechterboog hoort bij dit late tijdvak.'],
 ['020','Pompeius',14,104,'Tryde','Foto van het marmeren portret dat Stobart als Pompeius publiceerde. De afbeelding illustreert de portrettraditie.']
];
function showPlate(banner,era,chosen){
 const [id,title,n,page,credit,caption]=plates[era===1&&/pompei/i.test(chosen?.title||'')?4:era];
 if(banner.querySelector('.plate')?.dataset.id===id)return;
 banner.querySelector('.plate')?.remove();
 const button=document.createElement('button');
 button.className='plate';button.dataset.id=id;
 button.setAttribute('aria-label','Bekijk plaat '+n+' · '+title);
 const src=new URL('../../assets/sources/rome/plate-'+id+'.jpg',import.meta.url).href;
 const img=new Image();
 img.alt='';img.decoding='async';
 img.onload=()=>button.classList.add('visible');
 img.onerror=()=>img.hidden=true;
 img.src=src;
 button.append(img);
 const label=document.createElement('span');
 label.textContent=title+' ↗';button.append(label);
 button.onclick=()=>{
   const dialog=document.createElement('dialog');
   dialog.className='printRoom';
   dialog.setAttribute('aria-labelledby','printName');
   dialog.innerHTML=`<form method="dialog"><button class="secondary" autofocus>Sluiten</button></form>
    <h2 id="printName">${title}</h2><p>${caption}</p>
    <p class="credit">Foto · ${credit}<br>J.C. Stobart, <cite>The Grandeur That Was Rome</cite> (1912), plaat ${n}, bij p. ${page}.</p>
    <a target="_blank" rel="noreferrer" href="https://www.gutenberg.org/files/56747/56747-h/56747-h.htm#plt_${n}">Bron en platenlijst ↗</a>`;
   const full=new Image();full.alt=title;
   full.onerror=()=>full.replaceWith('Plaat niet beschikbaar. Open dit tijdvak opnieuw met verbinding.');
   full.src=src;
   dialog.querySelector('form').after(full);
   banner.append(dialog);
   dialog.onclose=()=>dialog.remove();
   dialog.showModal();
 };
 banner.append(button);
}
async function timeline(view,env,i){
 const {lessons,local,progress,courseEvents,signal}=env;
 const periods=await resource(local.periods,'./periods.json');
 if(signal.aborted)return;
 const items=timelineRows(periods,lessons,i,local.courses);
 const groups=eras[i];
 const state=viewState.get(i)||readState(i,groups);
 viewState.set(i,state);
 const timeline=()=>items.filter(row=>(state.at===0||row.date>=groups[state.at][0])&&row.date<(groups[state.at+1]?.[0]??Infinity));
 const studied=row=>row.private?!!courseEvents.get(row.id)?.length:progress.has(row.id);
 view.innerHTML=`<div class="chapter arrival" style="--colour:${colours[i]}"><div class="banner">${mural(i)}
 <div class="legend"><a class="caps" href="#wijk/paideia">Paideia &nbsp; / &nbsp; Wereldbol</a><h1>${paths[i].name}</h1><p>${items.length} ${items.length===1?'les':'lessen'} · ${dates[i]}</p></div></div>
 <div class="reading"><nav class="eras" aria-label="Tijdvakken">${groups.map(([,title],n)=>`<button data-era="${n}">${title}</button>`).join('')}</nav>
 <div class="filters"><button class="sq" data-step="-1" aria-label="Vorig tijdvak">${icon('back')}</button><button class="sq" data-step="1" aria-label="Volgend tijdvak">${icon('right')}</button>
 <input aria-label="Zoek in dit tijdvak" type="search" placeholder="Zoek in dit tijdvak" value="${esc(state.q)}">
 <select aria-label="Thematische reeks"><option value="">Alle reeksen</option>${[...new Set(items.map(x=>x.theme))].map(t=>`<option ${state.filter===t?'selected':''}>${t}</option>`).join('')}</select>
 <select aria-label="Thema op titel" class="topic"><option value="">Alle thema’s</option>${themes.map(([t],k)=>`<option value="${k}" ${String(k)===state.topic?'selected':''}>${t}</option>`).join('')}</select>
 <button class="secondary" data-list></button><button class="sq" data-zoom="-1" aria-label="Kleinere schaal">${icon('out')}</button><button class="sq" data-zoom="1" aria-label="Grotere schaal">${icon('in')}</button></div>
 <div class="axis" tabindex="0" role="region" aria-label="Chronologische as"></div><div class="pick" aria-live="polite"></div><section class="contents"></section>
 <a class="secondary" href="#wijk/paideia/historiai">Historiai · Dossiers ${icon('right')}</a></div></div>`;
 const $=s=>view.querySelector(s);
 if(medallion&&medallion.dataset.path===pathURL(i)){
   const thumb=document.createElement('a');
   thumb.href='#wijk/paideia';thumb.className='orbitLink';
   thumb.setAttribute('aria-label','Terug naar de wereldbol');
   thumb.append(medallion);$('.banner').append(thumb);
 }

 function update(reset=false){
   let rows=timeline().filter(x=>(!state.filter||state.filter===x.theme)&&(!state.topic||themes[+state.topic][1].test(x.title))&&x.title.toLowerCase().includes(state.q.trim().toLowerCase()));
   if(reset){state.current=null;state.offset=0}
   if(state.offset>=rows.length)state.offset=0;
   const chosen=rows.find(x=>x.href===state.current)||rows.find(x=>x.private&&x.date===-59)||rows.find(x=>x.private)||rows[0];
   state.current=chosen?.href;
   saveState(i,state);
   view.querySelectorAll('[data-era]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.era===state.at)));
   const strip=$('.eras'),currentEra=strip.querySelector('[aria-pressed=true]');
   if(strip.scrollWidth>strip.clientWidth){
     const tab=currentEra.getBoundingClientRect(),rail=strip.getBoundingClientRect();
     strip.scrollLeft+=tab.left-rail.left+(tab.width-rail.width)/2;
   }
   view.querySelectorAll('[data-step]').forEach(n=>n.disabled=state.at+(+n.dataset.step)<0||state.at+(+n.dataset.step)>=groups.length);
   $('[data-list]').textContent=state.list?'Tijdsbalk':'Lijstweergave';
   const start=state.at===0?timeline().reduce((n,r)=>Math.min(n,r.date),groups[0][0]):groups[state.at][0],end=groups[state.at+1]?.[0]??Math.max(start+1,...timeline().map(x=>x.date));
   const width=state.size;
   if(i===3)showPlate($('.banner'),state.at,chosen);
   const layer=$('.banner .mural');
   layer.style.setProperty('--shift',((state.at/(groups.length-1||1))-.5)*7+'%');
   const range=end-start;
   const pos=n=>5+(n-start)/range*90;
   const buckets=new Map();let last;
   for(const row of rows){
     // Cluster by distance from the first mark so adjacent buckets never collide.
     let key=last;
     if(key===undefined||pos(row.date)-key>=7/width)last=key=pos(row.date);
     if(!buckets.has(key))buckets.set(key,[]);
     buckets.get(key).push(row);
   }
   $('.axis').hidden=state.list||!chosen;
   $('.axis').innerHTML=`<div class="ruler" style="width:${100*width}%;min-width:${840*width}px"><div class="scale">${Array.from({length:4*width+1},(_,n)=>{
     const t=Math.round(start+n*range/(4*width))||1;
     return `<span style="left:${pos(t)}%">${year(t)}</span>`
   }).join('')}${[...buckets.values()].map(group=>{
      const active=group.includes(chosen);
      const first=active?chosen:group[0];const next=active?group[(group.indexOf(first)+1)%group.length]:first;
      return `<button style="left:${pos(group[0].date)}%" data-mark="${next.href}" title="${esc(next.title)}" aria-label="${esc(next.title)}" aria-pressed="${active}">${group.length>1?group.length:'◆'}</button>`;
    }).join('')}</div><div class="parallel"></div></div>`;
   const active=$('.scale [aria-pressed=true]');
   const related=chosen?rows.filter(x=>x.private&&x!==chosen):[];
   const spans=chosen?[chosen,...rows.filter(x=>x!==chosen&&dateWindow(x)[0]<=chosen.date&&dateWindow(x)[1]>=chosen.date)].slice(0,4):[];
   $('.parallel').innerHTML=state.list?'':spans.map(x=>{
     const [a,b]=dateWindow(x);
     if(a===b||b<start||a>end)return '';
     return `<button data-mark="${x.href}" class="range" style="--a:${pos(Math.max(start,a))}%;--b:${pos(Math.min(end,b))}%"><span>${esc(x.period)} · ${esc(x.title)}</span></button>`;
   }).join('');
   if(active&&!state.list)$('.axis').scrollLeft=active.offsetLeft-$('.axis').clientWidth/2;
   $('.pick').innerHTML=!chosen?'<p>Geen lessen voor deze selectie.</p>':state.list?'':`<article>
    <div><p class="caps">${esc(chosen.period||year(chosen.date))}</p><h2>${esc(chosen.title)}</h2>
    <p>${chosen.private?'Besloten proefles · versie '+esc(chosen.version)+' · '+chosen.goals+' leerdoelen · '+chosen.questions+' vragen':'Beschikbaar · '+chosen.theme}${studied(chosen)?' · Activiteit geregistreerd':''}</p></div>
    <a class="primary" href="#${chosen.href}">Open les ${icon('right')}</a></article>`+(related.length?`<div class="adjacent">${related.map(x=>`<button data-mark="${x.href}">Ook in dit tijdvak · ${esc(x.title)} ${icon('right')}</button>`).join('')}</div>`:'');
   if(i===3&&!state.list){
     for(const m of momentsBetween('rome',start,end)){
       const a=document.createElement('a');a.className='secondary';a.href='#wijk/paideia/kaart/'+m.year;
       a.textContent='Kaart · '+year(m.year);a.title=m.source+' · '+m.license+' · '+m.resolution+' · '+m.uncertainty;
       $('.pick').append(a);
     }
   }
   const page=rows.slice(state.offset,state.offset+18);
   $('.contents').innerHTML=`<div class="caps">${rows.length} ${rows.length===1?'les':'lessen'} &nbsp; · &nbsp; ${groups[state.at][1]}</div>`+page.map(x=>`<div class="entry ${x===chosen?'chosen':''}"><button data-mark="${x.href}" aria-label="Toon op de as · ${esc(x.title)}">${year(x.date)}</button>${link(x.href,x.title,(x.private?'Besloten proefles · '+x.questions+' vragen':x.theme)+(studied(x)?' · bestudeerd':''))}</div>`).join('')+
   `<div class="pages">${state.offset?'<button class="secondary" data-turn="-18">Vorige lessen</button>':''}${rows.length>state.offset+18?'<button class="secondary" data-turn="18">Meer lessen</button>':''}</div>`;
 }
 update();
 $('input').oninput=e=>{state.q=e.target.value;update(true)};
 $('.topic').onchange=e=>{state.topic=e.target.value;update(true)};
 $('select').onchange=e=>{state.filter=e.target.value;update(true)};
 view.onclick=e=>{
   const anchor=e.target.closest('a.rowLink');if(anchor){state.current=anchor.hash.slice(1);saveState(i,state)}
   const el=e.target.closest('button');if(!el)return;
   const d=el.dataset;
   if(d.era!=null||d.step){
     state.at=d.step?state.at+(+d.step):+d.era;
     state.topic=$('.topic').value=state.q=state.filter=$('input').value=$('select').value='';update(true);return;
   }
   if(d.turn)state.offset+=+d.turn;
   else if(d.zoom)state.size=clamp(state.size+(+d.zoom),1,6);
   else if(d.mark){state.current=d.mark;state.list=false}
   else if(d.list!=null)state.list=!state.list;
   else return;
   update();
   if(d.mark){$('.pick a')?.focus();$('.pick').scrollIntoView({block:'center'})}
   if(d.turn){$('.contents a')?.focus();$('.contents').scrollIntoView({block:'start'})}
 };
}

import {emblem,gallery} from './art.mjs';
function readLesson(view,env){
 const exam=env.path[4]==='toets',daily=env.path[4]==='dag';
 const {tab,local,profileCode}=env,c=local.courses.find(x=>x.id===tab);
 if(!c){view.innerHTML='<a class="secondary" href="#wijk/paideia/rome">Besloten editie niet beschikbaar · naar Rome</a>';return}
 const state=viewState.get(3)||readState(3,eras[3]);
 const target='wijk/paideia/les/'+c.id;
 if(state.current!==target){
   const at=eras[3].findLastIndex(([start])=>c.year>=start);
   saveState(3,{...state,at:Math.max(at,0),current:target,offset:0,topic:'',filter:'',q:'',list:false});
 }
 const frame=document.createElement('iframe');
 frame.className='reader';frame.title=c.title;
 frame.referrerPolicy='no-referrer';
 frame.dataset.studyProfile=profileCode;
 if(daily){
   frame.dataset.studyUnit=env.path[5]||'';
   frame.dataset.studyQuestion=env.path[6]||'';
 }
 if(c.html)frame.srcdoc=c.html;
 else frame.src='/paideia?les='+encodeURIComponent(c.slug)+'&profiel='+encodeURIComponent(profileCode);
 // Keep the previous frame visible during the first paint of the local
 // reader. Never hold navigation indefinitely if the local service is down.
 return new Promise(resolve=>{
 const timer=setTimeout(resolve,1400);
 const ready=()=>{clearTimeout(timer);resolve()};
 env.signal.addEventListener('abort',ready,{once:true});
 frame.addEventListener('load',()=>{
   if(env.signal.aborted)return;
   try{
     const doc=frame.contentDocument;
     if(!doc?.querySelector('#tabs')){env.note('Les niet geladen. Herstel de verbinding of gebruik de zelfstandige lezer.');return}
     const style=doc.createElement('style');
     style.textContent=':root{--dark:#163532;--cream:#f6f0e2;--red:#883b30}.top{min-height:54px}#home{font-size:0}#home svg{display:none}#home:before{content:"← Rome";font:18px Georgia,serif;color:#fce1a9}#layout{padding-top:2rem}';
     style.textContent+=`
     @media screen {
       body{background:radial-gradient(ellipse at 86% 0,#824d32,transparent 58%),linear-gradient(145deg,#193a42,#071823 75%) fixed;min-height:100vh}
       header{background:#0b222db3;border-bottom:1px solid #ffdeac4a}
       #layout{gap:clamp(20px,3vw,52px);padding-top:1.55rem}
       main,aside,dialog{border-radius:24px;padding:clamp(20px,3vw,44px);box-shadow:0 20px 56px #0005,inset 0 1px 2px #fff8}
       main{background:linear-gradient(125deg,#faf5e8,#efe8d8);border-top:4px solid #deb780}
       aside{padding:18px;background:linear-gradient(140deg,#ffffff17,transparent 64%),#09212dc9;color:#f8eed8;--line:#f6e1ba3b;--red:#ffdc95;border:1px solid #e1fbff42;backdrop-filter:blur(9px)}
       aside #toc [aria-current],aside #toc button:hover{background:#ffdeaa1a;color:#ffe1a5;border-radius:8px}
       aside select{color:#152329}
       dialog{border:2px solid #d5b77b}
       dialog::backdrop{background:#05121c99;backdrop-filter:blur(6px)}
       progress{accent-color:#e5b35c}
     }
     @media screen and (max-width:900px){
       #layout{padding:10px 2.7% 3rem}
       aside{margin:0 0 10px;padding:10px 15px;border-radius:16px}
       main{padding:19px 16px}
       main h1{font-size:clamp(1.95rem,7.5vw,3rem)}
     }`;
     style.textContent+=`
     @media screen {
       #paper{font-size:.84rem;min-width:66px;color:#ffe7ab;border:1px solid #ffe4a95c;border-radius:26px;padding:.3rem .6rem;box-shadow:inset 0 1px 3px #ffffff38;background:#ffffff0d}
       #paper[aria-pressed=true]{color:#252d29;background:#f8eed8}
       .top{gap:clamp(8px,2vw,24px)}
       html:not(.paper) :is(main,dialog){
         --ink:#faf3e5;--red:#ffd690;--line:#b6dfec38;--muted:#c7d8da;
         background:linear-gradient(145deg,#bce7ff13,transparent 42%,#c4865812),#0b202def;
         border:1px solid #ffebc95c;color:var(--ink);box-shadow:inset 0 1px 2px #fff3,0 16px 46px #00121e6e;
       }
       html:not(.paper) dialog{background:#102734}
       html:not(.paper) :is(.ref,.outline){color:#ffdc9d;border-color:#e1c89282;text-decoration-color:#ecce94aa}
       html:not(.paper) .lead{color:#dbe5e1}
       html:not(.paper) .primary{color:#172126;background:linear-gradient(#ffedc4,#edc181);border-radius:24px}
       html:not(.paper) .outline{border-radius:24px}
       html:not(.paper) :is(.summary,.outline:hover,.choice:has(:checked)){background:#f7d58d16}
       html:not(.paper) :is(textarea,input[type=search],select){background:#0b1c28;border:1px solid #acc8c980;border-radius:14px;color:#fff4db;color-scheme:dark}
       html:not(.paper) :is(textarea,input)::placeholder{color:#bbced5}
       html:not(.paper) :focus-visible{outline-color:#95e3f1}
       @media(max-width:1020px){#counter{font-size:.76rem}#tabs{gap:0}}
       @media(prefers-reduced-transparency:reduce){html:not(.paper) main,aside{background:#102734}}
     }`;
     const paper=doc.createElement('button');
     paper.id='paper';paper.type='button';paper.textContent='Papier';
     paper.setAttribute('aria-label','Papier als leesachtergrond');
     function readingMode(enabled){
       doc.documentElement.classList.toggle('paper',enabled);
       paper.setAttribute('aria-pressed',String(enabled));
     }
     let preferred=false;
     try{preferred=sessionStorage.getItem('athenaeum/wijk/paper')==='1'}catch{}
     readingMode(preferred);
     paper.onclick=()=>{
       const enabled=!doc.documentElement.classList.contains('paper');
       readingMode(enabled);
       try{sessionStorage.setItem('athenaeum/wijk/paper',enabled?'1':'0')}catch{}
     };
     doc.querySelector('#home').after(paper);
     doc.head.append(style);
     if(exam){
       style.textContent+='#home:before{content:"← Examens"}';
       [...doc.querySelectorAll('#tabs button')].find(el=>el.textContent==='Toets')?.click();
     }
     doc.addEventListener('click',e=>{
       const a=e.target.closest('a');
       if(!a)return;
       if(a.id==='back'){e.preventDefault();env.go('wijk/bibliotheca')}
       else if(a.pathname==='/'&&a.origin===location.origin){a.target='_blank';a.rel='noopener noreferrer'}
     });
     const home=doc.querySelector('#home');
     if(daily)style.textContent+='#home:before{content:"← Ephemeris"}';
     home.setAttribute('aria-label',daily?'Terug naar Ephemeris':exam?'Terug naar Examens':'Terug naar de Romeinse tijdsbalk');
     home.addEventListener('click',e=>{e.stopImmediatePropagation();env.go(daily?'wijk/ephemeris':exam?'wijk/examens':pathURL(3))},true);
   }catch{env.note('De les is buiten de lokale omgeving geopend.')}
   finally{frame.style.visibility='visible';ready()}
 },{once:true});
 frame.style.visibility='hidden';
 view.append(frame);
 });
}
const groups=[
 ['Klassieke talen','Vijf fasen · van vormleer tot zelfstandige tekstlectuur',[['talen/la','Latijn','Grammatica en vertaling'],['talen/grc','Oudgrieks','Alfabet en tekstlectuur']]],
 ['Moderne talen','ERK A1–C2 · bestaande oefeningen per taal',[['talen/it','Italiaans','Vanaf A1'],['talen/fr','Frans','Instaptoets en gevorderde oefeningen'],['','Academisch Engels','In voorbereiding · fase 09']]]
];
const science=[['Geschiedenis','paideia'],['Archeologie','les/wereld-lapita-kust-en-eilandnetwerken'],['Filosofie','les/k2-argumenten'],['Geografie','les/kaart-schaal-en-projectie'],['Wiskunde en statistiek','les/gemiddelde-mediaan-procenten'],['Natuurkunde','les/k2-licht-spectra'],['Scheikunde',''],['Biologie','les/k2-voedselweb'],['Economie','les/k2-prijsindex'],['Politicologie','les/eu-instellingen'],['Sociologie',''],['Psychologie',''],['Geneeskunde en farmacie','']];
function historiai(view,env){
 const tabs=[['Personen',/caesar|pompeius|augustus|karel de grote|hadrianus/i],['Steden',/rome\b|athene|uruk|marseille|stad\b/i],['Gebeurtenissen',/oorlog|slag |revolutie/i],['Instituties',/senaat|raad|burgerrecht|magistra|rechtspraak/i],['Processen',/handel|verovering|migratie|slavernij/i]];
 view.innerHTML=`<section class="chapter arrival"><div class="banner">${mural(7)}<div class="legend"><a class="caps" href="#wijk/paideia">Paideia &nbsp; / &nbsp; Verdieping</a><h1>Historiai</h1><p>Verken personen, plaatsen en ontwikkelingen door de tijd.</p></div></div><div class="study"><div class="eras">${tabs.map(([title],i)=>`<button data-index="${i}">${title}</button>`).join('')}</div><p class="selection"></p><div class="subjects"></div></div></section>`;
 function show(i){
   view.querySelectorAll('[data-index]').forEach(n=>n.setAttribute('aria-pressed',String(+n.dataset.index===i)));
   const list=env.lessons.filter(l=>['history','roman','greek','medieval','earlymodern'].includes(l.track)&&tabs[i][1].test(l.title));
   view.querySelector('.selection').textContent=`${list.length} ${list.length===1?'les':'lessen'} gevonden op titel. Zelfstandige onderzoeksdossiers volgen later.`;
   view.querySelector('.subjects').innerHTML=list.map(l=>link('les/'+l.id,l.title,l.period||'Bestaande les')).join('');
 }
 view.onclick=e=>{const btn=e.target.closest('[data-index]');if(btn)show(+btn.dataset.index)};
 show(0);
}
const pending=(title,desc)=>`<div class="awaiting">${esc(title)}<small>${esc(desc)}</small></div>`;
const list=rows=>rows.map(([route,title,desc])=>route?link(route,title,desc):pending(title,desc)).join('');
const copy=[
 [],['Taleninstituut','Kies een taal','Ga verder met woordenschat, grammatica of tekstbegrip.'],
 ['Leeszaal','Bronnenregister','Zoek op auteur, titel of vakgebied. De leesbaarheid en de wetenschappelijke verwerking staan afzonderlijk bij elke publicatie.'],
 ['Wetenschapsmuseum','Vakgebieden','Verken een onderwerp of open een bestaande oefenreeks.'],
 ['Overleveringen','Tradities','Vergelijk verhalen, personages en tekstgetuigen binnen hun eigen culturele context.'],
 ['Examenzaal','Leren en examens','Plan een toets of bekijk eerdere resultaten. De afname opent in een rustige leesomgeving.'],
 ['Onderzoeksatelier','Instrumenten','Werk aan een tekst, vergelijk bronnen of verken het bestaande kaartmateriaal.']
];
export function matchEdition(book,query,field,author,check){
 if(field&&!book.fields.includes(field))return false;
 if(author&&!book.authors.includes(author))return false;
 if(check==='gaps'&&!book.gaps.length)return false;
 if(check==='claims'&&!book.claims)return false;
 if(check==='unknown'&&book.authors.length&&book.fields.length)return false;
 if(check==='failed'&&book.status!=='Extractiefout')return false;
 if(check==='review'&&book.status!=='Leesbaarheid controleren')return false;
 const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 return fold([book.title,...book.authors].join(' ')).includes(fold(query.trim()));
}
export async function exhibit(view,env){
 const {idx,key,local,states}=env;
 if(idx===0){
   if(!key||key==='kaart')return atlas(view,env);
   if(key==='historiai')return historiai(view,env);
   if(key==='les')return readLesson(view,env);
   const i=key==='rome'?3:Number(key);
   if(Number.isInteger(i)&&i>=0&&i<7)return timeline(view,env,i);
   return atlas(view,env);
 }
 const [type,title,desc]=copy[idx];
 let body='';
 if(idx===1)body=groups.map(([name,note,rows])=>`<h3>${name}</h3><p>${note}</p>${list(rows)}`).join('')+link('talen','Alle taaloefeningen');
 const registerURL=env.profileCode==='lokaal'?'/':'/?profiel='+encodeURIComponent(env.profileCode);
 if(idx===2){
   body=local.books?`<div class="filters bookFilters"><input type="search" aria-label="Zoek in de bibliotheek" placeholder="Titel of auteur"><select aria-label="Vakgebied"><option value="">Alle vakgebieden</option>${[...new Set(local.books.flatMap(b=>b.fields))].sort().map(f=>`<option>${esc(f)}</option>`).join('')}</select>
     <select aria-label="Geregistreerde auteur"><option value="">Alle auteurs</option>${[...new Set(local.books.flatMap(b=>b.authors))].sort((a,b)=>a.localeCompare(b,'nl')).map(f=>`<option>${esc(f)}</option>`).join('')}</select>
     <select aria-label="Registratie en controle"><option value="">Alle registraties</option><option value="claims">Met claims</option><option value="gaps">Ontbrekende pagina’s</option><option value="failed">Extractiefout</option><option value="review">Leesbaarheid controleren</option><option value="unknown">Auteur of vakgebied ontbreekt</option></select></div>
     <p class="summary" role="status"></p><div class="volumes"></div>`:`<p>Open Bibliotheca in de lokale ontwikkelomgeving voor het besloten bronnenregister.</p>`;
   body+=link('studiegids','Studiegids')+link('importeren','Eigen studiemateriaal');
   if(local.register)body=`<a href="${registerURL}" class="primary">Open volledig register ${icon('right')}</a>`+body;
 }
 if(idx===3)body=link('zoeken','Gericht opzoeken')+link('paideia/knowledge','Algemene kennis · alle lessen')+`<h3>Leerpaden en toepassingen</h3>`+science.map(([title,href])=>href?link(href,title,'Naar beschikbare leerstof'):pending(title,'In voorbereiding')).join('');
 if(idx===4)body=link('traditio','Alle cycli en verhalen','Bronnen en varianten')+'<h3>Kies een traditie</h3>'+['Egypte','Griekenland','Rome','Tenach','Christendom','Islam','Mesopotamië','Noords'].map((name,i)=>link('traditio/'+['egypte','griekenland','rome','tenach','christendom','islam','mesopotamie','noords'][i],name)).join('')+'<p>Leg per getuigenis vast wat de tekst verhaalt, welke praktijk elders is geattesteerd en hoe een onderzoeker die gegevens interpreteert.</p>';
 if(idx===5)body=link('toetsen','Beschikbare examens','Thematisch, wekelijks en maandelijks')+link('voortgang','Planning en resultaten','Studiegeschiedenis en voortgang')+link('dagles','Dagelijkse oefening')+local.courses.map(c=>link('wijk/paideia/les/'+c.id+'/toets',c.title,c.goals+' leerdoelen · '+c.exams+' voorbehouden toetsvragen · rubrieken en resultaten')).join('');
 if(idx===6)body=list([['scriptorium','Scriptorium','Schrijfomgeving en bibliografie'],['onderzoek','Bronnenanalyse','Materiaal, getuigenissen en vergelijking'],['importeren','Eigen materiaal','Documenten en studiekaarten'],['paideia/atlas/alles','Historische atlas','Bestaande versie'],['paideia/chronologie/alles','Algemene tijdlijn','Bestaande versie'],['meer','Andere instrumenten en instellingen']]);
 view.innerHTML=`<div class="interior room${idx} arrival">${gallery(idx)}<div class="wall"><span class="caps">${type}</span><h1>${buildings[idx]}</h1>${emblem(idx)}<p>${states[idx].label}</p></div><div class="shelf"><h2>${title}</h2><p>${desc}</p>${body}</div></div>`;
 if(idx===2&&local.books){
   const input=view.querySelector('input'),vol=view.querySelector('.volumes');
   const [field,author,check]=view.querySelectorAll('.bookFilters select');
   let offset=0;
   function show(){
     const books=local.books.filter(b=>matchEdition(b,input.value,field.value,author.value,check.value));
     view.querySelector('.summary').textContent=(books.length?`${offset+1}–${Math.min(offset+12,books.length)} van ${books.length} ${books.length===1?'uitgave':'uitgaven'}`:'Geen uitgaven gevonden')+' · '+local.indexed+' van '+local.total+' items technisch geïndexeerd';
     vol.innerHTML=books.slice(offset,offset+12).map(b=>`<details><summary>${esc(b.title)}<small>${esc(b.authors.join(', '))}</small></summary>
       <p>${esc(b.status)} · ${b.count} ${b.count===1?'hoofdstukrecord':'hoofdstukrecords'} · ${b.claims} geregistreerde ${b.claims===1?'claim':'claims'}</p>${b.gaps.length?'<p>Ontbrekende pagina’s '+esc(b.gaps.join(', '))+'</p>':''}
       ${local.register?'<a class="secondary" href="'+registerURL+'#'+esc(b.sha)+'">Dossier en leeskwaliteit →</a>':''}</details>`).join('')+
       `<div class="pages">${offset?'<button class="secondary" data-delta="-12">Vorige</button>':''}${books.length>offset+12?'<button class="secondary" data-delta="12">Volgende</button>':''}</div>`;
   }
   input.oninput=field.onchange=author.onchange=check.onchange=()=>{offset=0;show()};
   vol.onclick=e=>{if(e.target.dataset.delta){offset+=+e.target.dataset.delta;show();input.focus()}};
   show();
 }
}
