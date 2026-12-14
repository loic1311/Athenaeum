const $ = id => document.getElementById(id);
const chip = {
  identified:'Geïdentificeerd', extracted:'Technisch geëxtraheerd', bibliography:'Bibliografisch gecontroleerd',
  consulted:'Inhoudelijk geraadpleegd', analysed:'Geanalyseerde passages', integrated:'Geïntegreerde passages', validated:'Academisch gevalideerde passages',
};
const states = {pending:'Wacht op verwerking', partial:'Onderbroken', failed:'Extractiefout',
  check:'Leesbaarheid controleren', extracted:'Tekstlaag geïndexeerd'};
const stages = {open:'Open', analysed:'Geanalyseerd', integrated:'Geïntegreerd', validated:'Gevalideerd', revision:'In revisie'};
const number = new Intl.NumberFormat('nl-BE');
function element(tag, value) {
  const node = document.createElement(tag);
  if (value) node.textContent = value;
  return node;
}
function list(parent, heading, items) {
  if (!items.length) return;
  const ul = element('ul');
  for (const item of items) ul.append(element('li', item));
  parent.append(element('h3',heading),ul);
}
const courseRoutes=new Map();
function details(entry) {
  const wrapper = element('details');
  const summary = element('summary',entry.title);
  wrapper.append(summary);
  wrapper.addEventListener('toggle', () => {
    if (!wrapper.open || wrapper.children.length > 1) return;
    const body = element('section');
    const editors = (entry.authors ?? []).join(', ');
    body.append(element('p',[editors,entry.edition,entry.year,entry.isbn && 'ISBN ' + entry.isbn].filter(Boolean).join(' · ')
      || 'Bibliografische gegevens nog te controleren.'));
    body.append(element('p', [states[entry.state], entry.pages && number.format(entry.indexedPages) + '/' + number.format(entry.pages)+' PDF-pagina’s',
      entry.words != null && number.format(entry.words)+' woorden',entry.tokens != null && '≈ '+number.format(entry.tokens)+' tokens'].filter(Boolean).join(' · ')));
    body.append(element('p',entry.milestones.map(x => chip[x]).join(' · ')));
    if (entry.verifiedFrom || entry.bibliographicSource) body.append(element('p',entry.verifiedFrom || entry.bibliographicSource));
    list(body,'Identificatie',[
      ...entry.driveIds.map(id => 'Drive-ID ' + id), entry.sha256 && 'SHA-256 '+entry.sha256,
      entry.exactCopies && entry.exactCopies+' extra verwijzing(en) naar identieke bytes',
      entry.possibleDuplicates && entry.possibleDuplicates+' mogelijke dubbels op titel',
    ].filter(Boolean));
    list(body,'Gecontroleerde paginering',(entry.pagination ?? []).map(x => x.note));
    list(body,'Problemen',entry.problems);
    const diagnostics = {};
    for (const page of entry.shortPages ?? []) {
      const category = page.diagnostic?.category;
      if (category) diagnostics[category] = (diagnostics[category] ?? 0) + 1;
    }
    const names = {'visually-blank':'Visueel blanco', 'figure-or-table':'Figuur of tabel',
      'image-without-text':'Afbeelding zonder tekstlaag', 'parser-difference':'Verschil tussen parsers',
      'short-text-or-incomplete':'Korte of onvolledige tekstlaag', 'pdf-required':'Lokale PDF nodig'};
    list(body,'Tekstdiagnose',Object.entries(diagnostics).map(([category,count]) => (names[category] ?? category) + ' · ' + count));
    list(body,'ISBN-aanwijzingen uit voorwerk',entry.isbnCandidates ?? []);
    if (entry.editionCandidates?.length) body.append(element('p',
      entry.editionCandidates.length + ' andere bestandsversie(s) met een gedeeld ISBN. Vergelijk inhoud en volledigheid.'));

    list(body,'Geregistreerde hoofdstukken',(entry.chapters ?? []).map(c => {
      const location = c.pdfEnd > c.pdfPage ? 'PDF pp. '+c.pdfPage+'–'+c.pdfEnd : 'PDF p. '+c.pdfPage;
      const gaps = c.missingPrintedPages?.length ?
        'ontbrekende boekpagina’s '+c.missingPrintedPages.join(', ') : '';
      return [c.title,c.author,c.printedPages && 'boek pp. '+c.printedPages,location,gaps,c.pilot && 'Romeinse pilot'].filter(Boolean).join(' · ');
    }));
    for(const c of entry.chapters??[])if(c.reading){
      const r=c.reading;
      const reading=element('details');
      reading.append(element('summary',c.title+' · '+(r.scope==='chapter'?'Hoofdstuk gelezen':'Selectie gelezen')),
        ...[r.extent,r.argument,r.method,r.comparison,r.limit].map(t=>element('p',t)));
      body.append(reading);
    }
    list(body,'PDF-inhoudsopgave · automatisch gelezen',(entry.contents ?? []).map(c => 'PDF p. '+c.pdfPage+' · '+c.title));
    list(body,'Inhoudelijke dekking',entry.coverage.filter(c=>c.chapter).map(c =>
      [c.chapter,c.concept,c.printedPages && 'boek p. '+c.printedPages,c.lesson,
        c.questions?.join(', '),stages[c.stage]].filter(Boolean).join(' · ')));
    const opened=new Set();
    for(const c of entry.coverage){
      const route=courseRoutes.get(c.lesson);
      if(!route||!c.segment?.startsWith('v2/'))continue;
      const href=route.url+'#'+encodeURIComponent(c.segment.slice(3));
      if(opened.has(href))continue;
      opened.add(href);
      const a=element('a','Naar '+route.title+' · '+c.segment.slice(3));
      a.href=href;
      body.append(a,document.createElement('br'));
    }
    wrapper.append(body);
  });
  return wrapper;
}
async function load() {
  const profileCode=new URLSearchParams(location.search).get('profiel');
  const home=document.querySelector('a.brand[href="/app/#wijk/bibliotheca"]');
  if(home&&profileCode)home.href='/app/?profiel='+encodeURIComponent(profileCode)+'#wijk/bibliotheca';
  const response = await fetch('/register.json');
  if (!response.ok) throw Error('Register onbeschikbaar');
  const {entries,queue,course,courses} = await response.json();
  if(courses?.length){
    const nav=element('nav','');
    for(const c of courses){
      const link=element('a','Paideia · '+c.title);
      link.href='/paideia'+(c.slug?'?les='+encodeURIComponent(c.slug):'');
      const profile=new URLSearchParams(location.search).get('profiel');
      if(profile){
        const url=new URL(link.href);
        url.searchParams.set('profiel',profile);
        link.href=url;
      }
      courseRoutes.set(c.id,{url:link.href,title:c.title});
      nav.append(link,document.createElement('br'));
    }
    $('summary').after(nav);
  }else if (course) {
    const link = element('a','Paideia · Open de studieles en toets');
    link.href='/paideia';
    $('summary').after(link);
  }
  const byHash = new Map(entries.filter(e=>e.sha256).map(e=>[e.sha256,e]));
  const keys = {author:'authors',field:'fields',module:'modules',stage:'milestones'};
  for (const [select,key] of Object.entries(keys)) {
    const values = [...new Set(entries.flatMap(e => e[key] ?? []))].sort((a,b)=>a.localeCompare(b,'nl'));
    for (const value of values) $(select).add(new Option(chip[value] ?? value, value));
  }
  $('summary').textContent = queue.length+' Drive-bestanden · '+byHash.size+' lokale versies · '+queue.filter(item=>!item.sha256).length+' wachten op lokale koppeling';
  let limit = 30;
  function refresh() {
    const query = $('query').value.trim().toLocaleLowerCase('nl');
    const chosen = entries.filter(e => [e.title,e.isbn,e.embeddedTitle,...(e.authors ?? [])]
      .join(' ').toLocaleLowerCase('nl').includes(query)
      && Object.entries(keys).every(([select,key])=>!$(select).value || e[key]?.includes($(select).value)));
    $('results').textContent = chosen.length+' resultaten';
    $('entries').replaceChildren(...chosen.slice(0,limit).map(details));
    $('more').hidden = chosen.length <= limit;
  }
  for (const id of ['query', ...Object.keys(keys)]) $(id).addEventListener('input',()=>{limit=30;refresh();});
  $('more').addEventListener('click',()=>{limit+=30;refresh();});
  refresh();
  const chapter=location.hash.slice(1);
  if(chapter) {
    const found=entries.find(e=>e.sha256===chapter||e.chapters?.some(c=>c.id===chapter));
    if(found){
      $('query').value=found.title;refresh();
      const dossier=[...$('entries').children].find(x=>x.querySelector('summary')?.textContent===found.title);
      if(dossier){dossier.open=true;dossier.scrollIntoView();}
    }
  }
  let active;
  $('fts').addEventListener('submit',async event => {
    event.preventDefault();
    active?.abort();
    active = new AbortController();
    const {signal} = active;
    $('searchStatus').textContent = 'Zoeken…';
    try {
      const result = await fetch('/zoeken?'+new URLSearchParams({q:$('phrase').value}),{signal});
      if (!result.ok) throw Error();
      const hits = await result.json();
      $('hits').replaceChildren(...hits.map(hit =>
        element('li',(byHash.get(hit.sha256)?.title ?? hit.sha256)+' · PDF p. '+hit.pdf_page+' · '+hit.fragment)));
      $('searchStatus').textContent = hits.length === 60 ? 'Eerste 60 treffers' : hits.length+' treffers';
    } catch (error) {
      if (error.name !== 'AbortError') $('searchStatus').textContent = 'Zoeken mislukt.';
    }
  });
}
load().catch(() => { $('summary').textContent = 'Het register kon niet worden geladen.'; });
