export const ids=['paideia','lingua','bibliotheca','encyclopaedia','traditio','examens','overige'];
export const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
export const neutral={zoom:1,turn:0,x:0,y:0,z:0};
export function light(date=new Date(),hour=null) {
  const h=hour==null?date.getHours()+date.getMinutes()/60:Number(hour);
  const sun=Math.cos((h-13)*Math.PI/12);
  return {hour:h,day:clamp((sun+.24)*2,0,1),gold:clamp(1-Math.abs(sun-.12)*2,0,1),
    phase:h<6||h>=20?'Nacht':h<10?'Ochtend':h<17?'Dag':'Avond',
    season:['winter','lente','zomer','herfst'][Math.floor(((date.getMonth()+1)%12)/3)]};
}
export function activity(events=[],now=Date.now()){
  const times=events.filter(t=>Number.isFinite(t)&&t>0&&t<=now);
  let latest=0;
  for(const time of times) latest=Math.max(time,latest);
  if(!latest)return {amount:0,label:'Geen activiteit geregistreerd'};
  if(now-latest>=30*86400000)return {amount:.15,label:'Langer dan 30 dagen geleden · herhaling aanbevolen'};
  const days=new Set(times.filter(t=>now-t<30*86400000).map(t=>new Date(t).toDateString()));
  return {amount:days.size>1?.92:.45,label:days.size>1?'Actief op '+days.size+' dagen in de afgelopen 30 dagen':'Recent bestudeerd'};
}
export function layout(w,h){
  const narrow=w/h<.96;
  const sites=narrow?[[0,-27,0],[-11,2,.25],[-11,-12,.14],[11,-12,-.17],[11,2,-.25],[-10,16,.22],[10,16,-.25]]:
    [[0,-15,0],[-24,2,.59],[-18,-12,.25],[18,-12,-.25],[24,2,-.59],[-15,15,.36],[15,15,-.36]];
  return {narrow,sites};
}
export function camera(w,h,pose){
  const narrow=layout(w,h).narrow;
  const pitch=(narrow?.86:.644)+(pose.tilt||0)-(narrow?.216:0)*(pose.approach||0);
  const scale=Math.min(w/(narrow?42:72),h/(narrow?54:44))*pose.zoom;
  const a=Math.sin(pose.turn),b=Math.cos(pose.turn),s=Math.sin(pitch),c=Math.cos(pitch);
  const eye=[pose.x,pose.y+(narrow?5.5-2.2*(pose.approach||0):3.3),pose.z];
  function axis(x,y,z){return [x,y,z,-x*eye[0]-y*eye[1]-z*eye[2]]}
  const axes=[axis(b,0,-a),axis(-a*s,c,-b*s),axis(a*c,s,b*c)];
  function project(x,y,z){
    const [u,v,t]=axes.map(([i,j,k,l])=>x*i+y*j+z*k+l);
    return [w/2+u*scale/(1-t/165),h/2-v*scale/(1-t/165)];
  }
  // Shorten the near range at the doorway so a tree or neighbouring
  // roof behind the visitor cannot hide the selected facade.
  const approach=clamp(((pose.approach||0)-.32)/.54,0,1);
  const inverseDepth=1/110+approach*approach*.18;
  return {project,axes,inverseDepth,scale:[2*scale/w,2*scale/h]};
}
export function doorPoint([x,z,a]){
  return [x+3.6*Math.sin(a),2.08,z+3.6*Math.cos(a)];
}
export function transit(pose,site,i,t){
  const [x,z]=site;
  const v=t*t*t*(10+t*(-15+6*t)),arc=4*v*(1-v);
  const [dx,dy,dz]=doorPoint(site);
  const dst=i===0?{zoom:.38,x:0,y:0,z:0,turn:.14}:{zoom:7.6,x:dx,y:dy-3.3,z:dz,turn:site[2]};
  const at=Object.fromEntries(Object.keys(neutral).map(k=>[k,pose[k]+v*(dst[k]-pose[k])]));
  at.tilt=(i===0?.65:-.29)*v;
  if(i)at.approach=v;
  if(i===0){at.z+=z*.78*arc;at.zoom+=arc*.97;at.tilt-=.24*arc}
  else {at.x-=x*.04*arc;at.y+=1.17*arc;at.zoom-=arc*1.41}
  return at;
}
export function flight(duration,paint,done,request=requestAnimationFrame,stop=cancelAnimationFrame){
  let handle,base,cancelled=false;
  function step(now){
    if(cancelled)return;
    base??=now;
    const t=duration?clamp((now-base)/duration,0,1):1;
    paint(t);
    if(cancelled)return;
    if(t===1)done();
    else handle=request(step);
  }
  if(duration)handle=request(step);else step(0);
  return ()=>{cancelled=true;stop(handle)};
}
