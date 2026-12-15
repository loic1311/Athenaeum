// Single-file local preview. Only lesson material, never the register, source pages or index.
import { readFile,writeFile,rename,realpath } from 'node:fs/promises';
import { join,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from '../../v2/paideia/course.mjs';
const web = new URL('../../v2/paideia/',import.meta.url);
const root = await realpath(fileURLToPath(new URL('../..',web)));
const folder = await realpath(process.argv[2]);
if (folder===root || folder.startsWith(root+sep)) throw Error('Kies een privémap buiten de repository');
const slug=process.argv[3]??'';
if(slug && !/^[a-z0-9][a-z0-9_-]*$/.test(slug))throw Error('Ongeldige lescode');
const suffix=slug?'-'+slug:'';
const lesson = validate(JSON.parse(await readFile(join(folder,'les'+suffix+'.private.json'),'utf8')));
if(lesson.schemaVersion>=3){
  const matrix=JSON.parse(await readFile(join(folder,'dekking.json'),'utf8'));
  const {checkKnowledge}=await import('../../v2/paideia/knowledge.mjs');
  const report=checkKnowledge(lesson,JSON.parse(await readFile(join(folder,'hoofdstukken.json'),'utf8')));
  if(!report.technical || report.revision!==matrix.didactics?.[lesson.id]?.revision)throw Error('Herbouw de dekkingsmatrix');
  lesson.coverage=report.rows.map(({id,gaps,variants})=>({id,gaps,variants}));
  lesson.reviewed=report.ai;
  const material=await readFile(join(folder,'dag'+suffix+'.private.json'),'utf8')
    .catch(e=>{if(e.code!=='ENOENT')throw e});
  if(material){
    lesson.daily=JSON.parse(material);
    if(lesson.daily.revision!==report.revision)throw Error('Verouderde kenniskaarten');
    const {library}=await import('../../v2/daily/praeceptor.mjs');
    library([lesson]);
  }
}
const read = file=>readFile(new URL(file,web),'utf8');
const progress=(await read('progress.mjs')).replace(/^import .*$/m,'').replace(/^export /gm,'');
const planner=lesson.daily?(await read('../daily/praeceptor.mjs')).replace(/^import .*$/gm,'').replace(/^export /gm,''):'';
const code = (await read('course.mjs')).replace(/^export /gm,'')+'\n'+progress+'\n'+planner+'\n'+await read('reader.js');
const readStyle = await read('reader.css');
const html = (await read('reader.html')).replace('/*STYLE*/',()=>readStyle)
  .replace('/*SCRIPT*/',()=>code).replace('/*DATA*/',()=>JSON.stringify(lesson).replaceAll('<','\\u003c'));
const out = join(folder,'paideia'+suffix+'.private.html');
await writeFile(out+'.tmp',html,{mode:0o600,flag:'wx'});
await rename(out+'.tmp',out);
