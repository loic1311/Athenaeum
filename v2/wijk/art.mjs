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

// A single, unlabelled stage behind the live controls. Local references only.
// The same perspective is used inside the doorway and at the destination.
export function gallery(index){
 const [shade,stone,light]=[
   [],['#12343f','#518886','#ffe4ae'],['#281518','#995932','#ffbf62'],
   ['#091e38','#345c87','#94e8ff'],['#30162b','#944337','#ffad61'],
   ['#151f31','#515d71','#e8d8ae'],['#152625','#756043','#ffcf80']
 ][index];
 const library=index===2,studio=index===6,night=index===3,story=index===4;
 const lights=times(90,j=>`<circle cx="${j*193%1440}" cy="${(j*337)%675}" r="${1+(j%3)*.5}" opacity=".${2+j%7}"/>`);
 const bookcase=`<pattern id="stack" width="154" height="58" patternUnits="userSpaceOnUse">
 <rect width="154" height="58" fill="#24191b"/>
 ${times(14,j=>`<g transform="translate(${j*11} 50)"><rect y="-${34+j*7%14+j%6}" width="10" height="${34+j*7%14+j%6}" rx="2" fill="${['#8f422e','#986839','#2c5050','#714138','#4e3541'][j%5]}"/><path d="M1 -28h8m-8 3h8M1 -6h8" stroke="#f8c779" opacity=".65"/></g>`)}
 <path d="M0 52h154" stroke="#b57f49" stroke-width="4"/></pattern>`;
 const arch=`<path id="opening" d="M-89 660V294a89 89 0 0 1 178 0V660Z"/>`;
 const bays=times(7,j=>`<g transform="translate(${60+j*220})">
 <use href="#opening" fill="url(#daybreak)" stroke="${shade}" stroke-width="20"/>
 <use href="#opening" fill="none" stroke="${light}" opacity=".68" stroke-width="2"/>
 ${library||studio&&j%2?`<rect x="-89" y="306" width="178" height="348" fill="url(#stack)"/>`:
 `<path d="M0 202V660M-88 302H88M-88 495H88M-46 221V660M46 221V660" fill="none" stroke="${shade}" stroke-width="6"/>`}
 <rect x="92" y="278" width="36" height="390" fill="url(#flute)"/>
 <path d="M85 274h50M85 657h50" stroke="${stone}" stroke-width="19"/>
 </g>`);
 const lamps=times(6,j=>`<g transform="translate(${170+220*j} ${j%2?70:0})">
 <path d="M0 0v266" stroke="#c08f54" stroke-width="2"/>
 <circle cy="268" r="95" fill="url(#aura)"/>
 <path d="M0 236l13 22-4 28-9 12-9-12-4-28Z" stroke="#f8ca87" stroke-width="3" fill="#fff3cd"/>
 </g>`);
 const object=[
   '',`<path d="M-117 0Q-48 -24 0 1Q50 -24 117 0L92 -63Q49 -75 0 -45Q-50 -75 -92 -63Z" fill="#ead1a0"/><path d="M0 -44V0" stroke="#735236" stroke-width="3"/>`,
   `<path d="M-99 -6h198m-188 -16H79m-171 -16H92m-159 -16H56" stroke="#d4ab72" stroke-width="14"/>`,
   `<g transform="translate(0 -110) rotate(-23)" stroke="${light}" stroke-width="4" fill="none"><circle r="109"/><ellipse rx="43" ry="109"/><ellipse rx="130" ry="34"/><circle r="32" fill="url(#sun)" stroke="none"/></g>`,
   `<path d="M-38 0q25 -27 6 -50Q-88 -99 -38 -132L-58 -155H58L38 -132Q88 -99 32 -50Q13 -27 38 0Z" fill="#361823" stroke="#e49c5b" stroke-width="4"/><path d="M-55 -106H55M-54 -77H54" stroke="#cb7442" stroke-width="11"/>`,
   `<path d="M-86 -4h166L65 -25h-130Z" fill="#dfcead"/>`,
   `<path d="M-105 -4h186L67 -34h-132Z" fill="#cfb580"/><path d="M-60 -20L76 -162Q80 -86 9 -67Z" fill="#eedbbc"/><path d="M-80 -4l150 -144" stroke="#bf955f" stroke-width="4"/>`
 ][index];
 // Keep the doorway and the live room on exactly the same projection.
 const windows=index===1?bays+times(7,j=>`<g transform="translate(${60+j*220} 235)">
   <path d="M-58 0V212L0 169L58 212V0Z" fill="${j%2?'#196468':'#8c3935'}" stroke="#f1ca82" stroke-width="3"/>
   <path d="M-71 0H71M-50 7V195L0 156L50 195V7" fill="none" stroke="#efce8c" stroke-width="3"/>
   <text y="110" text-anchor="middle" fill="#ffebba" font-family="Georgia,serif" font-size="66">${['Ω','文','Æ','Σ','字','A','Ψ'][j]}</text></g>`):
 night?`<rect width="1440" height="670" fill="#081932"/>
   <circle cx="595" cy="320" r="443" fill="url(#aura)" opacity=".32"/>
   <g transform="translate(405 375) rotate(-17)" stroke="#97d6e5" fill="none">
   ${times(6,j=>`<ellipse rx="${206+j*70}" ry="${139+j*44}" stroke-width="${j===4?4:1.5}" opacity=".54"/>`)}
   ${times(44,j=>`<path d="M0 -383v${j%4?8:22}" stroke-width="3" transform="rotate(${j*360/44})"/>`)}
   <path d="M-510 0H669M0 -430V446" stroke-dasharray="3 9"/>
   <circle cx="-302" cy="-87" r="46" fill="url(#sun)"/><circle cx="252" cy="-211" r="24" fill="#d08d62"/>
   <circle cx="207" cy="198" r="18" fill="#9ad0e4"/></g>
   <path d="M0 645Q400 603 850 645T1440 620V669H0Z" fill="#04111e" stroke="#65a8bb" stroke-width="3"/>`:
 story?`<rect width="1440" height="665" fill="url(#daybreak)"/>
   <circle cx="587" cy="361" r="250" fill="url(#aura)"/><circle cx="587" cy="361" r="73" fill="#ffdf97"/>
   <path d="M0 569L194 326L450 522L745 431L988 560L1440 346V667H0Z" fill="#9f5044"/>
   <path d="M0 488L246 400L540 579L740 503L1140 599L1440 488V670H0Z" fill="#472134"/>
   ${times(4,j=>`<g transform="translate(${j*715})"><path d="M0 0H320Q210 432 35 503L99 674H0Z" fill="#51152a"/>
   ${times(7,k=>`<path d="M${k*42} 0Q${k*25} 331 27 485L${k*14} 669" stroke="${k%2?'#a4393b':'#742237'}" stroke-width="14" fill="none"/>`)}
   <path d="M0 464L54 495" stroke="#dda467" stroke-width="10"/></g>`)}`:
 index===5?`<rect width="1440" height="670" fill="url(#daybreak)"/>
    ${times(10,j=>`<path d="M${j*156} 120v559" stroke="#101c2c" stroke-width="20"/>`)}
    <path d="M0 305H1440M0 580H1440" stroke="#101c2c" stroke-width="14"/>
    ${times(7,j=>`<path d="M${56+j*220} 0V245" stroke="#31343b" stroke-width="3"/><rect x="${j*220}" y="245" width="112" height="6" rx="3" fill="#ffefbc"/>`)}`:bays;
 const benches=index===5?times(4,j=>`<g transform="translate(${(j%2)*-68} ${521+67*j}) scale(${1+.14*j})">
   ${times(10,k=>`<path transform="translate(${k*168})" fill="#152233" stroke="#ab9071" stroke-width="2" d="M0 90V35L14 0H140L155 35V90ZM0 35H155"/><path transform="translate(${k*168})" d="M42 25L50 8H103L110 25Z" fill="#e1cf9d"/>`)}</g>`):
 studio?`<g transform="translate(0 579)">
    <path d="M0 192L72 42H683L829 192V218H0Z" fill="#583520" stroke="#b18654" stroke-width="6"/>
    <path d="M12 171L94 56H626L704 171Z" fill="#e7ce8c"/>
    <g fill="none" stroke="#875740" stroke-width="2" transform="translate(150 115) scale(1 .65)">
      <circle r="71"/><circle r="54"/><path d="M-89 0H89M0 -78V78M-60 60L60 -60M60 60L-60 -60"/>
      <path d="M126 0H383M126 12H366M126 24H372"/></g>
    <path d="M528 147L619 4L666 147M539 113H656" stroke="#51301a" stroke-width="10" fill="none"/>
    <circle cx="619" cy="4" r="21" fill="url(#flute)" stroke="#f1b753" stroke-width="4"/></g>`:'';
 return `<div class="gallery" aria-hidden="true" style="--stone:${stone};--shade:${shade}">
 <svg viewBox="0 0 1440 880" preserveAspectRatio="xMidYMid slice">
 <defs>${arch}${bookcase}
 <linearGradient id="daybreak" x2="0" y2="1"><stop stop-color="${shade}"/><stop offset=".54" stop-color="${stone}"/><stop offset="1" stop-color="${light}"/></linearGradient>
 <linearGradient id="flute"><stop stop-color="${shade}"/><stop offset=".28" stop-color="${stone}"/><stop offset=".34" stop-color="${light}"/><stop offset=".41" stop-color="${stone}"/><stop offset="1" stop-color="${shade}"/></linearGradient>
 <radialGradient id="aura"><stop stop-color="${light}" stop-opacity=".85"/><stop offset="1" stop-color="${light}" stop-opacity="0"/></radialGradient>
 <radialGradient id="sun"><stop stop-color="#fffad7"/><stop offset="1" stop-color="${light}"/></radialGradient>
 </defs>
 <rect width="1440" height="880" fill="${shade}"/>
 <g fill="none" stroke="${stone}">${times(6,j=>`<ellipse cx="720" cy="-180" rx="${1030-j*125}" ry="${369-j*35}" stroke-width="${j%2?2:11}"/>`)}</g>
 ${windows}
 <rect y="664" width="1440" height="216" fill="url(#daybreak)" opacity=".55"/>
 <g stroke="${shade}" stroke-width="2">${times(25,j=>`<path d="M${720+(j-12)*64} 664L${(j-12)*200+720} 950" opacity=".48"/>`)}
 ${[680,710,760,837].map(y=>`<path d="M0 ${y}h1440"/>`).join('')}</g>
 ${night||story?`<g fill="${light}">${lights}</g>`:''}
 ${index===5||night||story?'':lamps}
 <g class="foreground">
 ${benches}
 <g transform="translate(357 673)" opacity="${studio||index===5?0:1}"><ellipse cy="97" rx="226" ry="24" fill="${shade}" opacity=".8"/>
 <path d="M-123 11h246v88h-246Z" fill="${shade}"/><path d="M-109 16h218v71h-218Z" fill="none" stroke="${stone}" stroke-width="4"/>
 <path d="M-164 0h328l-8 14h-312Z" fill="${stone}"/><path d="M-162 0h324" stroke="${light}" stroke-width="3"/>${object}</g>
 ${night||story||index===5||studio?'':[-1,1].map(s=>`<g transform="translate(${720+s*533} 0)"><rect x="-46" width="92" height="768" fill="url(#flute)"/><path d="M-64 736H64M-76 779H76" stroke="${shade}" stroke-width="45"/><path d="M-68 752H68" stroke="${stone}" stroke-width="5"/></g>`).join('')}
 </g>
 <path d="M0 0H1440V350Q720 -207 0 350Z" fill="${shade}"/><path d="M0 350Q720 -207 1440 350" stroke="${stone}" stroke-width="11" fill="none"/>
 <path d="M0 323Q720 -234 1440 323" stroke="${light}" opacity=".56" stroke-width="2" fill="none"/>
 </svg></div>`;
}
