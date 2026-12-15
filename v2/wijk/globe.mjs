// Geographic coordinates in degrees. Polygons are indicative selection areas only.
const rad=Math.PI/180;
export const regions=[
 [12,42,'#e4795f',[[6,45],[8,48],[14,47],[18,45],[14,43],[19,40],[16,36],[11,38],[10,42]]],
 [24,38,'#5aaeff',[[19,41],[22,42],[29,40],[28,35],[24,34],[20,36]]],
 [31,27,'#faca4d',[[28,31],[32,32],[34,29],[33,22],[31,20],[30,27]]],
 [44,34,'#eb9953',[[38,37],[42,38],[46,35],[49,30],[46,29],[41,32]]],
 [0,50,'#71c899',[[-9,50],[-6,57],[1,56],[8,53],[10,49],[3,44],[-5,43]]],
 [-43,19,'#ffb054',[[-57,26],[-43,38],[-27,29],[-27,10],[-44,4],[-54,13]]],
 [109,34,'#b291df',[[93,42],[118,46],[127,39],[120,25],[105,21],[97,28]]]
];
export function orthographic(lon,lat,center,tilt){
 const a=(lon-center)*rad,b=lat*rad,c=tilt*rad;
 const x=Math.cos(b)*Math.sin(a),z=Math.cos(b)*Math.cos(a);
 return [x,z*Math.sin(c)-Math.sin(b)*Math.cos(c),z*Math.cos(c)+Math.sin(b)*Math.sin(c)];
}
export const turnDistance=(from,to)=>((to-from)%360+540)%360-180;

// Paint the texture once, then inverse-project only the visible hemisphere.
// No GPU dependency or remote tile service. Reduce sample count while dragging.
// One bounded texture for repeated atlas visits, with no retained canvas or user data.
let lastCoast,lastTexture;
function vellum(coast){
 if(coast===lastCoast&&lastTexture)return lastTexture;
 const t=document.createElement('canvas'),w=t.width=2160,h=t.height=1080;
 const g=t.getContext('2d',{willReadFrequently:true});
 g.scale(2,2);
 const base=g.createLinearGradient(0,0,0,540);
 base.addColorStop(0,'#54888d');base.addColorStop(.48,'#185361');base.addColorStop(1,'#0e3445');
 g.fillStyle=base;g.fillRect(0,0,1080,540);
 const land=new Path2D(coast);
 g.lineJoin='round';
 for(const [size,color] of [[6,'#89e7d226'],[3,'#9bfff44a'],[1.2,'#d8fbdaac']]){
   g.lineWidth=size;g.strokeStyle=color;g.stroke(land);
 }
 const earth=g.createLinearGradient(0,0,0,540);
 for(const [n,col] of [[0,'#d9debd'],[.22,'#95ad93'],[.36,'#d4c393'],[.44,'#e3bf84'],[.52,'#82a78d'],[.68,'#b89f6d'],[1,'#eeecd9']])earth.addColorStop(n,col);
 g.fillStyle=earth;g.fill(land,'evenodd');
 g.strokeStyle='#856b4b';g.lineWidth=.48;g.stroke(land);
 g.save();g.clip(land,'evenodd');
 g.strokeStyle='#44372725';g.lineWidth=.45;g.beginPath();
 for(let i=-540;i<1080;i+=2){g.moveTo(i,540);g.lineTo(i+540,0)}
 g.stroke();g.restore();
 for(let k=0;k<36;k++){
   g.strokeStyle=k%3?'#eff4cf48':'#fff3c880';g.lineWidth=k%3?.36:.52;
   g.beginPath();g.moveTo(k*30,0);g.lineTo(k*30,540);
   g.moveTo(0,k*30);g.lineTo(1080,k*30);g.stroke();
 }
 const pixels=g.getImageData(0,0,w,h).data;
 for(let i=0;i<pixels.length;i+=4){
   const grain=((Math.imul(i/4,2654435761)>>>24)-128)*.081;
   for(let j=0;j<3;j++)pixels[i+j]+=grain;
 }
 lastCoast=coast;lastTexture=pixels;return pixels;
}

