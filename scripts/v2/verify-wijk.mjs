import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {legacyCatalogue,buildings,paths} from '../../v2/catalog.mjs';
import {activity,neutral,layout,light,flight,transit,camera,ids,doorPoint} from '../../v2/wijk/model.mjs';
import {mount} from '../../v2/wijk/court.mjs';
import {geometry} from '../../v2/wijk/scene.mjs';
import {atlasViewState,matchEdition,areas,pathURL,coastlines,timelineRows,dateWindow} from '../../v2/wijk/rooms.mjs';
import {planArt,mural} from '../../v2/wijk/art.mjs';
import {seasons} from '../../v2/wijk/seasons.mjs';
const read=name=>file(new URL('../../'+name,import.meta.url),'utf8');
const periods=JSON.parse(read('v2/wijk/periods.json')), lessons=legacyCatalogue();

test('Bibliographic filters distinguish evidence from indexing, metadata and page loss',()=>{
  const entry={title:'Thème',authors:['A'],fields:['F'],status:'Leesbaarheid controleren',claims:0,gaps:[1]};
  for(const flag of ['review','gaps'])assert.ok(matchEdition(entry,'theME','F','A',flag));
  for(const flag of ['claims','failed','unknown'])assert.equal(matchEdition(entry,'','','',flag),false);
  assert.equal(matchEdition(entry,'','F','B',''),false);
  assert.equal(matchEdition(entry,'','G','A',''),false);
  assert.ok(matchEdition({...entry,authors:[]},'','','','unknown'));
  assert.ok(matchEdition({...entry,status:'Extractiefout'},'','','','failed'));
  assert.ok(matchEdition({...entry,claims:2},'','','','claims'));
});

test('Seven chronological headings and Historiai have separate, local decorative illustrations',()=>{
  const panels=Array.from({length:8},(_,i)=>mural(i));
  assert.equal(new Set(panels).size,8);
  for(const panel of panels){
    assert.match(panel,/^<svg .*aria-hidden="true"/);
    assert.doesNotMatch(panel,/href=|NaN|undefined|<script/);
  }
});

