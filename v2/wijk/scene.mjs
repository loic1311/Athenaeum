import {workshop,halls,ash,ivory,stone,slate,glass,brick,brass,copper,shade} from './stone.mjs';
export {renderer} from './render.mjs';

export function geometry(sites,states,palette,lite){
 const g=workshop(),kit=halls(g,states);
 const {place,block:B,disc:D,lathe:L,quad:Q}=g;
 const {start,facade:F,stairs,dome,column,pediment,windowAt}=kit;
 let seed=365;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const leaves=palette?.leaf||[0x536e3d,0x6c8349,0x48664c,0x365844,0x99894a];
 const dark=0x203d38,hedge=0x406549,pave=0xb69e80,tile=0xceba99,grass=palette?.snow?0x87938b:0x788249;
 const circle=(n,fn,offset=0)=>{for(let k=0;k<n;k++){const a=(k+.5)*Math.PI*2/n+offset;fn(Math.sin(a),Math.cos(a),a,k)}};
 const narrow=sites[0][1]<-20;
 function tree(x,z,h,slim=false,far=false){
   const y=0,ink=slim?dark:leaves[Math.floor(rand()*leaves.length)],r=h*(slim?.14:.336);
   const detail=far||lite?5:7;
   if(!far)L(x,y,z,[[0,h*.046],[h*.62,h*.026]],shade,5);
   L(x,y,z,[[far?0:h*.23,.17],[h*.37,r],[h*.69,r*.84],[h*.88,r*.55],[h,0,palette?.snow&&!slim?0xd4d8c8:ink]],ink,detail);
   if(!slim&&!far&&!lite)circle(4,(u,v)=>{
     const q=h*(.26+rand()*.21);
     L(x+u*r*.72,q,z+v*r*.72,[[0,r*.26],[r*.52,r*.62],[r,r*.48],[r*1.3,0]],ink,5);
   });
 }
 function lamp(x,z){
   D(x,0,z,.3,.2,ash,8);
   L(x,.17,z,[[0,.16],[.58,.11],[2.12,.06],[2.22,.22],[2.6,.19,0xffcb71],[2.62,.28],[2.85,0]],dark,6);
   D(x,2.4,z,.213,.355,0xffda99,6,5);
   if(!lite)D(x,.047,z,1.14,.005,0xb7a182,12,6);
 }
 // Formal garden and central compass rose
 B(0,-1.05,0,500,1,500,grass);
 for(let i=0;i<(lite?240:530);i++){
   const a=rand()*6.283,r=32+rand()*39;
   const x=r*Math.cos(a),z=r*Math.sin(a);
   if(narrow&&Math.abs(x)<13&&z<0&&(z>-34||Math.abs(x)<3.6))continue;
   tree(x,z,2+rand()*6.4,false,true);
 }
 for(const s of [-1,1]){
   B(s*35,-.04,0,4,.055,110,0x3d7478,7);
   for(const t of [-1,1])B(s*35+2.06*t,0,0,.25,.19,110,ash);
   for(let j=0;j<20;j++){
     tree(s*(37.8+rand()*3),-32+j*3,4+rand()*2.2);
     if(j%2===0)tree(s*32.1,-28+j*2.7,4.2,true);
   }
 }
 B(0,-.045,0,5,.075,180,pave,1);
 for(const sign of [-1,1])B(sign*2.51,.012,0,.2,.043,180,stone);
 B(0,-.04,0,70,.064,3.8,pave,1);
 for(const [x,z,r] of sites){
   const cx=x+Math.sin(r)*3,cz=z+Math.cos(r)*3;
   const angle=Math.atan2(cx,cz),len=Math.hypot(cx,cz);
   place(cx/2,cz/2,angle);
   B(0,-.016,0,3.5,.053,len+4,pave,1);
   for(const s of [-1,1])B(s*1.91,.013,0,.24,.055,len+4,stone);
   place(x,z,r);
   B(0,-.02,0,Math.abs(x)<2?20:15,.047,12,tile,1);
   B(0,.026,5.75,Math.abs(x)<2?20:15,.038,.18,ivory);
   for(const sign of [-1,1]){
     const side=(Math.abs(x)<2?8.27:5.21)*sign;
     B(side,0,4.92,1.82,.52,1.49,ash);
     B(side,.52,4.92,1.71,.56,1.36,hedge);
     tree(side,4.96,3.3,true);
     lamp(sign*3.93,5.73);
   }
 }
 place(0,0);
 const radius=narrow?5.85:9.55;
 D(0,.069,0,radius,.06,stone,56);
 D(0,.13,0,radius-.27,.015,ash,56);
 D(0,.147,0,radius-.61,.014,tile,56,1);
 D(0,.17,0,radius*.68,.03,pave,56);
 circle(24,(u,v,a,k)=>{
   const p=(angle,length)=>[Math.sin(angle)*length,.21,Math.cos(angle)*length];
   g.tri(p(a-.13,radius*.32),p(a+.13,radius*.32),p(a,radius*(k%3?.62:.87)),k%3?stone:ivory);
 });
 if(!narrow)circle(12,(u,v,a,i)=>{
   const x=u*11.54,z=v*11.54;
   if(Math.abs(x)<4.2||Math.abs(z)<3.2)return;
   place(x,z,a);
   B(0,0,0,3.6,.35,1.62,stone);B(0,.35,0,3.32,.56,1.49,hedge);
   if(!lite)for(let k=-3;k<=3;k++)D(k*.44,.87,0,.18,.11,palette?.trim||0x92ac5d,5);
 });
 place(0,0);
 circle(8,(u,v)=>lamp(u*(radius-.93),v*(radius-.93)));
 for(const sign of [-1,1]){
   for(let i=0;i<11;i++){
     const x=sign*(narrow?17.9:30.3);
     tree(x,-22+i*4.23,3+rand()*2.4,i%2===0);
     if(i<10)tree(sign*(narrow?18:26.8+rand()*4),-25+i*1.46,3+rand()*3);
   }
   for(let i=0;i<7;i++){
     tree(sign*4.21,12+i*3.9,3.32+i*.22,true);
     if(!narrow)tree(sign*(6.55+i*3.24),-22-rand()*3,3.6+rand()*4);
     tree(sign*(7.2+i*3.54),26+rand()*2,2.7+rand()*2.9);
   }
   for(let i=0;i<5;i++){
     const x=sign*(narrow?16.8:25.7+rand()*4.43),z=11+i*2.8;
     tree(x,z,4.28+rand()*2);
     if(!narrow){
       // The portico sightline crosses this row at x ≈ ±16.
       const offset=[11.6,12.9,19.5,20.8,22.1][i];
       tree(sign*offset,-3.63+rand()*.5,3.1+rand()*1.41,true);
     }
   }
   if(!narrow){
     for(const z of [-3.6,3.6]){
       const x=z<0?12.23:14.86, width=z<0?3.48:5.48;
       B(x*sign,0,z,width,.21,1.66,ash);
       B(x*sign,.2,z,width-.24,.66,1.43,hedge);
       tree((z<0?10.95:16.79)*sign,z,4.15);
     }
     for(const z of [-5.7,9.52,13.21,17.13])tree(sign*(z<0?6.7:6.4),z,4.25,true);
   }
 }
 // Travertine fountain and twin brass armillary rings
 const r=narrow?1.86:2.86;
 D(0,.2,0,r+.52,.16,ash,32);
 D(0,.36,0,r+.23,.21,ivory,32);
 D(0,.57,0,r,.12,0x45949a,32,7);
 L(0,.65,0,[[0,.87],[.37,.68],[.47,.76],[.55,.37],[1.16,.33],[1.49,1.48],[1.67,1.48],[1.68,0]],ivory,20);
 D(0,2.33,0,1.36,.055,0x427575,24,7);
 D(0,2.36,0,.19,.33,brass);
 for(const a of [-.4,.8]){
   place(0,0,a);
   for(let j=0;j<32;j++){
     const p=(t,l)=>[l*Math.cos(t*Math.PI/16),3.46+l*Math.sin(t*Math.PI/16),0];
     Q(p(j,.89),p(j+1,.89),p(j+1,.79),p(j,.79),0xd99f4b,5);
   }
 }
 D(0,3.31,0,.25,.38,brass,12,5);
 start(0,sites[0]);kit.academy();
 start(2,sites[2]);kit.library();
 start(1,sites[1]);
 F(0,0,11.3,6,5.51,0xf1d3a4,brick,6);
 F(-3.62,-.51,3.12,3,7.77,0xe4b884,brick,2);
 for(let i=-3;i<=3;i++)if(i)column(i*1.56,3.92,2.28,.68,.155);
 B(0,3,3.81,10.72,.24,1.56,ivory);
 for(let i=-12;i<=12;i++)B(i*.413,3.22,4.49,.1,.51,.1,ivory);
 B(0,3.75,4.5,10.4,.11,.14,ivory);stairs(7.7,4.13);
 start(3,sites[3]);
 F(0,0,12.7,6,4.78,0xcab597,slate,7);
 D(0,0,.32,3.69,5.26,stone,24);
 dome(0,5.09,.32,3.57,0x396679);
 circle(14,(u,v)=>column(u*3.68,v*3.68+.32,4.61,.64,.19));
 B(0,4.28,3.9,3.84,.45,.6,ivory);stairs(5.15,4.25);
 start(4,sites[4]);
 F(0,0,10.6,6.51,4.33,0xaa6641,0x7d3529,5,1);
 B(0,5.63,0,6.93,1.12,3.7,0xd2975c);
 B(0,6.74,0,8.48,1.58,5.24,0x793f2c,3,3.89,.34);
 B(0,8.33,0,4.3,.14,.35,brass);
 for(let i=-2;i<=2;i++)if(i)column(i*2.18,4,3.66,.68,.22);
 B(0,4.33,3.99,10.65,.21,1.56,brass);
 B(0,4.52,3.86,10.91,1.18,1.98,0x7b3824,3,8.82,.24);stairs(6.26,4.28);
 start(5,sites[5]);
 F(0,0,12,6.2,4.31,0xdcc49d,slate,7,1);
 for(let i=-3;i<=3;i++)if(i)column(i*1.63,3.88,3.69,.67,.193);
 B(0,4.36,3.63,11.5,.41,1.68,stone);
 B(0,4.74,3.39,11.52,1.45,2.14,slate,3,0,2.14);
 pediment(11.57,1.66,4.02,4.55,slate);stairs(9.73,4.44);
 start(6,sites[6]);
 F(0,0,11.73,6.38,4.94,0xaf7251,0x974837,6);
 F(3.55,.32,3.03,7,6.4,stone,copper,2);
 for(let i=-1;i<=1;i++){
   B(-1.18+i*2.02,5.77,1.48,1.28,.84,1.23,0xe3c199);
   B(-1.18+i*2.02,6.56,1.48,1.48,.52,1.56,slate,3,0,1.56);
   windowAt(-1.18+i*2.02,5.91,2.12,.58,.69);
 }
 B(-3.74,5.18,-.97,.83,2.61,.89,brick);B(-3.74,7.68,-.97,1.1,.29,1.12,ash);
 stairs(4,3.45);
 // Brass fanlights, recessed paired doors and enamelled pilasters.
 sites.forEach((site,i)=>{
   place(...site);
   const z=[3.6,3.26,3.74,4.08,3.55,3.42,3.46][i];
   const h=[4,2.2,2.25,3.4,3.3,3.4,2.42][i];
   const ink=[copper,0x296979,0x723422,0x254371,0x842f28,slate,0x24574a][i];
   g.arch(0,.68,z,1.94,h,brass);
   g.arch(0,.68,z+.03,1.79,h-.09,glass);
   for(const s of [-1,1]){
     B(s*.44,.69,z+.08,.85,h-.83,.08,ink);
     B(s*.087,1.4,z+.14,.042,.38,.07,brass,5);
     if(lite)continue;
     B(s*1.08,.7,z,.14,h-.5,.24,ivory);
     for(const y of [.81,h-.34])B(s*.44,y,z+.13,.64,.04,.04,brass);
     for(const x of [.13,.75])B(s*x,.81,z+.13,.032,h-1.11,.04,brass);
   }
   B(0,h-.12,z+.14,1.95,.09,.07,brass,5);
   if(!lite)for(let k=0;k<7;k++){
     const a=(k+.5)*Math.PI/7;
     g.tri([0,h-.12,z+.11],[.78*Math.cos(a-.045),h-.12+.78*Math.sin(a-.045),z+.11],
       [.78*Math.cos(a+.045),h-.12+.78*Math.sin(a+.045),z+.11],brass,5);
   }
 });
 if(!lite){
   // Paired benches face the water. Keep the radial paths open.
   circle(8,(u,v,a)=>{
     place(u*(radius-.8),v*(radius-.8),a);
     for(const j of [-1,1])B(j*.68,.21,0,.17,.39,.45,ash);
     for(let j=-1;j<2;j++)B(0,.6,j*.18,1.97,.1,.152,shade);
     B(0,.7,.25,1.98,.31,.095,shade);
   });
 }
 return g.result();
}
