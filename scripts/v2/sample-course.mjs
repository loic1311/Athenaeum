export function sampleLesson(){
  const q={unit:'u',level:1,version:'1',refs:['r'],exam:false,
    type:'Proef',prompt:'Kies',feedback:'Toelichting',model:'Model'};
  const data={id:'lesson',title:'Proefles',version:'1',lead:'Welkom',path:'Pad',period:'Tijd',
    intro:'Intro',method:'Bronnen',anchors:['Geen','Deels','Juist'],
    sources:[{id:'r',label:'A',entry:'B',note:'C',kind:'D',claim:'claim',chapter:'ch',
      pdf:2,pages:'ii',author:'A',year:2001},{id:'ext',label:'E',entry:'F',note:'G',kind:'H'}],
    units:[{id:'u',title:'Titel',goal:'g',objective:'Doel',status:'Proef',summary:'Kern',
      paragraphs:[{text:'Alinea',refs:['r','ext']}]}],
    questions:[{...q,id:'a',options:['X','Y'],answer:0,explain:['Juist','Fout']},
      {...q,id:'b',level:2,sequence:['X','Y']},
      {...q,id:'c',level:4,exam:true,criteria:['A','B']}]};
  const sha256='d'.repeat(64);
  return {data,documents:[{sha256,state:'extracted',pages:2}],
    catalogue:[{id:data.id,goals:['g'],segments:[],questions:[]}],
    chapters:[{id:'ch',sha256,title:'Titel',edition:'E',author:'A',year:2001,pdfPage:1,pdfEnd:2,
      claims:[{id:'claim',pdfPage:2,printedPages:'ii',statement:'A',concept:'B',evidence:'C',links:[]}]}]};
}