test('One catalogue drives seven independent building links in both modes',()=>{
  assert.equal(typeof mount,'function');
  assert.equal(ids.length,7);
  assert.deepEqual(ids,buildings.map(s=>s.toLowerCase()));
  assert.equal(planArt(ids.map(()=>activity())).split('class="villa"').length-1,7);
});
test('Every historical path has existing rows. Local editions only appear in Rome with distinct links',()=>{
  const fixture=[{id:periods.find(p=>p[1]===3)[0],year:-33,slug:'demo'}];
  assert.equal(paths.length,7);
  assert.equal(new Set(paths.map((_,i)=>pathURL(i))).size,7);
  paths.forEach((_,i)=>{
    const rows=timelineRows(periods,lessons,i,fixture);
    assert.ok(rows.some(x=>!x.private));
    assert.equal(rows.filter(x=>x.private).length,Number(i===3));
    assert.equal(new Set(rows.map(x=>x.href)).size,rows.length);
    assert.equal(rows.length,periods.filter(row=>row[1]===i).length+Number(i===3));
    assert.ok(rows.every((x,j)=>!j||x.date>=rows[j-1].date));
    if(i===3)assert.ok(rows.every(x=>x.private||lessons.find(l=>l.id===x.id)?.track==='roman'));
  });
});
test('Map polygons have no country layer, areas keep multiple choices and all paths',()=>{
  assert.ok(coastlines(JSON.parse(read('academy/content/atlas-land.json'))).startsWith('M'));
  assert.ok(areas.every(set=>set.length>1));
  assert.equal(new Set(areas.flat()).size,7);
  assert.deepEqual(dateWindow({period:'ca. 400–320 v.Chr.'}),[-400,-320]);
  assert.deepEqual(dateWindow({date:50,period:'mogelijk rond het midden van de eeuw'}),[50,50]);
});
test('Local time, gradual lighting and separately loadable seasons',()=>{
  assert.deepEqual([2,5,8,11].map(m=>light(new Date(2026,m,21)).season),['lente','zomer','herfst','winter']);
  assert.equal(Object.keys(seasons).length,4);
  assert.deepEqual([8,12,18,23].map(h=>light(new Date(),h).phase),['Ochtend','Dag','Avond','Nacht']);
  assert.ok(light(new Date(),19).day>light(new Date(),21).day);
});
test('Lighting depends on recorded activity, not lesson availability or future events',()=>{
  const day=86400000,t=100*day;
  assert.equal(activity([t+1,-5],t).amount,0);
  assert.ok(activity([t-30*day],t).amount<activity([t],t).amount);
  assert.ok(activity([t-day,t],t).amount>activity([t],t).amount);
  assert.equal(activity([t,t],t).amount,activity([t],t).amount);
});
test('Both spatial layouts put all entrances in frame and select a finite endpoint',()=>{
  for(const [w,h] of [[320,600],[390,844],[820,1180],[1440,920],[1920,1080]]){
    const {sites}=layout(w,h);
    assert.equal(sites.length,7);
    for(const [i,site] of sites.entries()){
      const [x,y]=camera(w,h,neutral).project(site[0],3,site[1]);
      assert.ok(x>0&&x<w&&y>0&&y<h);
      const target=transit(neutral,site,i,1);
      assert.equal(target.zoom>1,i!==0);
      assert.ok(Object.values(target).every(Number.isFinite));
    }
  }
});
test('Cancelling an old frame cannot commit its route. Reduced motion is synchronous',()=>{
  let frame,called=0;
  const cancel=flight(800,()=>{},()=>called++,f=>{frame=f},()=>{});
  frame(10);cancel();frame(1010);assert.equal(called,0);
  flight(0,t=>assert.equal(t,1),()=>called++,()=>{},()=>{});
  assert.equal(called,1);
});
test('Triangle streams are finite. Lite mode costs less, real window state changes material',()=>{
  const sites=layout(1280,900).sites;
  const lit=ids.map(()=>({amount:1}));
  const full=geometry(sites,[],seasons.herfst,false),low=geometry(sites,[],null,true);
  const recent=geometry(sites,lit,null,true);
  assert.ok(full.length>low.length&&low.length>0&&full.length%30===0&&full.every(Number.isFinite));
  assert.equal(low.length,recent.length);
  assert.ok(recent.some((s,i)=>i%10===9&&s===4&&low[i]!==s));
});
test('No private or optional scene assets enter required learning caches',()=>{
  const m=JSON.parse(read('sw-assets.js').split('self.learningAssets = ')[1].trim().slice(0,-1));
  assert.ok(m.district.length>0&&m.district.every(x=>!m.initial.includes(x)&&!m.all.includes(x)));
  assert.ok(m.initial.includes('./v2/wijk/court.mjs'));
  assert.ok(!JSON.stringify(m).match(/private|wijk-data|sqlite|register\.json/));
});

