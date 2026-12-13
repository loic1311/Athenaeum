import { checkKnowledge } from './knowledge.mjs';
import { createHash } from 'node:crypto';
import { reviewRevision } from '../coverage.mjs';

const text = value => typeof value === 'string' && value.trim().length > 0;
const year = value => Number.isSafeInteger(value) && value > 0;
const list = value => Array.isArray(value) ? value : [];
const code = /^[a-z0-9][a-z0-9._-]*$/i;
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

function arabicRange(value) {
  const match = /^(\d+)(?:\s*[-–—]\s*(\d+))?$/.exec(String(value).trim());
  return match ? [+match[1], +(match[2] ?? match[1])] : null;
}

function promptTerms(prompt) {
  return (prompt.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);
}

// Use a prefix of each distinct bigram set to find candidate pairs at 75% Jaccard.
// This avoids comparing every pair of prompts across the curriculum.
// Editorial meaning tags group paraphrases even when no words overlap.
// A repeated reasoning task warrants review, not automatic deletion.
function inspectObjectives(units, bank, add) {
  const rows = new Map(), intentions = new Map();
  for (const [unit,u] of units) {
    if (!list(u.components).length) add('error','missing-objectives',unit,'Geen toetsbare leerdoelen');
    for (const c of list(u.components)) {
      if (!text(c?.id) || !code.test(c.id) || rows.has(c.id) || !text(c.objective)) {
        add('error','bad-objective',unit,'Ongeldig of dubbel leerdoel');
        continue;
      }
      const paragraphs = list(c.paragraphs);
      if (!paragraphs.length || paragraphs.some(n=>!Number.isInteger(n) || !u.paragraphs?.[n-1])) {
        add('error','objective-evidence',c.id,'Ongeldige alinea bij dit leerdoel');
      }
      const refs = [...new Set(paragraphs.flatMap(n=>list(u.paragraphs?.[n-1]?.refs)))];
      if (c.validated || c.stage==='validated' || c.status==='validated')
        add('error','unsupported-validation',c.id,'Geen zelfstandig validatielabel op leerdoel');
      rows.set(c.id,{id:c.id,unit,objective:c.objective,paragraphs,refs,questions:[]});
    }
  }
  for (const [id,q] of bank) {
    const row = rows.get(q.component);
    if (!row || row.unit!==q.unit || !text(q.operation) || !code.test(q.operation)) {
      add('error','question-objective',id,'Vraag mist een geldig leerdoel of redeneertaak');
      continue;
    }
    if (!list(q.refs).some(r=>row.refs.includes(r)))
      add('error','question-evidence',id,'Geen gedeelde bron met de onderwezen alinea’s');
    const key=JSON.stringify([q.component,q.operation]);
    if (intentions.has(key)) add('warning','semantic-overlap',id,'Zelfde leerdoel en bewerking. Vergelijk ook de antwoordmodellen',{other:intentions.get(key)});
    else intentions.set(key,id);
    row.questions.push({id,exam:q.exam,level:q.level,operation:q.operation,refs:q.refs});
  }
  for (const row of rows.values()) {
    const questions=row.questions;
    row.practice=questions.filter(q=>!q.exam).length;
    row.exam=questions.length-row.practice;
    row.levels=[...new Set(questions.map(q=>q.level))].sort();
    if (row.practice<1 || row.exam<1 || row.levels.length<2 || new Set(questions.map(q=>q.operation)).size<2)
      add('error','objective-coverage',row.id,'Oefening, toets of variatie in niveau en bewerking ontbreekt');
    if (row.exam<2) add('warning','single-exam',row.id,'Slechts één toetsvariant voor dit doel');
  }
  return [...rows.values()];
}

function inspectOverlap(questions, add) {
  const prompts = new Map(), frequency = new Map(), index = new Map();
  const candidates = [];
  for (const q of questions) {
    if (!text(q.prompt)) continue;
    const terms = promptTerms(q.prompt);
    const normalized = terms.join(' ');
    if (!normalized) continue;
    if (prompts.has(normalized)) {
      add('warning', 'duplicate-question', q.id, 'Dezelfde vraagtekst na normalisatie', {other:prompts.get(normalized)});
      continue;
    }
    prompts.set(normalized, q.id);
    const pairs = new Set(terms.slice(1).map((term,i)=>terms[i]+' '+term));
    if (pairs.size < 5) continue;
    for (const p of pairs) frequency.set(p,(frequency.get(p) ?? 0)+1);
    candidates.push({id:q.id,pairs});
  }
  for (const current of candidates) {
    const {id,pairs} = current;
    const prefix = [...pairs].sort((a,b)=>frequency.get(a)-frequency.get(b) || (a < b ? -1 : 1))
      .slice(0,pairs.size-Math.ceil(.75*pairs.size)+1);
    const prior = new Set(prefix.flatMap(p=>index.get(p) ?? []));
    for (const other of prior) {
      const a = other.pairs;
      if (Math.min(a.size,pairs.size)<.75*Math.max(a.size,pairs.size)) continue;
      const shared = [...pairs].filter(p=>a.has(p)).length;
      const similarity = shared/(a.size+pairs.size-shared);
      if (similarity >= .75) add('warning','overlapping-question',id,'Sterke woordoverlap. Vergelijk de vereiste redenering.',
        {other:other.id,similarity:Number(similarity.toFixed(3))});
    }
    for (const p of prefix) {
      if (!index.has(p)) index.set(p,[]);
      index.get(p).push(current);
    }
  }
}

