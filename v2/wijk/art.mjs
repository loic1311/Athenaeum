export function emblem(i){
 const orbit=times(12,k=>`<ellipse rx="110" ry="43" transform="rotate(${15*k})"/>`);
 const branches=times(5,k=>`<g transform="rotate(${k*72})"><path d="M0 0V-97L-32 -128M0 -77L36 -110"/><circle cy="-97" r="13"/><circle cx="-32" cy="-128" r="5"/><circle cx="36" cy="-110" r="8"/></g>`);
 const shelves=times(5,k=>`<g transform="translate(-116 ${k*44-88})"><path d="M-5 36H237" stroke-width="4"/>${times(23,j=>`<rect x="${j*10}" y="${(j*31+k*7)%14}" width="7" height="${35-(j*31+k*7)%14}" opacity="${.45+(j%4)/6}" fill="${(k+j)%5===0?'#b77447':'none'}"/>`)}</g>`);
 const lines=times(6,k=>`<path d="M-61 ${k*21-46}h${124-k%3*13}"/>`);
 const writing=`<rect x="-84" y="-105" width="168" height="212" rx="4"/><path d="M-43 -72H43M-63 87H-26"/>${lines}<path d="M-4 94L105 -64L140 -84L131 -35L106 -14L101 -5L96 16L42 48L19 63Z" fill="#604531"/><path d="M-9 101L123 -55" stroke-width="3"/>`;
 const seal=`<rect x="-88" y="-95" width="172" height="191"/><path d="M-49 -66H49"/>${lines}<circle cx="58" cy="69" r="38" fill="#482c34"/><path d="M38 68L51 82L78 54" stroke-width="5"/>`;
 return `<svg class="etch" viewBox="-210 -210 420 420" fill="none" stroke="currentColor" stroke-width="1.45" aria-hidden="true">
 <circle r="179"/><circle r="172"/>${times(96,k=>`<path transform="rotate(${k*3.75})" d="M0 -172v${k%4?5:12}"/>`)}
 ${[orbit,`<g font-family="Georgia,serif" font-size="105" fill="currentColor" stroke="none"><text x="-91" y="-5">Α</text><text x="0" y="83">Ǣ</text></g><path d="M-115 64L85 -95"/>`,shelves,orbit,branches,seal,writing][i]}</svg>`;
}
const times=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const lines={
 temple:'M1 8L12 2L23 8ZM3 10H21M5 11V18M10 11V18M14 11V18M19 11V18M3 19H21M1 22H23',
 search:'M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0M16 16l6 6',
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 bars:'M4 20V14M10 20V8M16 20V12M22 20V3',
 bell:'M10 21Q12 23 14 21M12 2V4M3 18H21C16 14 22 4 12 4S8 14 3 18Z',
 settings:'M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0M12 1V3M12 21V23M1 12H3M21 12H23M4 4L6 6M18 18L20 20M18 6L20 4M4 20L6 18',
 user:'M16 7a4 4 0 1 1-8 0a4 4 0 1 1 8 0M3 21C3 11 21 11 21 21',
 back:'M21 12H3L10 5M3 12L10 19',right:'M4 12H20L13 5M20 12L13 19',
 in:'M4 12H20M12 4V20',out:'M4 12H20',home:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15M11 12H13',
 close:'M5 5L19 19M19 5L5 19',left:'M3 4V10H9M3 10A9 9 0 1 1 6 19',rotate:'M21 4V10H15M21 10A9 9 0 1 0 18 19',
 sun:'M17 12a5 5 0 1 1-10 0a5 5 0 1 1 10 0M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M18 6L20 4M4 20L6 18',
 moon:'M10 2A10 10 0 1 0 22 14A10 10 0 0 1 10 2Z'
};
export const icon=k=>`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${lines[k]}"/></svg>`;
export const compass=w=>`<svg class="rose" width="${w}" viewBox="-110 -110 220 220" fill="none" stroke="currentColor" aria-hidden="true"><circle r="84"/><circle r="74"/><circle r="47"/>${times(72,i=>`<path d="M0 -84v${i%3?5:10}" transform="rotate(${5*i})"/>`)}${times(8,i=>`<g transform="rotate(${45*i}) scale(${i%2?.62:1})"><path d="M-14 0L0 -107L14 0"/><path fill="currentColor" d="M0 0V-107L14 0Z"/></g>`)}<circle r="12" fill="#163530"/></svg>`;
function facade(i,state){
 const cap=['M15 56L100 13L185 56Z M41 50L100 22L159 50Z','M22 56V23L42 9L62 23V56M138 56V23L158 9L178 23V56M62 45H138V56','M14 56L30 28H170L186 56Z M80 56V20H120V56M75 20L100 4L125 20Z','M22 56V45H178V56M52 45A48 38 0 0 1 148 45M87 45Q100 -25 113 45M100 8V0','M14 56L56 31H144L186 56Z M59 56L100 5L141 56Z','M14 56L36 24H164L186 56Z M80 56V10H120V56 M76 10H124','M13 56L44 14L75 56L106 14L137 56L168 14L192 56Z'][i];
 return `<svg class="villa" viewBox="0 0 200 130" stroke="currentColor" stroke-width="1.7" fill="#143636" aria-hidden="true"><path d="${cap}"/><path d="M20 56H180V119H20ZM16 64H184M10 119H190V125H10Z"/><path d="M86 118V90A14 14 0 0 1 114 90V118Z"/>${times(6,j=>`<path transform="translate(${28+j*18+(j>2?44:0)} 0)" d="M0 111V79a5 5 0 0 1 10 0v32Z" fill="${j<state.amount*6?'#f5c677':'#0a2223'}"/>`)}${i===5?'<circle cx="100" cy="31" r="13"/><path d="M100 22V31H109"/>':''}</svg>`
}
export const planArt=states=>`<div class="plan" aria-hidden="true"><div class="garden">${compass('min(21vw,26vh)')}${states.map((s,i)=>facade(i,s)).join('')}</div></div>`;
// Silhouettes are section dividers, not reconstructions of individual sites.
export function mural(i){
 const [sky,haze,ink]=[
   ['#ca825a','#8e563d','#402c29'],['#ebb960','#b98543','#493126'],
   ['#6babb7','#457580','#193c48'],['#c99361','#985537','#472b25'],
   ['#839d80','#586c5a','#223631'],['#cd8554','#a9573e','#40232a'],
   ['#927e9b','#67516d','#2b2538'],['#729690','#45625b','#1d3030']
 ][i];
 const repeat=(n,x,y,dx,d)=>times(n,k=>`<path transform="translate(${x+k*dx} ${y})" d="${d}"/>`);
 const column="M0 0h32v6h-4v4h-3l3 94h4v6H0v-6h4l3-94H4V6H0Z";
 const arch="M0 0h60v138h-6V47a24 24 0 0 0-48 0v91H0Z";
 let subject;
 switch(i){
 case 0:
   subject='<path d="M624 229l15-58h68l11-49h54l9-38h46V49h96v35h44l12 38h56l11 49h71l16 58Z"/><path d="M746 223l100-139h46l-33 139" fill="'+haze+'"/>'+times(10,k=>`<path d="M${755+k*7} ${212-k*11}h${96-k*5}v-4h-${96-k*5}Z"/>`);
   break;
 case 1:
   subject='<path d="M560 225L755 79l167 146Zm190 0L985 32l222 193Z"/><path opacity=".6" fill="'+haze+'" d="M985 32l-47 192h-190ZM755 79l-31 147H560Z"/>';
   break;
 case 2:
   subject='<path d="M687 87L879 30l190 57Zm11 3h362v13H698ZM688 212h384v8H688Zm-12 10h408v9H676Z"/>'+repeat(8,709,103,44,column);
   break;
 case 3:
   subject=repeat(12,511,78,60,arch)+repeat(18,511,41,40,'M0 0h40v36h-5V23a15 15 0 0 0-30 0v13H0Z')+'<path d="M510 35h700v6H510ZM510 76h700v6H510Z"/>';
   break;
 case 4:
   subject=repeat(3,645,145,170,'M0 82V-37H-9L34-102l43 65h-9V82Z')+repeat(20,551,154,32,'M0 0v-10h17V0h15v73H0Z')+repeat(3,673,93,170,'M0 0h4v-77l31 12-27 9V0Z');
   break;
 case 5:
   subject='<path d="M688 186q180 20 357-7l-61 36H739ZM866 27h6v164h-6ZM720 93h135l-2 82q-77-17-151 0Zm166-29 117 94-117 4ZM879 32l57 11-57 9ZM562 219h670v5H562Z"/>';
   break;
 case 6:
   subject=repeat(6,527,169,102,'M0 0l100-51v103H0Z')+repeat(3,813,43,86,'M0 0h24v7h-3l6 144H-3L3 7H0Z')+repeat(9,638,173,54,'M0 0h36v12H0Z').replaceAll('<path ','<path fill="'+haze+'" ');
   break;
 default:
   subject=repeat(4,641,133,66,column)+repeat(2,1040,97,70,column)+'<path d="M628 113h249v19H628Zm401-34h136v17h-136ZM883 204h120v30H883Z"/>';
 }
 return `<svg class="mural" viewBox="0 0 1200 240" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
 <rect width="1200" height="240" fill="${sky}"/><circle cx="957" cy="132" r="112" fill="#ffe0a2"/>
 <g stroke="#fff4d3" opacity=".27">${times(14,k=>`<path d="M480 ${26+k*13}h718"/>`)}</g>
 <path d="M0 76Q430 15 750 138T1200 43V240H0" fill="${haze}" opacity=".79"/>
 <g fill="${ink}">${subject}<path d="M0 205Q540 154 900 222L1200 178V240H0Z"/></g></svg>`;
}

