// Coordinates in metres relative to the plaza. Local +Z points towards the facade.
export function workshop(){
 let data=new Float32Array(400000),offset=0,ox=0,oz=0,cs=1,sn=0;
 const inks=new Map();
 function place(x,z,a=0){ox=x;oz=z;cs=Math.cos(a);sn=Math.sin(a)}
 function tri(a,b,c,ink,m=0){
   const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],i=c[0]-a[0],j=c[1]-a[1],k=c[2]-a[2];
   let x=v*k-w*j,y=w*i-u*k,z=u*j-v*i;
   const len=Math.hypot(x,y,z);
   if(!len)return;
   x/=len;y/=len;z/=len;
   if(!inks.has(ink))inks.set(ink,[ink>>16,(ink>>8)&255,ink&255].map(t=>t/255));
   const col=inks.get(ink);
   if(offset+30>data.length){const next=new Float32Array(data.length*2);next.set(data);data=next}
   for(const p of [a,b,c]){
     data[offset++]=p[0]*cs+p[2]*sn+ox;data[offset++]=p[1];data[offset++]=p[2]*cs-p[0]*sn+oz;
     data[offset++]=x*cs+z*sn;data[offset++]=y;data[offset++]=z*cs-x*sn;
     data[offset++]=col[0];data[offset++]=col[1];data[offset++]=col[2];data[offset++]=m;
   }
 }
 function quad(a,b,c,d,ink,m){tri(a,b,c,ink,m);tri(a,c,d,ink,m)}
 function block(x,y,z,width,height,depth,ink,m=0,cap=width,ridge=depth){
   const ring=(y,w,d)=>[[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2]];
   const a=ring(y,width,depth),b=ring(y+height,cap,ridge);
   for(let i=0;i<4;i++){const j=(i+1)%4;quad(a[i],a[j],b[j],b[i],ink,m)}
   quad(...b,ink,m);
 }
 function lathe(x,y,z,levels,ink,n=12,m=0){
   let prev;
   for(const [h,r,color] of levels){
     const rows=Array.from({length:n},(_,i)=>[x+r*Math.sin(2*Math.PI*i/n),y+h,z+r*Math.cos(2*Math.PI*i/n)]);
     if(prev)for(let i=0;i<n;i++){const j=(i+1)%n;quad(prev[i],prev[j],rows[j],rows[i],color??ink,m)}
     prev=rows;
   }
 }
 function disc(x,y,z,r,h,ink,n=16,m=0){lathe(x,y,z,[[0,r],[h,r],[h,0]],ink,n,m)}
 function arch(x,y,z,w,h,ink,m=0){
   const r=w/2,base=y+h-r;
   quad([x-r,y,z],[x+r,y,z],[x+r,base,z],[x-r,base,z],ink,m);
   for(let i=0;i<10;i++){
     const arc=t=>[x+r*Math.cos(Math.PI*t/10),base+r*Math.sin(Math.PI*t/10),z];
     tri([x,base,z],arc(i),arc(i+1),ink,m);
   }
 }
 return {place,block,lathe,disc,arch,quad,tri,result:()=>data.subarray(0,offset)};
}
export const ivory=0xffefcf,ash=0xb6a082,stone=0xe6d2a9,shade=0x695446,glass=0x24414a,
 copper=0x437975,brass=0xc8954d,slate=0x384756,brick=0xb35e48;
