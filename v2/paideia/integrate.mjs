import { validate } from './course.mjs';

// Derive links from citations. Keep editorial reviews and unrelated course data intact.
export function integrate(catalogue, chapters, data) {
  validate(data);
  const lesson = catalogue.find(l=>l.id===data.id);
  if (!lesson) throw Error('Onbekende les');
  const evidence = [];
  for (const unit of data.units) {
    const goal = unit.goal;
    if (!lesson.goals.includes(goal)) throw Error('Onbekend leerdoel');
    const segment = 'v2/' + unit.id;
    if (lesson.segments.some(s=>s.id===segment)) throw Error('Dubbel segment');
    const bank = data.questions.filter(q=>q.unit===unit.id);
    const used = new Set([...unit.paragraphs,...bank].flatMap(p=>p.refs));
    const references = data.sources.filter(s=>used.has(s.id));
    lesson.segments.push({id:segment,heading:unit.title,text:unit,lead:[data.title,data.version,data.lead],references,bank});
    lesson.questions.push(...bank.map(q=>({id:q.id,goal,segment})));
    for (const source of references) {
      const questions = bank.filter(q=>q.refs.includes(source.id)).map(q=>q.id);
      const link = {lesson:data.id,segment,goal,questions};
      evidence.push({...link,component:unit.id,source:source.id,claim:source.claim,kind:source.kind,
        locator:source.label,stage:'integrated'});
      if (!source.claim) continue;
      const chapter = chapters.find(c=>c.id===source.chapter);
      const claim = chapter?.claims.find(c=>c.id===source.claim);
      if (!claim || claim.pdfPage!==source.pdf || claim.printedPages!==source.pages ||
          chapter.author!==source.author || chapter.year!==source.year) throw Error('Bron wijkt af · '+source.id);
      const prior = claim.links.find(l=>l.lesson===link.lesson && l.segment===segment);
      if (prior) Object.assign(prior,link);
      else claim.links.push(link);
    }
  }
  return evidence;
}