// The endpapers use the proportions of the buildings. Only draw the open room.
export function endpaper(i){
 const bays=i===2?5:i===4?3:7, step=600/bays;
 const arches=times(bays,n=>`<g transform="translate(${n*step} 0)">
 <path d="M4 168V87a${step/2-4} 53 0 0 1 ${step-8} 0V168M0 94h10m${step-20} 0h10M0 160h${step}"/>
 ${i===2?times(4,k=>`<path d="M12 ${94+17*k}h96" stroke-width="2"/>${times(12,j=>`<path d="M${15+j*8} ${93+17*k}v-${9+(j+k*3)%6}" stroke-width="5"/>`)}`):''}</g>`);
 const vault=times(11,k=>`<path d="M300 -115L${k*100-200} 335"/>`);
 const rings=times(6,k=>`<ellipse cx="300" cy="-105" rx="${140+55*k}" ry="${150+27*k}"/>`);
 const stars=times(86,k=>`<circle cx="${(k*133)%594}" cy="${30+k*197%844}" r="${k%4===0?2:1}" fill="currentColor"/>`);
 return `<svg class="leaf" viewBox="0 0 600 900" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true">
 <g opacity=".63">${i===3?stars:vault}${rings}</g>
 <g transform="translate(0 715)">${arches}<path d="M0 168h600M0 172h600M0 177h600"/></g></svg>`;
}
