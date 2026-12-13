import { createHash } from "node:crypto";

// Compute status from evidence. A review is an auditable declaration by the editor.
// This code checks the links, never the truth of a claim or the sufficiency of a book.
function requireValue(condition, message) {
  if (!condition) throw Error(message);
}
const text = value => typeof value === 'string' && value.trim().length > 0;
function unique(values, name) {
  const set = new Set(values);
  requireValue(values.every(text) && set.size === values.length, 'Ongeldige of dubbele sleutel: ' + name);
  return set;
}

export function reviewRevision(chapter, claim, link, segment) {
  const values = [chapter.sha256, chapter.id, chapter.author, chapter.year, chapter.edition,
    chapter.pdfPage, chapter.pdfEnd, claim.id, claim.statement, claim.concept, claim.evidence,
    claim.pdfPage, claim.printedPages, link.lesson, link.segment, link.goal, [...link.questions].sort(),
    segment?.heading, segment?.text, segment?.lead, segment?.references];
  if (segment?.bank) values.push(segment.bank, chapter.title, chapter.printedPages);
  if (claim.pdfEnd!=null || claim.pdfAnchor!=null) values.push(claim.pdfEnd,claim.pdfAnchor);
  if(chapter.folioMap || chapter.missingPrintedPages) values.push(chapter.folioMap,chapter.missingPrintedPages);
  return createHash('sha256').update(JSON.stringify(values)).digest('hex');
}

export function coverage(catalogue, documents, chapters, {strict = false} = {}) {
  const lessons = new Map(catalogue.map(x => [x.id,x]));
  unique(catalogue.map(x => x.id), 'les');
  const questions = new Map(catalogue.map(lesson => {
    unique(lesson.questions.map(q=>q.id), 'vraag');
    return [lesson.id,new Map(lesson.questions.map(q=>[q.id,q]))];
  }));
  const segments = new Map(catalogue.map(lesson=>[lesson.id,new Map((lesson.segments ?? []).map(s=>[s.id,s]))]));
  unique(documents.map(x => x.sha256), 'document');
  const sources = new Map(documents.map(doc => {
    requireValue(/^[a-f0-9]{64}$/.test(doc.sha256), 'Ongeldige SHA-256');
    requireValue(['pending','partial','extracted','check','failed'].includes(doc.state), 'Onbekende extractiestatus');
    return [doc.sha256, doc];
  }));
  unique(chapters.map(x => x.id), 'hoofdstuk');
  unique(chapters.flatMap(x => x.claims.map(c => c.id)), 'bewering');
  const rows = [], linked = new Set(), used = new Set();
  for (const chapter of chapters) {
    const doc = sources.get(chapter.sha256);
    requireValue(doc && text(chapter.title), 'Onbekend document of hoofdstuk zonder titel');
    used.add(doc.sha256);
    const base = {sha256:doc.sha256, extraction:doc.state, chapter:chapter.id};
    if (!chapter.claims.length) rows.push({...base, stage:'open'});
    for (const claim of chapter.claims) {
      const end=claim.pdfEnd ?? claim.pdfPage;
      const anchor=claim.pdfAnchor ?? claim.pdfPage;
      if (strict) {
        requireValue(Number.isSafeInteger(end) && end>=claim.pdfPage && end<=chapter.pdfEnd && end<=doc.pages &&
          Number.isSafeInteger(anchor) && anchor>=claim.pdfPage && anchor<=end,'Ongeldig fysiek bereik of anker binnen hoofdstuk');
      }
      const pageReadable = strict && doc.state === 'check' && doc.indexedPages === doc.pages &&
        Array.isArray(doc.flaggedPages) && !doc.flaggedPages.some(n=>n>=claim.pdfPage && n<=end);
      requireValue((doc.state === 'extracted' || pageReadable) && Number.isSafeInteger(doc.pages) && doc.pages > 0,
        'Controleer eerst de technische extractie');
      requireValue([chapter.author, chapter.edition, claim.statement, claim.concept, claim.evidence,
        claim.printedPages].every(text) && Number.isInteger(chapter.year) && chapter.year > 0,
        'Auteur, editie, jaar, oorspronkelijke pagina of analyse ontbreekt');
      requireValue(Number.isInteger(claim.pdfPage) && claim.pdfPage >= 1 && claim.pdfPage <= doc.pages,
        'PDF-pagina buiten bereik');
      if (strict) {
        requireValue(Number.isInteger(chapter.pdfPage) && Number.isInteger(chapter.pdfEnd) &&
          claim.pdfPage >= chapter.pdfPage && claim.pdfPage <= chapter.pdfEnd, 'PDF-pagina buiten hoofdstuk');
      }
      const row = {...base, claim:claim.id, concept:claim.concept, printedPages:claim.printedPages};
      if (!claim.links.length) rows.push({...row, stage:'analysed'});
      for (const link of claim.links) {
        const ids = questions.get(link.lesson);
        const lesson = lessons.get(link.lesson);
        const segment = segments.get(lesson?.id)?.get(link.segment);
        if (strict) {
          requireValue(segment && lesson.goals.includes(link.goal), 'Onbekend segment of leerdoel');
          for (const id of link.questions) {
            const question = ids?.get(id);
            requireValue(question?.goal === link.goal && (!question?.segment || question.segment===link.segment),
              'Vraag hoort niet bij dit doel of segment');
          }
        }
        const revision = strict ? reviewRevision(chapter,claim,link,segment) : undefined;
        requireValue(ids && text(link.segment), 'Onbekende les of leeg segment');
        for (const id of unique(link.questions, 'vraagkoppeling')) {
          requireValue(ids.has(id), 'Vraag hoort niet bij deze les');
        }
        let stage = 'integrated';
        if (link.review != null) {
          const {reviewer, date, rationale, accepted} = link.review;
          requireValue(text(reviewer) && text(rationale) && /^\d{4}-\d{2}-\d{2}$/.test(date)
            && Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10) === date
            && typeof accepted === 'boolean', 'Onvolledige beoordeling');
          stage = accepted && (!strict || (link.review.kind==='human-independent' && link.review.revision === revision)) ? 'validated' : 'revision';
        }
        linked.add(link.lesson);
        rows.push({...row, lesson:link.lesson, segment:link.segment, goal:link.goal, questions:[...link.questions], revision, stage});
      }
    }
  }
  for (const doc of documents) if (!used.has(doc.sha256)) {
    rows.push({sha256:doc.sha256, extraction:doc.state, stage:'open'});
  }
  return {rows, unlinkedLessons:catalogue.filter(l => !linked.has(l.id)).map(l => l.id)};
}
