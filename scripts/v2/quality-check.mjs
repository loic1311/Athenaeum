import { readFile } from 'node:fs/promises';
import { inspectLesson } from '../../v2/paideia/quality.mjs';
import { validate } from '../../v2/paideia/course.mjs';

const [file, chapters, matrix] = process.argv.slice(2);
if (!file || !chapters) {
  console.error('Gebruik: node scripts/v2/quality-check.mjs <les.json> <hoofdstukken.json> [dekking.json]');
  process.exit(2);
}
const read = async path => JSON.parse(await readFile(path,'utf8'));
const [data, corpus, links] = await Promise.all([read(file),read(chapters),matrix ? read(matrix) : undefined]);
const report = inspectLesson(data, corpus, {matrix:links});
try {
  validate(data);
} catch (error) {
  report.findings.push({severity:'error',code:'reader-schema',target:data.id,detail:error.message});
  report.counts.errors++;
}
console.log(JSON.stringify(report,null,2));
process.exitCode = Number(report.counts.errors>0);