export function sphere(field,coast,{extent=()=>null,visible,select,signal,still,lightweight,initial,selected=-1}){
 const globe=field.querySelector('canvas'),ctx=globe.getContext('2d');
 const pixels=vellum(coast);
 const leaders=field.querySelector('svg');
 const pins=[...field.querySelectorAll('[data-region]')];
 let [lon,lat,zoom]=initial,active=selected,drag,frame,last=0;
 const targets=new Map();
 const tags=new Map();
 function leader(i,coords,path,color){
   let tag=tags.get(i);
   if(!tag){
     const element=(name,attrs)=>{
       const el=document.createElementNS('http://www.w3.org/2000/svg',name);
       for(const [key,val] of Object.entries(attrs))el.setAttribute(key,val);
       leaders.append(el);return el;
     };
     tag=[element('polygon',{'data-contour':i,stroke:'#fff4c4','stroke-dasharray':'3 4','stroke-width':2,
       fill:regions[i][2],'fill-opacity':'.29'}),element('path',{stroke:'#021b21','stroke-opacity':'.6','stroke-width':2.7}),
       element('path',{'stroke-width':1.25})];
     tags.set(i,tag);
   }
   tag[0].setAttribute('opacity',lit===i?'1':'0');tag[0].setAttribute('points',coords);
   tag[1].setAttribute('d',path);tag[2].setAttribute('d',path);tag[2].setAttribute('stroke',color);
 }
 function pruneTags(){
   for(const [i,tag] of tags)if(!targets.has(i)){tag.forEach(el=>el.remove());tags.delete(i)}
 }
 let scratch;
 const trig=new Map();
 function ringProjection(rings){
   if(!trig.has(rings))trig.set(rings,rings.map(r=>r.map(([a,b])=>{
     const az=a*rad/10,el=b*rad/10;
     return [Math.cos(el)*Math.sin(az),Math.cos(el)*Math.cos(az),Math.sin(el)];
   })));
   return trig.get(rings);
 }
 // Dated reconstructions have their own camera. Even at the edge,
 // clipping the visible hemisphere prevents picking a mirrored province.
 const empireView=[17,39,2.14];
 let lit=-1;
 function highlight(id){
   if(id===lit)return;
   lit=id;
   pins.forEach((pin,i)=>pin.classList.toggle('lit',i===lit));
   globe.style.cursor=id<0?'':'pointer';
   leaders.querySelectorAll('[data-contour]').forEach(n=>n.style.opacity=+n.dataset.contour===id?'1':'0');
 }
 const base=[19,29,1], ease=t=>t*t*t*(10+t*(-15+6*t));
 const on=(n,k,fn)=>n.addEventListener(k,fn,{signal});
 function paint(moving=false){
   if(!field.clientHeight){previousSize='';return;}
   const s=Math.min(moving?(lightweight?184:264):(lightweight?520:800),Math.max(240,Math.round(field.clientHeight*Math.min(2,devicePixelRatio*1.38))));
   if(globe.width!==s)globe.width=globe.height=s;
   const r=s*.467*zoom,m=s/2, c=Math.cos(lat*rad),d=Math.sin(lat*rad);
   if(!scratch||scratch.width!==s)scratch=ctx.createImageData(s,s);
   const img=scratch,p=img.data;
   const cut=.467*s,cut2=cut*cut;
   const origin=(lon*6%2160+3240);
   p.fill(0);
   for(let j=0;j<s;j++){
     const y=(m-j-.5)/r;
     const span=Math.sqrt(Math.max(0,cut2-(j+.5-m)**2));
     const end=Math.min(s,Math.ceil(m+span));
     for(let i=Math.max(0,Math.floor(m-span));i<end;i++){
       const x=(i+.5-m)/r,zz=1-x*x-y*y;
       if(zz<0)continue;
       const z=Math.sqrt(zz);
       const u=Math.floor(origin+Math.atan2(x,z*c-y*d)*343.77468)%2160;
       const v=Math.max(0,Math.min(1079,Math.floor(540-Math.asin(Math.max(-1,Math.min(1,y*c+z*d)))*343.77468)));
       const k=(v*2160+u)*4,h=(j*s+i)*4;
       const intensity=.40+.75*Math.max(0,z*.92+y*.28-x*.36),rim=(1-z)*(1-z)*(1-z);
       p[h]=pixels[k]*intensity+rim*86;p[h+1]=pixels[k+1]*intensity+rim*149;
       p[h+2]=pixels[k+2]*intensity+rim*176;p[h+3]=255;
     }
   }
   ctx.putImageData(img,0,0);
   globe.dataset.lon=String(Math.round(lon));
   ctx.save();ctx.beginPath();ctx.arc(m,m,Math.min(r,s*.467),0,Math.PI*2);ctx.clip();
   const project=(a,b)=>{const [x,y,z]=orthographic(a,b,lon,lat);return [m+x*r,m+y*r,z]};
   const W=field.clientWidth,H=field.clientHeight;

   targets.clear();
   const rings=extent();
   if(rings){
     const shape=new Path2D();
     const sin=Math.sin(lon*rad),cos=Math.cos(lon*rad);
     for(const ring of ringProjection(rings)){
       let started=false;
       for(const [a,b,h] of ring){
         const depth=b*cos+a*sin;
         const x=m+(a*cos-b*sin)*r,y=m+(depth*d-h*c)*r,z=depth*c+h*d;
         if(z<=0)continue;
         if(started)shape.lineTo(x,y);else shape.moveTo(x,y);
         started=true;
       }
       if(started)shape.closePath();
     }
     ctx.fillStyle='#bc352db8';ctx.fill(shape,'evenodd');
     ctx.lineJoin='round';ctx.lineWidth=s*.004;ctx.strokeStyle='#6b211c';ctx.stroke(shape);
     ctx.lineWidth=s*.0018;ctx.strokeStyle='#ffdf99';ctx.stroke(shape);
     targets.set(0,{shape});
     pins.forEach((pin,i)=>pin.hidden=i!==0);
     const pin=pins[0];
     delete pin.dataset.placed;pin.style.cssText='top:17%;left:1%;--tone:#ee8e65';
     if(pin.textContent!=='Rome')pin.textContent='Rome';
     ctx.restore();leaders.replaceChildren();tags.clear();
     return;
   }
   if(pins[0].textContent!=='Italië')pins[0].textContent='Italië';
   const slots=[[0,.40],[1,.27],[0,.84],[1,.56],[0,.18],[0,.63],[1,.81]];
   regions.forEach(([a,b,col,poly],i)=>{
     const [x,y,z]=project(a,b),pin=pins[i];
     const shown=visible(i)&&z>.08&&Math.hypot(x-m,y-m)<s*.46;
     if(pin.hidden===shown)pin.hidden=!shown;
     if(!shown)return;
     const hot=active===i;
     const shape=new Path2D();
     const edge=poly.map(([lng,phi])=>project(lng,phi));
     const [a0,b0]=edge.at(-1);
     shape.moveTo((a0+edge[0][0])/2,(b0+edge[0][1])/2);
     edge.forEach(([u,v],j)=>{
       const [p,q]=edge[(j+1)%edge.length];
       shape.quadraticCurveTo(u,v,(p+u)/2,(q+v)/2);
     });
     shape.closePath();
     targets.set(i,{shape,x,y});
     const coords=edge.map(([u,v])=>[(W/2+(u-m)*H/s).toFixed(1),(v*H/s).toFixed(1)].join(',')).join(' ');
     const tint=ctx.createRadialGradient(x,y,0,x,y,s*.08*zoom);
     tint.addColorStop(0,col+(hot?'ca':'87'));tint.addColorStop(1,col+'24');
     ctx.fillStyle=tint;ctx.shadowColor=col;ctx.shadowBlur=moving?0:s*(hot?.022:.008);ctx.fill(shape);
     ctx.shadowBlur=0;ctx.strokeStyle='#1f2c2899';ctx.lineWidth=s*.004;ctx.stroke(shape);
     ctx.lineWidth=s*(hot?.004:.002);ctx.strokeStyle=hot?'#fff8df':col;ctx.stroke(shape);
     const [side,top]=slots[i],X=W/2+(x-m)*H/s,Y=y*H/s;
     const end=side?W*.93:W*.07,bend=side?W*.73:W*.27;
     const path=`M${X.toFixed(1)} ${Y.toFixed(1)} L${bend} ${H*top} H${end}`;
     leader(i,coords,path,hot?'#fff2bf':col);
     if(pin.dataset.placed!==String(i)){
     pin.dataset.placed=String(i);
     pin.style.top=top*100+'%';pin.style[side?'right':'left']='1%';
     pin.style.setProperty('--tone',col);
     }
   });
   ctx.restore();pruneTags();
 }
 function stop(){cancelAnimationFrame(frame);frame=null}
 function focus(target,index=-1){
   stop();highlight(-1);active=index;drag=null;
   pins.forEach((p,i)=>p.setAttribute('aria-pressed',String(i===index)));
   const a=lon,b=lat,k=zoom,turn=turnDistance(a,target[0]);
   let start;
   function step(time){
     start??=time;
     const t=still()?1:Math.min(1,(time-start)/980),f=ease(t);
     lon=a+turn*f;lat=b+(target[1]-b)*f;zoom=k+(target[2]-k)*f;
     if(t===1||time-last>(lightweight?23:30)){paint(t<1);last=time}
     if(t<1)frame=requestAnimationFrame(step);
     else frame=null;
   }
   frame=requestAnimationFrame(step);
 }
 function move(delta){focus([lon+delta,lat,extent()?empireView[2]:1])}
 // Prefer the actual projected contour. The halo only extends the target
 // on small displays and never overrides a neighbouring polygon.
 function hit(e){
   const b=globe.getBoundingClientRect(),k=globe.width/b.width;
   const x=(e.clientX-b.left)*k,y=(e.clientY-b.top)*k;
   if(Math.hypot(x-globe.width/2,y-globe.height/2)>globe.width*.467)return -1;
   let distance=19*k,nearest=-1;
   for(const [id,t] of targets){
     if(ctx.isPointInPath(t.shape,x,y,'evenodd'))return id;
     if(!('x' in t))continue;
     const d=Math.hypot(t.x-x,t.y-y);
     if(d<distance){nearest=id;distance=d}
   }
   return nearest;
 }
 pins.forEach((p,i)=>{
   for(const type of ['pointerenter','focus'])on(p,type,()=>highlight(i));
   for(const type of ['pointerleave','blur'])on(p,type,()=>highlight(-1));
 });
 on(globe,'pointerleave',()=>highlight(-1));
 on(globe,'pointerdown',e=>{
   highlight(-1);
   stop();globe.setPointerCapture(e.pointerId);
   drag={x:e.clientX,y:e.clientY,a:lon,b:lat,id:e.pointerId};
 });
 on(globe,'pointermove',e=>{
   if(!drag){if(!frame)highlight(hit(e));return}
   if(drag.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(dx,dy)<5)return;
   drag.moved=true;
   lon=drag.a-dx*133/field.clientHeight/zoom;lat=Math.max(-74,Math.min(74,drag.b+dy*133/field.clientHeight/zoom));
   if(!frame)frame=requestAnimationFrame(()=>{frame=null;paint(true)});
 });
 on(globe,'pointerup',e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(!drag.moved){
     const id=hit(e);
     if(id>=0)select(id);
   }
   if(drag?.moved){stop();paint()}
   drag=null;
 });
 on(globe,'pointercancel',()=>{drag=null;stop();paint()});
 on(globe,'keydown',e=>{
   const dx=e.key==='ArrowRight'?30:e.key==='ArrowLeft'?-30:0;
   if(dx||e.key==='Home'){e.preventDefault();dx?move(dx):select(-1)}
 });
 let previousSize='';
 function resize(){
   const key=field.clientWidth+'x'+field.clientHeight;
   if(key===previousSize||!field.clientHeight)return;
   previousSize=key;paint();
 }
 const watch=new ResizeObserver(resize);watch.observe(field);
 signal.addEventListener('abort',()=>{stop();watch.disconnect()},{once:true});
 pins.forEach((p,i)=>p.setAttribute('aria-pressed',String(i===active)));
 resize();
 return {move,recenter:()=>focus(empireView,0),reset:()=>focus(base),focus(i){focus([...regions[i].slice(0,2),1.68],i)},position:()=>[lon,lat,zoom],cancel:stop};
}
