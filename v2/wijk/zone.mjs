import {neutral,clamp,camera,layout,transit,flight} from './model.mjs';
export function zone(host,{names,states,light,quality,motion,onEnter,onMode,selected=0}){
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
 function stop(){
   fast=false;
   cancelPending();
   running?.();running=null;
   host.classList.remove('moving');
 }
 function draw(view=pose){
   if(dead||!w||!h||document.hidden)return;
   cam=camera(w,h,view);
   if(render){
     const ratio=fast?Math.min(.66,540/w):low?Math.min(.95,800/w):Math.min(devicePixelRatio,1.65,2050/w);
     const W=Math.round(w*ratio),H=Math.round(h*ratio);
     if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
     render.draw(cam,light);
     const origin=bed.getBoundingClientRect().top;
     const min=Math.max(10,(host.querySelector('.hud')?.getBoundingClientRect().bottom??0)-origin+11);
     const max=Math.min(h-34,(host.querySelector('.cam')?.getBoundingClientRect().top??h)-origin-38);
     // Batch all layout reads before moving the labels.
     const margins=items.map(node=>node.offsetWidth/2+5);
     items.forEach((item,index)=>{
       const i=+item.dataset.site,[x,z]=sites[i];
       const [u,v]=cam.project(x,.05,z+(i===0?7:4.97));
       item.style.left=clamp(u,margins[index],w-margins[index])+'px';
       item.style.top=clamp(v,min,max)+'px';
     });
   }
 }
 function update(){
   if(w===bed.clientWidth&&h===bed.clientHeight)return;
   const size=layout(bed.clientWidth,bed.clientHeight);
   w=bed.clientWidth;h=bed.clientHeight;sites=size.sites;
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
   // A GPU-less browser can take hundreds of milliseconds per redraw. Render the
   // wider scene once and run the change in field of view on the compositor.
   if(render.software&&canvas.animate&&quality!=='high'){
     const [x,y]=cam.project(sites[i][0],3,sites[i][1]);
     const outbound=i===0;
     if(outbound)draw({...pose,zoom:pose.zoom*.48});
     else draw();
     const dst=outbound?'scale(1)':`translate(${(w/2-x)*1.6}px,${(h/2-y)*1.6}px) scale(1.95)`;
     const anim=canvas.animate([{transform:outbound?'scale(2.08333)':'scale(1)'},{transform:dst}],{
       duration:790,fill:'both',easing:'cubic-bezier(.39,0,.19,1)'});
     running=()=>{anim.onfinish=null;anim.cancel()};
     anim.onfinish=()=>{if(!dead&&running){running=null;onEnter(i)}};
     return;
   }
   running=flight(900,t=>{
     const now=performance.now();
     if(quality==='auto'&&previous&&now-previous>54)fast=true;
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
 on(document,'keydown',e=>{if(e.key==='Escape'&&running)cancel()});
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
 start();
 return {destroy(){dead=true;stop();observer.disconnect();abort.abort();dispose?.()},refresh(time){Object.assign(light,time);draw()},adjust,enter};
}