export function inspectLesson(data, chapters, {lesson, matrix} = {}) {
  const findings = [];
  const add = (severity, code, target, detail, extra={})=>findings.push({severity,code,target,detail,...extra});
  const unique = (values, type) => {
    const index = new Map();
    for (const item of values) {
      if (!code.test(item.id ?? '') || index.has(item.id)) {
        add('error','invalid-id',item.id,'Ongeldige of dubbele '+type+'-code');
      }
      index.set(item.id,item);
    }
    return index;
  };
  const sources = unique(list(data.sources),'bron');
  const units = unique(list(data.units),'onderdeel');
  const bank = unique(list(data.questions),'vraag');
  const chaptersById = new Map(chapters.map(c=>[c.id,c]));
  const questionIds = new Map();
  const evidence = new Map();
  const support = [];
  const use = (target, component, refs, excerpt, type) => {
    if (!Array.isArray(refs) || !refs.length) add('error','missing-evidence',target,'Geen bron gekoppeld');
    const seen = new Set();
    for (const id of list(refs)) {
      if (!sources.has(id) || seen.has(id)) add('error','bad-reference',target,'Onbekende of dubbele broncode',{source:id});
      seen.add(id);
      if (!sources.has(id)) continue;
      const key = JSON.stringify([component,id]);
      if (!evidence.has(key)) evidence.set(key,{component,source:id,paragraphs:[],questions:[]});
      evidence.get(key)[type].push(target);
    }
    if (type==='paragraphs') support.push({target,component,excerpt,refs:list(refs)});
  };

  for (const [id,u] of units) {
    if ((lesson && !list(lesson.goals).includes(u.goal)) || !text(u.goal)) {
      add('error','missing-goal-link',id,'Geen geldig leerdoel in de lescatalogus');
    }
    if (!list(u.paragraphs).length) add('error','missing-content',id,'Geen onderbouwde alinea’s');
    list(u.paragraphs).forEach((p,i)=>use(id+'/'+(i+1),id,p.refs,p.text,'paragraphs'));
  }
  for (const [id,q] of bank) {
    if (!units.has(q.unit)) add('error','missing-component-link',id,'Vraag heeft geen geldig lesonderdeel');
    if (!text(q.model) || !text(q.feedback)) add('error','missing-model',id,'Antwoordmodel of feedback ontbreekt');
    if (!q.options && !q.sequence && (!list(q.criteria).length || !q.criteria.every(text))) {
      add('error','missing-rubric',id,'Open antwoord zonder beoordelingscriteria');
    }
    use(id,q.unit,q.refs,q.prompt,'questions');
    if (!questionIds.has(q.unit)) questionIds.set(q.unit,[]);
    questionIds.get(q.unit).push(q);
  }
  for (const [i,row] of list(data.timeline).entries()) {
    if (!sources.has(row?.[2])) add('error','bad-reference','tijdlijn/'+(i+1),'Onbekende broncode in de tijdlijn');
  }
  const components = [];
  for (const [id,u] of units) {
    const qs = questionIds.get(id) ?? [];
    const practice = new Set(qs.filter(q=>!q.exam && text(q.prompt)).map(q=>promptTerms(q.prompt).join(' ')).filter(Boolean));
    const exam = qs.filter(q=>q.exam);
    const levels = [...new Set(qs.map(q=>q.level))].sort();
    if (!qs.length) add('error','no-questions',id,'Kenniscomponent heeft geen vragen');
    if (practice.size<2 || !exam.length) add('error','insufficient-variants',id,'Minstens twee verschillende oefenvragen en één toetsvariant vereist');
    if (qs.length && (levels.length<2 || new Set(qs.map(q=>q.type)).size<2)) {
      add('warning','limited-variety',id,'Controleer spreiding over vraagtypes en cognitieve niveaus');
    }
    components.push({id,title:u.title,goal:u.goal,levels,practice:[...practice].length,exam:exam.length,questions:qs.map(q=>q.id)});
  }
  inspectOverlap([...bank.values()],add);
  const objectives=data.schemaVersion>=2 ? inspectObjectives(units,bank,add) : [];
  const usesBySource = new Map();
  for (const row of evidence.values()) {
    if (!usesBySource.has(row.source)) usesBySource.set(row.source,[]);
    usesBySource.get(row.source).push(row);
  }
  const bibliography = [];
  const sourcesByClaim = new Map();
  for (const [id,s] of sources) {
    const local = Boolean(s.claim || s.chapter);
    const ancient = /^Antiek\b/i.test(s.kind ?? '') || s.citationType==='canonical';
    const metadata = ancient ? ['author','work','locator'] : ['author','year','pages'];
    for (const field of metadata) {
      if (!(field==='year' ? year(s[field]) : text(s[field]))) {
        add(local || data.schemaVersion>=2 ? 'error' : 'warning','missing-bibliography-field',id,'Bronveld ontbreekt als gestructureerd gegeven',{field});
      }
    }
    if (!text(s.entry) || !text(s.label)) add('error','missing-bibliography',id,'Bronbeschrijving of leesbare vindplaats ontbreekt');
    const uses = usesBySource.get(id) ?? [];
    if (!uses.length) add('warning','unused-source',id,'Geen koppeling met alinea of vraag');
    if (local) {
      const ch = chaptersById.get(s.chapter);
      const claim = list(ch?.claims).find(c=>c.id===s.claim);
      if (!ch || !claim) add('error','missing-claim-link',id,'Hoofdstuk of lokale claim ontbreekt');
      else {
        if (!text(claim.statement) || !text(claim.evidence)) add('error','missing-evidence',s.claim,'Bewerking zonder vastgelegd bewijs');
        if (s.author!==ch.author || s.year!==ch.year || s.pages!==claim.printedPages || s.pdf!==claim.pdfPage) {
          add('error','source-mismatch',id,'Bron wijkt af van auteur, jaar of paginering in hoofdstukregister');
        }
        const first = s.pdf;
        if (!Number.isSafeInteger(first) || first<1 || first<ch.pdfPage || first>ch.pdfEnd) {
          add('error','pdf-out-of-range',id,'Fysieke PDF-pagina valt buiten het hoofdstuk');
        }
        const ref=arabicRange(s.pages), span=arabicRange(ch.printedPages);
        if (ref && (ref[0]>ref[1] || span && (ref[0]<span[0] || ref[1]>span[1]))) {
          add('error','printed-out-of-range',id,'Gedrukte vindplaats valt buiten het hoofdstuk');
        }
        if (ref && span && span[1]-span[0]===ch.pdfEnd-ch.pdfPage) {
          const last=ch.pdfPage+ref[1]-span[0];
          if ((s.pdfEnd!=null && s.pdfEnd!==last) || (claim.pdfEnd!=null && claim.pdfEnd!==last)) {
            add('error','page-end',id,'Laatste fysieke pagina wijkt af van het gedrukte bereik');
          }
          if (first!==ch.pdfPage+ref[0]-span[0]) add('error','page-offset',id,'Gedrukte pagina en PDF-pagina verschillen bij lineaire reeks');
        } else {
          add('warning','manual-pagination',id,'Vergelijk niet-lineaire of niet-Arabische paginering met de editie');
        }
      }
    }
    const record = {...s,usedIn:uses};
    bibliography.push(record);
    if (s.claim) {
      const key = JSON.stringify([s.chapter,s.claim]);
      if (!sourcesByClaim.has(key)) sourcesByClaim.set(key,[]);
      sourcesByClaim.get(key).push(record);
    }
  }
  const byComponent = new Map(components.map(c=>[c.id,new Set()]));
  for (const row of evidence.values()) byComponent.get(row.component)?.add(row.source);
  const claimRows = [];
  const matrixRows = list(matrix?.rows).filter(r=>r.lesson===data.id);
  const links = new Map(matrixRows.map(r=>[JSON.stringify([r.chapter,r.claim,r.segment]),r]));
  if (new Set(matrixRows.map(r=>JSON.stringify([r.chapter,r.claim,r.segment]))).size!==matrixRows.length) {
    add('error','duplicate-coverage-link',data.id,'Dubbele claimkoppeling in de dekkingsmatrix');
  }
  if (matrix && !Array.isArray(matrix.rows)) add('error','missing-matrix',data.id,'Dekkingsmatrix heeft geen rijen');
  for (const r of evidence.values()) {
    const source = sources.get(r.source);
    if (!source?.claim || !matrix) continue;
    const target = JSON.stringify([source.chapter,source.claim,'v2/'+r.component]);
    const row = links.get(target);
    const compare = (a,b)=>JSON.stringify([...new Set(a)].sort())===JSON.stringify([...new Set(b)].sort());
    if (!row || row.goal!==units.get(r.component)?.goal || !compare(list(row.questions),r.questions)) {
      add('error','coverage-mismatch',r.source,'Afgeleide les-, doel- of vraagkoppeling ontbreekt of wijkt af',{component:r.component});
    }
    links.delete(target);
  }
  for (const row of links.values()) {
    if (row.segment?.startsWith('v2/')) add('error','coverage-orphan',row.claim,'Dekkingsmatrix bevat een overbodige koppeling',{segment:row.segment});
  }
  for (const ch of chapters) for (const c of list(ch.claims)) {
    const associated = sourcesByClaim.get(JSON.stringify([ch.id,c.id])) ?? [];
    const used = associated.some(s=>s.usedIn.length);
    const status = used ? 'integrated' : 'analysed';
    claimRows.push({id:c.id,chapter:ch.id,author:ch.author,year:ch.year,statement:c.statement,evidence:c.evidence,
      printedPages:c.printedPages,pdfPage:c.pdfPage,status,sources:associated.map(s=>s.id)});
    if (!text(c.statement) || !text(c.evidence) || !text(c.printedPages)) {
      add('error','missing-evidence',c.id,'Corpusclaim zonder uitspraak, bewijs of oorspronkelijke pagina');
    }
    for (const link of list(c.links)) {
      if (link.lesson!==data.id || !link.review?.accepted) continue;
      const row = matrixRows.find(r=>r.chapter===ch.id && r.claim===c.id && r.segment===link.segment);
      const component = link.segment?.replace(/^v2\//,'');
      const u = units.get(component);
      const review = link.review;
      const segment = u && {heading:u.title,text:u,lead:[data.title,data.version,data.lead],
        references:[...sources.values()].filter(s=>byComponent.get(component)?.has(s.id)),bank:questionIds.get(component) ?? []};
      const current = segment && Array.isArray(link.questions) && reviewRevision(ch,c,link,segment);
      const date = Date.parse(review.date);
      if (review.kind!=='human-independent' || review.accepted!==true || !text(review.reviewer) ||
          !text(review.rationale) || !Number.isFinite(date) || new Date(date).toISOString().slice(0,10)!==review.date ||
          !current || current!==review.revision || row?.revision!==current || row.stage!=='validated') {
        add('error','unverified-review',c.id,'Geaccepteerde beoordeling heeft geen onafhankelijke menselijke herkomst of actuele bewijsrevisie',{segment:link.segment});
      }
    }
  }
  for (const row of matrixRows.filter(r=>r.stage==='validated')) {
    const ch=chaptersById.get(row.chapter);
    const claim=list(ch?.claims).find(c=>c.id===row.claim);
    if (!list(claim?.links).some(link=>link.lesson===data.id && link.segment===row.segment &&
       link.review?.kind==='human-independent' && link.review.accepted===true && link.review.revision===row.revision && text(row.revision))) {
      add('error','unsupported-validation',row.claim,'Gevalideerde matrixrij zonder passend beoordelingsrecord');
    }
  }
  for (const item of [data,...units.values(),...sources.values(),...bank.values(),...chapters,...chapters.flatMap(c=>list(c.claims))]) {
    if ([item.stage,item.status].includes('validated') || item.validated===true) {
      add('error','unsupported-validation',item.id,'Los validatielabel zonder revisiegebonden review');
    }
  }
  const didactics=data.schemaVersion>=3 ? checkKnowledge(data,chapters,findings.some(x=>x.severity==='error')) : undefined;
  if(didactics) {
    findings.push(...didactics.findings);
    if(matrix && matrix.didactics?.[data.id] && matrix.didactics[data.id].revision!==didactics.revision)
      add('error','stale-didactics',data.id,'Herbouw de didactische matrix na revisie');
    if(didactics.complete && (!matrix || matrixRows.some(r=>r.stage!=='validated'))){
      didactics.complete=false;
      add('error','incomplete-human-evidence',data.id,'Onafhankelijke controle van de leskoppelingen ontbreekt');
    }
  }
  return {didactics,lesson:data.id,version:data.version,lessonSha256:digest(data),
    limits:'Technische controle op records en koppelingen. Iedere inhoudelijke stelling, onafhankelijkheid van bronnen en semantische overlap vereist redactionele controle.',
    counts:{components:units.size,questions:bank.size,sources:sources.size,paragraphs:support.length,sourceLinks:evidence.size,
      corpusClaims:claimRows.length,integratedClaims:claimRows.filter(c=>c.status==='integrated').length,
      errors:findings.filter(f=>f.severity==='error').length,warnings:findings.filter(f=>f.severity==='warning').length,gaps:findings.filter(f=>f.severity==='gap').length},
    findings,objectives,components,bibliography,claims:claimRows,paragraphs:support};
}