export function halls(g,states){
 const {block:B,lathe:L,disc:D,arch:A,tri:T}=g;
 let index=0,lit=0;
 function start(i,site){index=i;lit=0;g.place(...site)}
 function stairs(width,z){
   for(let i=0;i<6;i++)B(0,.01+i*.116,z+.86-i*.16,width+.6-i*.1,.118,1.9-i*.29,i%2?stone:ivory);
 }
 function column(x,z,h,y=.7,r=.26){
   L(x,y,z,[[0,r*1.52],[.26,r*1.52],[.32,r*1.19],[.42,r],[h-.53,r*.85],
     [h-.42,r*1.17],[h-.25,r*1.28],[h-.18,r*1.61],[h,r*1.61],[h,0]],ivory,10);
 }
 function pediment(w,h,z,y,roof=brick){
   B(0,y,z,w,.24,1,ivory);
   for(const [dx,dz,dy,k] of [[0,.51,0,roof],[.28,.53,.04,ivory],[1.35,.55,.18,ash]]){
     T([-(w-dx)/2,y+.2+dy,z+dz],[(w-dx)/2,y+.2+dy,z+dz],[0,y+h-dy,z+dz],k);
   }
   B(0,y+h*.42,z+.58,.42,.42,.08,brass,5);
 }
 function windowAt(x,y,z,w,h){
   const on=(lit++*7%19)<(states[index]?.amount||0)*19;
   A(x,y,z,w+.19,h+.14,ivory);A(x,y+.035,z+.035,w,h,glass,on?4:0);
   B(x,y,z+.065,.065,h,.075,ash);
   B(x,y+h*.59,z+.07,w,.06,.085,ash);
   B(x,y-.07,z+.07,w+.32,.105,.2,ivory);
 }
 function facade(x,z,w,d,h,wall,roof,count=5,floors=2,y=0){
   B(x,y,z,w+.46,.43,d+.46,ash);
   B(x,y+.42,z,w+.3,.31,d+.3,stone);
   B(x,y+.72,z,w,h-.72,d,wall,2);
   for(let j=0;j<floors;j++){
     const level=(h-.72)/floors;
     if(j)B(x,y+.68+level*j,z,w+.16,.135,d+.16,ivory);
     for(let i=0;i<count;i++)windowAt(x+(i-(count-1)/2)*(w-.25)/count,y+1.05+j*level,z+d/2+.03,
       Math.min(1.15,w/count*.56),level-.7);
   }
   for(const sign of [-1,1]){
     for(const side of [-1,1])B(x+sign*(w/2-.17),y+.65,z+side*(d/2-.08),.43,h-.65,.32,stone);
     for(let j=0;j<3;j++){
       const sx=x+sign*(w/2+.04),sz=z+(j-1)*d/3.5;
       B(sx,y+1.23,sz,.115,h-1.96,.89,glass);
       B(sx+sign*.055,y+1.22,sz,.06,h-1.95,.065,ash);
     }
   }
   B(x,y+h-.29,z,w+.3,.21,d+.3,ash);B(x,y+h-.08,z,w+.68,.26,d+.68,ivory);
   B(x,y+h+.18,z,w+.55,1.68,d+.55,roof,3,Math.max(w-d*.52,.24),.32);
   B(x,y+h+1.84,z,Math.max(w-d*.52,.24)+.16,.11,.36,roof);
 }
 function dome(x,y,z,r,roof=copper){
   D(x,y,z,r,.34,ivory,24);
   D(x,y+.34,z,r*.9,.78,glass,24);
   for(let i=0;i<16;i++){
     const t=i*Math.PI/8;
     B(x+r*.9*Math.cos(t),y+.34,z+r*.9*Math.sin(t),.19,.84,.19,ivory);
   }
   L(x,y,z,[[1.11,r*.99],[1.3,r*.99,brass],[1.35+r*.27,r*.94],[1.35+r*.57,r*.79],
     [1.35+r*.78,r*.58],[1.35+r*.91,r*.29],[1.35+r,.12],[1.5+r,.23,brass],[2.46+r,0,brass]],roof,24,3);
 }
 function academy(){
   facade(0,0,16,6.6,5.9,stone,slate,11);
   for(const s of [-1,1])facade(s*6.92,.1,3.55,7.6,6.34,0xd7b483,copper,2);
   dome(0,6.58,-.59,2.95);
   B(0,0,4.17,8.52,.7,2.42,stone);
   stairs(8.7,5.09);
   A(0,.69,3.55,2.2,4.3,shade);
   for(let i=-3;i<=3;i++)if(i)column(Math.sign(i)*(.84+(Math.abs(i)-1)*1.48),4.97,4.94);
   B(0,5.64,4.29,8.84,.64,2.45,stone);
   B(0,6.26,4.29,9.12,1.75,2.58,slate,3,0,2.58);
   pediment(9.17,1.87,5.11,6.16,slate);
 }
 function library(){
   facade(0,0,13,6.9,6.35,0xc58b62,0x405463,7,1);
   for(const sign of [-1,1]){
     facade(5.41*sign,.28,2.42,7.12,7.3,0xe7d2ab,slate,1,2);
     B(4.4*sign,6.49,-1.62,.65,2.5,.65,brick);
   }
   for(let i=-3;i<=3;i++)if(i)column(i*1.6,4.09,2.43,.68,.16);
   B(0,3.06,3.89,10,.23,1.38,stone);
   B(0,3.29,3.88,10.4,.51,1.57,copper,3,10.2,.37);
   for(let i=-2;i<=2;i++)B(i*1.5,7.35,.1,.81,.62,1.19,0x91bcba);
   stairs(8.96,4.14);
 }
 return {start,academy,library,facade,stairs,dome,pediment,column,windowAt};
}
