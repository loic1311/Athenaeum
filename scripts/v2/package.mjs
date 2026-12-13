// Single-file local preview. Only lesson material, never the register, source pages or index.
import { readFile,writeFile,rename,realpath } from 'node:fs/promises';
import { join,sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate } from '../../v2/paideia/course.mjs';
const web = new URL('../../v2/paideia/',import.meta.url);
const root = await realpath(fileURLToPath(new URL('../..',web)));
const folder = await realpath(process.argv[2]);
if (folder===root || folder.startsWith(root+sep)) throw Error('Kies een privémap buiten de repository');
const lesson = validate(JSON.parse(await readFile(join(folder,'les.private.json'),'utf8')));
const read = file=>readFile(new URL(file,web),'utf8');
const code = (await read('course.mjs')).replace(/^export /gm,'')+'\n'+await read('reader.js');
const readStyle = await read('reader.css');
const html = (await read('reader.html')).replace('/*STYLE*/',()=>readStyle)
  .replace('/*SCRIPT*/',()=>code).replace('/*DATA*/',()=>JSON.stringify(lesson).replaceAll('<','\\u003c'));
const out = join(folder,'paideia.private.html');
await writeFile(out+'.tmp',html,{mode:0o600,flag:'wx'});
await rename(out+'.tmp',out);
