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
export const mural=i=>`<svg class="mural" viewBox="0 0 1200 240" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><circle cx="930" cy="126" r="115" fill="#ffdda5"/><path d="M0 76Q430 15 750 138T1200 43V240H0" fill="#753c30" opacity=".58"/><g fill="#4b2d26">${times(15,k=>`<path transform="translate(${470+56*k} ${85+(k*37+i*11)%72})" d="M0 0h56v160h-9V49a20 20 0 0 0-40 0v111H0ZM-2 -8H58V-2H-2Z"/>`)}</g><path fill="#352a25" d="M0 205Q540 154 900 222L1200 178V240H0Z"/></svg>`;