import {journey} from '../../v2/wijk/court.mjs';
import {orthographic,turnDistance,regions} from '../../v2/wijk/globe.mjs';
test('The globe puts each choice on the visible surface and turns via the shortest arc',()=>{
 assert.equal(regions.length,areas.length);
 for(const [lon,lat,,edge] of regions){
   const [x,y,z]=orthographic(lon,lat,lon,lat);
   assert.ok(Math.hypot(x,y,z-1)<1e-8);
   assert.ok(orthographic(lon+180,-lat,lon,lat)[2]<0);
   assert.ok(edge.length>=4);
 }
 assert.equal(turnDistance(179,-179),2);
 assert.equal(turnDistance(-179,179),-2);
});
test('Arrival, orbit, descent and reader have explicit return journeys',()=>{
 const a='wijk',b=a+'/paideia',c=b+'/rome',d=b+'/les/example';
 assert.deepEqual([journey(a,b),journey(b,c),journey(c,d),journey(d,c),journey(c,b),journey(b,a)],
 ['rise','dive','read','close','orbit','land']);
 for(const year of ['-60','117','200']){
   const map=b+'/kaart/'+year;
   assert.deepEqual([journey(map,c),journey(c,map),journey(map,a),journey(map,b)],['dive','orbit','land','']);
 }
 assert.equal(journey(a,a),'');
 assert.equal(journey('wijk/lingua',a),'retreat');
 for(const [i,site] of layout(1400,900).sites.entries()){
   const middle=transit(neutral,site,i,.5),end=transit(neutral,site,i,1);
   assert.ok(i?end.zoom>middle.zoom&&end.tilt<0:middle.z<end.z&&end.tilt>0);
   assert.ok(Math.abs(transit(neutral,site,i,.999).zoom-end.zoom)<1e-6);
 }
});

import {gallery} from '../../v2/wijk/art.mjs';
test('The six thresholds carry distinct, local illustrations into their rooms',()=>{
 const rooms=ids.slice(1).map((_,i)=>gallery(i+1));
 assert.equal(new Set(rooms).size,6);
 for(const room of rooms){
   assert.match(room,/class="foreground"/);
   assert.match(room,/class="gallery" aria-hidden="true"/);
   assert.doesNotMatch(room,/undefined|NaN|https?:|<script|<image/);
 }
 assert.match(rooms[1],/fill="url\(#stack\)"/);
});
test('Close approaches aim at the actual front door in both layouts and preserve depth at rest',()=>{
 for(const [w,h] of [[390,844],[1440,920]]){
   const {sites}=layout(w,h);
   assert.equal(camera(w,h,neutral).inverseDepth,1/110);
   for(const [i,[x,z,a]] of sites.entries()){
     if(!i)continue;
     assert.deepEqual(doorPoint(sites[i]),[x+3.6*Math.sin(a),2.08,z+3.6*Math.cos(a)]);
     const pose=transit(neutral,sites[i],i,1);
     const cam=camera(w,h,pose);
     const [u,v]=cam.project(x+3.6*Math.sin(a),2.08,z+3.6*Math.cos(a));
     assert.ok(Math.hypot(u-w/2,v-h/2)<.01);
     assert.ok(cam.inverseDepth>.15);
   }
 }
});

import {romanExtents} from '../../v2/wijk/rome.mjs';
test('Roman time slices retain distinct geometry in the offline graph',()=>{
 const layers=[-60,117,200].map(y=>romanExtents[y]);
 assert.equal(new Set(layers.map(x=>JSON.stringify(x))).size,3);
 for(const rings of layers){
   assert.ok(rings.length>1);
   for(const ring of rings)assert.ok(ring.length>=3&&ring.every(([x,y])=>
     Number.isInteger(x)&&Number.isInteger(y)&&x>=-100&&x<=440&&y>=220&&y<=570));
 }
 const m=JSON.parse(read('sw-assets.js').split('self.learningAssets = ')[1].trim().slice(0,-1));
 assert.ok(m.initial.includes('./v2/wijk/rome.mjs'));
});

test('Returning to a dated map preserves the projection without overriding another year',()=>{
 const saved={epoch:'117',area:-1,layer:'-1',flat:true,pose:[31,42,1.8]};
 assert.deepEqual(atlasViewState({year:117},saved),saved);
 assert.deepEqual(atlasViewState(undefined,saved),saved);
 assert.deepEqual(atlasViewState({year:-60},saved),{epoch:'-60',area:-1,layer:'-1',flat:false,pose:[17,39,2.14]});
 assert.equal(atlasViewState({year:117},null).flat,false);
 assert.equal(atlasViewState(undefined,null),null);
});
