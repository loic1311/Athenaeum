import test from 'node:test';
import assert from 'node:assert/strict';
import { coverage, reviewRevision } from '../../v2/coverage.mjs';

test('Strikte dekking bindt goedkeuring aan PDF, pagina, bewering, segment en doel', () => {
  const sha256 = 'a'.repeat(64);
  const doc = {sha256, pages:5, state:'check', indexedPages:5, flaggedPages:[1]};
  const segment = {id:'segment-1', heading:'Politiek', text:'Testtekst'};
  const lesson = {id:'r', goals:['g'], segments:[segment], questions:[{id:'q',goal:'g'}]};
  const link = {lesson:'r', segment:'segment-1', goal:'g', questions:['q']};
  const claim = {id:'c', concept:'beleid', statement:'Proef', evidence:'Proeftekst',
    printedPages:'1', pdfPage:3, links:[link]};
  const chapter = {id:'ch', sha256, author:'A', year:2020, edition:'E', title:'H',
    pdfPage:3, pdfEnd:4, claims:[claim]};
  link.review = {reviewer:'R', accepted:true, date:'2026-12-13', rationale:'Proef',
    revision:reviewRevision(chapter,claim,link,segment)};
  const stage = () => coverage([lesson],[doc],[chapter],{strict:true}).rows[0].stage;
  assert.equal(stage(),'revision');
  link.review.kind='human-independent';
  assert.equal(stage(),'validated');
  claim.pdfEnd=4;
  assert.equal(stage(),'revision');
  doc.flaggedPages.push(4);
  assert.throws(stage,/extractie/);
  doc.flaggedPages.pop();
  claim.pdfAnchor=5;
  assert.throws(stage,/anker/);
  delete claim.pdfAnchor;
  delete claim.pdfEnd;
  claim.statement = 'Gewijzigde bewering';
  assert.equal(stage(),'revision');
  claim.statement = 'Proef';
  segment.text = 'Gewijzigde leertekst';
  assert.equal(stage(),'revision');
  link.segment = 'onbekend';
  assert.throws(stage,/segment/);
  link.segment = 'segment-1';
  claim.pdfPage = 5;
  assert.throws(stage,/hoofdstuk/);
  claim.pdfPage = 3;
  doc.flaggedPages.push(3);
  assert.throws(stage,/extractie/);
});
