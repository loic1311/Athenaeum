"""Bundle the existing private lesson packages and district in one offline HTML file."""
from pathlib import Path
import base64
import json
import os
import re
import subprocess
import sys
import register

ROOT = Path(__file__).resolve().parents[2]


def bundle(folder, output):
    if folder.is_relative_to(ROOT) or output.is_relative_to(ROOT):
        raise ValueError('Houd de privébestanden buiten Git.')
    data = register.district_data(folder)
    data['register'] = False
    # Check all private banks as a collection before creating any lesson packages.
    subprocess.run(['node', '--input-type=module', '-e', """
      import {checkCollection} from './v2/paideia/knowledge.mjs';
      import {readFileSync as file} from 'node:fs';
      const courses=process.argv.slice(1).map(path=>JSON.parse(file(path,'utf8')));
      checkCollection(courses,{exclusiveFamilies:true});
    """, *[str(folder/('les'+('-'+c['slug'] if c['slug'] else '')+'.private.json'))
           for c in data['courses']]], cwd=ROOT, check=True)
    for course in data['courses']:
        slug = course['slug']
        suffix = '-' + slug if slug else ''
        subprocess.run(['node', str(ROOT/'scripts/v2/package.mjs'), str(folder), slug], check=True)
        course['html'] = (folder/f'paideia{suffix}.private.html').read_text(encoding='utf8')
    data.update(json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
      import {legacyCatalogue,buildings,paths} from './v2/catalog.mjs';
      import {coastlines} from './v2/wijk/rooms.mjs';
      import {readFileSync as file} from 'node:fs';
      const coast=coastlines(JSON.parse(file('academy/content/atlas-land.json')));
      console.log(JSON.stringify({coast,buildings,paths,lessons:legacyCatalogue()}));
    """], cwd=ROOT)))
    data['periods'] = json.loads((ROOT/'v2/wijk/periods.json').read_text(encoding='utf8'))
    data['plates'] = {p.stem.split('-')[-1]: 'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode()
                      for p in (ROOT/'assets/sources/rome').glob('plate-*.jpg')}
    styles = ''.join((ROOT/'v2'/p).read_text(encoding='utf8') for p in ['wijk/court.css', 'daily/daily.css'])
    # Local module scope prevents variable collisions. All cross-module declarations are named.
    mods = ['wijk/art','wijk/model','wijk/rome','wijk/globe','wijk/stone','wijk/render',
            'wijk/scene','wijk/seasons','wijk/zone','wijk/rooms','paideia/course','paideia/progress',
            'daily/praeceptor','daily/journal','daily/ephemeris','wijk/court']
    js = ['const data='+json.dumps(data,ensure_ascii=True,separators=(',',':')).replace('<',r'\u003c')+';',
          'const modules={catalog:data};']
    for name in mods:
        source = (ROOT/'v2'/(name+'.mjs')).read_text(encoding='utf8')
        names = re.findall(r'^export (?:async )?(?:function|const) (\w+)', source, re.M)
        if name == 'wijk/stone':
            names.extend(['ash','stone','shade','glass','copper','brass','slate','brick'])
        if name == 'wijk/scene':
            names.append('renderer')
            source = source.replace('export {renderer}', 'import {renderer}')
        source = re.sub(r"^import (\{[^}]+\}) from '[^']*/(\w+)\.mjs';",r'const \1=modules.\2;',source,flags=re.M)
        source = re.sub(r"import\('\./(\w+)\.mjs'\)",r'Promise.resolve(modules.\1)',source)
        source = re.sub('^export ', '', source, flags=re.M)
        source = source.replace("new URL('../../assets/sources/rome/plate-'+id+'.jpg',import.meta.url).href","data.plates[id]")
        if re.search(r'^(?:export |import )',source,re.M) or 'import(' in source:
            raise ValueError('Controleer module '+name)
        js.append('modules.'+name.split('/')[-1]+'=(()=>{\n'+source+'\nreturn {'+','.join(names)+'};})();')
    js.append("""
let exit;
const root=document.querySelector('#court'), help=document.querySelector('#older');
function explain(hash='#meer'){
  help.querySelector('a').href='http://127.0.0.1:8765/app/'+hash;
  help.showModal();
}
function show(){
  let path;
  try{path=(location.hash||'#wijk/vandaag').slice(1).split('/').map(decodeURIComponent)}
  catch{location.hash='wijk/vandaag';return}
  if(path[0]!=='wijk'){location.hash='wijk';return}
  exit=modules.court.navigate(root,{path,records:[],profile:null,lessons:data.lessons,progress:new Map(),
    privateData:data,refresh:show,account:()=>explain()},exit);
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if(a&&!a.closest('#older')&&a.hash&&a.getAttribute('href')?.startsWith('#')&&!a.hash.startsWith('#wijk')){
   e.preventDefault();explain(a.hash)
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!e.target.closest('input,textarea,dialog')){e.preventDefault();root.querySelector('.finder')?.click()}
});
addEventListener('hashchange',show);show();
""")
    code = '\n'.join(js)
    subprocess.run(['node','--check','--input-type=module'], input=code.encode(), check=True)
    html = """<!doctype html><html lang="nl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="referrer" content="no-referrer"><title>Athenaeum · Vandaag · 07B</title>
<style>body{margin:0}#older{max-width:min(28em,78vw);background:#17302d;color:#fff4db;font:17px/1.5 system-ui;border:none;border-radius:12px;padding:24px}#older::backdrop{background:#0d231fbc}#older a{color:#f4d398}#older button{font:inherit;border:0;border-radius:6px;padding:8px 18px;cursor:pointer}
""" + styles + """</style><main id="court"></main><dialog id="older"><h2>Volledige ontwikkelversie</h2>
<p>Start de lokale app met Start.py uit het privépakket om dit onderdeel te openen. De losse preview bevat de wijk, de atlas, het bronnenoverzicht, de twee proeflessen en de dagelijkse studieomgeving.</p>
<p><a rel="noopener noreferrer" target="_blank">Open in de lokale app</a></p><form method="dialog"><button>Terug naar de preview</button></form></dialog><script type="module">""" + code + '</script></html>'
    tmp = output.with_name(output.name+'.tmp')
    with tmp.open('x',encoding='utf8') as f:
        f.write(html)
    tmp.replace(output)


if __name__ == '__main__':
    os.umask(0o077)
    bundle(Path(sys.argv[1]).resolve(strict=True), Path(sys.argv[2]).resolve())
