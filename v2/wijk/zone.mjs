import {gallery} from './art.mjs';
import {neutral,clamp,camera,layout,transit,flight,doorPoint} from './model.mjs';
export function zone(host,{names,states,light,quality,motion,onEnter,onMode,selected=0,returning=-1}){
 let pose={...neutral},running,dispose,cam,w,h,sites,narrow,canvas,render,scene,low,dead=false;
 const abort=new AbortController(),on=(node,event,handler,opts={})=>node.addEventListener(event,handler,{...opts,signal:abort.signal});
 const items=[...host.querySelectorAll('[data-site]')];
 const bed=host.querySelector('.terrain');
 const plan=host.querySelector('.plan');
 let fast=false,previous=0,settle,queued;
 function cancelPending(){
   clearTimeout(settle);cancelAnimationFrame(queued);queued=null;
 }
 const poseKey='athenaeum/wijk/view';
 try{
   const stored=JSON.parse(sessionStorage.getItem(poseKey));
   if(stored&&Number.isFinite(stored.zoom)&&Number.isFinite(stored.turn)){
     pose.zoom=clamp(stored.zoom,.82,1.52);pose.turn=clamp(stored.turn,-.23,.23)
   }
 }catch{}
 // Render the threshold before routing. The old and new views share
 // geometry even when the browser cannot capture a WebGL snapshot.
 let threshold;
 function reveal(i,reverse=false){
   threshold?.remove();
   threshold=document.createElement('div');
   threshold.className='threshold'+(reverse?' leaving':'');
   if(i)threshold.innerHTML=gallery(i);
   else threshold.innerHTML='<div class="seed"></div>';
   if(reverse&&i&&cam){
     // Project the door again after rotation or a change of screen size.
     const [x,y]=cam.project(...doorPoint(sites[i]));
     threshold.style.setProperty('--door-x',(clamp(x,0,w)-w/2)+'px');
     threshold.style.setProperty('--door-y',(clamp(y,0,h)-h/2)+'px');
   }
   bed.append(threshold);
   if(reverse){
     const layer=threshold;
     layer.onanimationend=e=>{if(e.target===layer)layer.remove()};
   }
 }
 function stop(){
   threshold?.remove();threshold=null;
   fast=false;
   cancelPending();
   running?.();running=null;
   host.classList.remove('moving');
   delete host.dataset.destination;
 }
 function draw(view=pose){
   if(dead||!w||!h||document.hidden)return;
   cam=camera(w,h,view);
   if(render){
     const ratio=fast?Math.min(.66,540/w):low?Math.min(.95,800/w):Math.min(devicePixelRatio,1.65,2050/w);
     const W=Math.round(w*ratio),H=Math.round(h*ratio);
     if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
     render.draw(cam,light);
     if(running||host.classList.contains('moving'))return;
     const origin=bed.getBoundingClientRect().top;
     const min=Math.max(10,(host.querySelector('.hud')?.getBoundingClientRect().bottom??0)-origin+11);
     const max=Math.min(h-34,(host.querySelector('.cam')?.getBoundingClientRect().top??h)-origin-38);
     // Batch all layout reads before moving the labels.
     const margins=items.map(node=>node.offsetWidth/2+5);
     const placed=[];
     items.forEach((item,index)=>{
       const i=+item.dataset.site,[x,z]=sites[i];
       const [u,v]=cam.project(x,.05,z+(i===0?7:4.97));
       const margin=margins[index],top=clamp(v,min,max);
       let left=clamp(u,margin,w-margin);
       // Foreshortening in landscape can place two touch targets on top
       // of each other. Use the nearest clear slot on the same row.
       const near=placed.filter(p=>Math.abs(p.top-top)<44);
       const free=a=>a>=margin&&a<=w-margin&&near.every(p=>Math.abs(p.left-a)>=margin+p.margin);
       if(!free(left)){
         const options=near.flatMap(p=>[p.left+p.margin+margin,p.left-p.margin-margin]);
         left=options.filter(free).sort((a,b)=>Math.abs(a-u)-Math.abs(b-u))[0]??left;
       }
       placed.push({top,left,margin});
       item.style.left=left+'px';
       item.style.top=top+'px';
     });
   }
 }
 function update(){
   if(w===bed.clientWidth&&h===bed.clientHeight)return;
   const size=layout(bed.clientWidth,bed.clientHeight);
   w=bed.clientWidth;h=bed.clientHeight;sites=size.sites;
   // The old composited projection targets a different doorway after
   // rotation. Finish the chosen route directly, without replaying it.
   if(render&&narrow!==size.narrow&&running){stop();onEnter(selected);return}
   if(render&&narrow!==size.narrow)render.upload(scene.geometry(sites,states,light.palette,low));
   narrow=size.narrow;
   draw();
 }
 function fallback(reason){
   stop();
   if(dead)return;
   if(canvas?.isConnected)canvas.remove();
   dispose?.();render=null;
   host.dataset.mode='plan';plan.hidden=false;
   for(const node of items)node.removeAttribute('style');
   onMode(false,reason);
 }
 function enter(i){
   if(dead)return;
   stop();previous=0;
   if(!render||!motion){onEnter(i);return}
   selected=i;
   host.classList.add('moving');
   host.dataset.destination=String(i);
   reveal(i);
   // A GPU-less browser can take hundreds of milliseconds per redraw. Render the
   // wider scene once and run the change in field of view on the compositor.
   if((render.software||low)&&canvas.animate&&quality!=='high'){
     const [x,y]=camera(w,h,pose).project(...doorPoint(sites[i]));
     const outbound=i===0;
     if(outbound)draw({...pose,zoom:pose.zoom*.48});
     else draw();
     const dst=outbound?'scale(1)':`translate(${(w/2-x)*3.65}px,${(h/2-y)*3.65}px) scale(3.65)`;
     const anim=canvas.animate([{transform:outbound?'scale(2.08333)':'scale(1)'},...(outbound?[{transform:'translateY(12%) scale(2.37)',offset:.22}]:[]),{transform:dst}],{
       duration:outbound?1750:1480,fill:'both',easing:'cubic-bezier(.39,0,.19,1)'});
     running=()=>{anim.onfinish=null;anim.cancel()};
     anim.onfinish=()=>{if(!dead&&running){running=null;onEnter(i)}};
     return;
   }
   fast=render.software||low;
   running=flight(i===0?1850:1540,t=>{
     const now=performance.now();
     if(previous&&now-previous>54&&(quality==='auto'||render.software))fast=true;
     previous=now;
     draw(transit(pose,sites[i],i,t));
   },()=>{running=null;onEnter(i)});
 }
 function adjust(zoom,turn,reset=false){
   if(running)stop();
   pose=reset?{...neutral}:{...neutral,zoom:clamp(pose.zoom+zoom,.82,1.52),turn:clamp(pose.turn+turn,-.23,.23)};
   try{sessionStorage.setItem(poseKey,JSON.stringify(pose))}catch{}
   if(!render||reset){cancelPending();fast=false;draw();return}
   // Coalesce wheel, drag and repeated key input. Restore detail only at rest.
   fast=quality==='auto'||quality==='low';
   if(!queued)queued=requestAnimationFrame(()=>{queued=null;draw()});
   clearTimeout(settle);
   if(fast)settle=setTimeout(()=>{if(!dead&&!running){fast=false;draw()}},180);
 }
 function pick(e){
   if(!render||!cam)return -1;
   const bounds=bed.getBoundingClientRect();
   let best=1,selected=-1;
   sites.forEach(([x,z],i)=>{
     if(!names[i])return;
     const [a,b]=cam.project(x,3,z);
     const k=cam.scale[0]*w/2;
     const score=((e.clientX-bounds.left-a)/((i===0?8.7:6.5)*k))**2+((e.clientY-bounds.top-b)/(5*k))**2;
     if(score<best){best=score;selected=i}
   });
   return selected;
 }
 function cancel(){stop();draw();items.find(b=>+b.dataset.site===selected)?.focus({preventScroll:true})}
 on(document,'keydown',e=>{if(e.key==='Escape'&&(running||threshold?.isConnected))cancel()});
 on(document,'visibilitychange',()=>{if(document.hidden)stop();else draw()});
 for(const node of items)on(node,'click',e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();enter(+node.dataset.site)}});
 // The decorative drawings share their single keyboard target with the labels.
 plan.querySelectorAll('.villa').forEach((villa,i)=>{
   const label=items.find(n=>+n.dataset.site===i);
   if(!label)return;
   on(villa,'pointerenter',()=>label.classList.add('aim'));
   on(villa,'pointerleave',()=>label.classList.remove('aim'));
   on(villa,'click',()=>{if(!render)enter(i)});
 });
 on(host,'click',e=>{
   const k=e.target.closest('[data-camera]')?.dataset.camera;
   if(k==='stop')cancel();
   if(k==='home')adjust(0,0,true);
   if(k==='left'||k==='right')adjust(0,k==='left'?-.07:.07);
   if(k==='in'||k==='out')adjust(k==='in'?.14:-.14,0);
 });
 const observer=new ResizeObserver(update);observer.observe(bed);update();
 async function start(){
   if(!motion||quality==='plan'||(quality==='auto'&&((navigator.deviceMemory||4)<3||navigator.connection?.saveData)))return fallback();
   try{
     scene=await import('./scene.mjs');
     if(dead)return;
     canvas=document.createElement('canvas');
     canvas.setAttribute('aria-hidden','true');
     on(canvas,'webglcontextlost',e=>{e.preventDefault();fallback('Grafische context verloren. De plattegrond blijft beschikbaar.')});
     low=quality==='low'||(quality==='auto'&&(narrow||navigator.hardwareConcurrency<=4));
     render=scene.renderer(canvas,lite=>scene.geometry(sites,states,light.palette,lite),low,quality==='auto');
     low=render.lite;
     dispose=()=>{render?.dispose();dispose=null};
     bed.prepend(canvas);
     plan.hidden=true;host.dataset.mode='space';
     onMode(true);
     draw();
     if(returning>=0){selected=returning;reveal(returning,true)}
     let drag;
     on(canvas,'pointerdown',e=>{drag={x:e.clientX,turn:pose.turn,id:e.pointerId,moved:false};canvas.setPointerCapture(e.pointerId)});
     on(canvas,'pointermove',e=>{
       if(drag&&e.pointerId===drag.id){
         const dx=e.clientX-drag.x;
         if(Math.abs(dx)>5)drag.moved=true;
         if(drag.moved)adjust(0,drag.turn-dx/w*.84-pose.turn);
       }else{
         const i=pick(e);
         canvas.style.cursor=i<0?'grab':'pointer';
         for(const btn of items)btn.classList.toggle('aim',+btn.dataset.site===i);
       }
     });
     on(canvas,'pointerleave',()=>{for(const btn of items)btn.classList.remove('aim')});
     on(canvas,'pointercancel',()=>{drag=null});
     on(canvas,'pointerup',e=>{const i=pick(e);if(drag&&!drag.moved&&i>=0)enter(i);drag=null});
     on(canvas,'wheel',e=>{if(!e.ctrlKey){e.preventDefault();adjust(-Math.sign(e.deltaY)*.06,0)}},{passive:false});
   }catch(error){fallback('3D is niet beschikbaar. De plattegrond blijft bruikbaar.')}
 }
 const ready=start();
 return {ready,destroy(){dead=true;stop();observer.disconnect();abort.abort();dispose?.()},refresh(time){Object.assign(light,time);draw()},adjust,enter};
}
