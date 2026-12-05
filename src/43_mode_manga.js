// ══════════════════════════════════════════════════════════════════
// MODE MANGA · BD · STORYBOARD — Film Storyboard Lab, Cinematic Storyboard Pro, Moebius Library,
// Schiele/Style Journal. Planche avec bulles, impression PDF, prompts Google Flow, cases animées.
// ══════════════════════════════════════════════════════════════════
const MG={photos:null,panels:[],jobs:[],vidGrid:null};
const MANGA_FORMATS=[
 ['Manga shōnen','dynamic shonen manga, bold ink lines, speed lines, screentone shading, black and white','3:4'],
 ['Manga seinen','mature seinen manga, detailed realistic ink, heavy shadows, black and white screentones','3:4'],
 ['Manga shōjo','shojo manga, delicate lines, sparkling eyes, floral screentones, soft pastel accents','3:4'],
 ['Manga josei','josei manga, elegant mature lines, subtle tones','3:4'],
 ['Manga kodomo','kodomo children manga, round friendly shapes, bright flat colors','3:4'],
 ['Manga isekai','isekai fantasy manga, ornate fantasy costumes, magic effects','3:4'],
 ['Manga mecha','mecha manga, detailed giant robots, mechanical line work','3:4'],
 ['Manga wuxia','wuxia ink manga, flowing robes, bamboo forests, brush ink','3:4'],
 ['Manga horreur (Junji Ito)','unsettling horror manga in the spirit of Junji Ito, intricate hatching, eerie spirals','3:4'],
 ['BD franco-belge (ligne claire)','franco-belgian ligne claire comic, clean uniform outlines, flat bright colors, detailed backgrounds','3:4'],
 ['Comics US','american superhero comic book, dynamic poses, bold inks, halftone dots, vivid colors','3:4'],
 ['Roman graphique','graphic novel, muted watercolor palette, expressive brush lines','3:4'],
 ['Métal Hurlant / SF','1970s Métal Hurlant science-fiction comic, Moebius-like ligne claire, surreal desert worlds','3:4'],
 ['Webtoon vertical','vertical scrolling webtoon, clean digital lines, soft cel shading, vibrant colors','9:16'],
 ['Manhwa coréen','korean manhwa action, sharp digital rendering, glowing effects','9:16'],
 ['Storyboard cinéma','film storyboard, quick grayscale marker sketches, camera arrows, cinematic framing','16:9'],
 ['Roman-photo','photo-novel, photographic panels with a retro 1970s magazine look','3:4']
];
function mgInitUI(){
  fillCastSelect('mg-cast');
  $('mg-format').innerHTML=MANGA_FORMATS.map((f,i)=>'<option value="'+i+'">'+esc(f[0])+'</option>').join('');
  $('mg-style').innerHTML=styleOptionsHtml('',true);
  MG.photos=makePhotoDrop('mg-photos',1,'Photo du personnage principal');
  $('mg-run').addEventListener('click',()=>runExclusive('manga',runManga));
  $('mg-print').addEventListener('click',()=>window.print());
  $('mg-animate').addEventListener('click',()=>runExclusive('manga',mgAnimate));
  $('mg-prompts').addEventListener('click',()=>promptsExport('planche',MG.panels.map((p,i)=>({title:'Case '+(i+1),imagePrompt:(MG.jobs[i]||{}).prompt,videoPrompt:'Animate this comic panel subtly: '+(p.action||'')+'. Keep the drawing style. No text.'}))));
  $('mg-json').addEventListener('click',()=>exportBundle('planche',{type:'manga',panels:MG.panels,images:MG.jobs.map(j=>({url:j.url,prompt:j.prompt}))}));
}
function mgRenderPlanche(){
  const f=MANGA_FORMATS[+$('mg-format').value];
  const el=$('mg-planche');el.className='planche'+(f[2]==='9:16'?' webtoon':f[2]==='16:9'?' story':'');
  el.innerHTML=MG.panels.map((p,i)=>{const j=MG.jobs[i]||{};
    const img=j.status==='done'?'<img src="'+esc(j.url)+'" alt="Case '+(i+1)+'">':'<div class="case-wait">'+(j.status==='error'?'Erreur':'Case '+(i+1)+' — en cours…')+'</div>';
    const bubble=($('mg-lang').value!=='none'&&p.dialogue)?'<div class="bubble">'+esc(p.dialogue)+'</div>':'';
    const sfx=p.sfx?'<div class="sfx">'+esc(p.sfx)+'</div>':'';
    return '<div class="case"><span class="case-n">'+(i+1)+'</span>'+img+bubble+sfx+'</div>'}).join('');
  $('mg-badge').textContent=MG.jobs.filter(j=>j.status==='done').length+'/'+MG.panels.length+' cases';
}
async function runManga(){
  const idea=$('mg-idea').value.trim();if(!idea)throw new Error('Écrivez l\'histoire');
  const n=parseInt($('mg-panels').value,10),f=MANGA_FORMATS[+$('mg-format').value];
  const photo=MG.photos.get()[0];let desc='';
  if(photo){setStatus('Analyse du personnage…');try{desc=await describeSubject(photo)}catch(e){if(isStop(e))throw e}}
  setStatus('Découpage en cases…');
  const j=await llmJson('Tu es scénariste de '+f[0]+'. Découpage clair, lisible, sans violence graphique ni contenu sexuel. JSON strict.',
    'Histoire : '+idea+'\nPersonnages : '+castBase($('mg-cast').value,$('mg-species').value)+(desc?'\nLe héros ressemble à : '+desc:'')+'\nDécoupe en '+n+' cases. Pour chacune : "action" (anglais, ce qu\'on voit), "camera" (anglais, cadrage), "dialogue" (bulle française de 3 à 12 mots ou ""), "sfx" (onomatopée courte ou ""). Réponds {"title":"...","hero":"English consistent visual description of the hero","panels":[...]}',
    'Découpage',()=>({title:idea.slice(0,50),hero:makeCharacter($('mg-cast').value,$('mg-species').value,0,'hero'),panels:Array.from({length:n},(_,i)=>({action:['establishing view of the setting','the hero appears','a problem arises','close-up on the hero\'s determination','action moment','surprise reveal','calm after the storm','final image'][i%8]+' — '+idea.slice(0,80),camera:['wide shot','medium shot','close-up','low angle','over-the-shoulder','bird\'s eye view'][i%6],dialogue:i===0?'Tout commence ici…':'',sfx:i===4?'BAM!':''}))}),5000);
  MG.panels=(j.panels||[]).slice(0,n);
  const hero=j.hero||makeCharacter($('mg-cast').value,$('mg-species').value,0,'hero');
  const st=libStyleById($('mg-style').value);
  showSection('mg-sec-res');
  MG.jobs=MG.panels.map((p,i)=>({title:'Case '+(i+1),ratio:f[2],status:'pending',refs:photo?[photo]:null,
    prompt:['COMIC PANEL — '+f[0]+'.','STYLE: '+f[1]+(st?' — '+st.n+': '+st.p:''),'HERO (identical in every panel): '+hero+(desc?' — resembles: '+desc:''),'SHOT: '+(p.camera||''),'ACTION: '+(p.action||''),'Leave empty space at the top-left for a speech bubble. No lettering, no text inside the image.'].join('\n')}));
  const fake={render:mgRenderPlanche};
  mgRenderPlanche();
  await runImageJobs(MG.jobs,fake);
  mgRenderPlanche();
  saveLastProject({type:'manga',title:j.title,panels:MG.panels,images:MG.jobs.map(x=>({url:x.url,prompt:x.prompt}))});
}
async function mgAnimate(){
  const ok=MG.jobs.map((j,i)=>({j,i})).filter(x=>x.j.status==='done');
  if(!ok.length)throw new Error('Dessinez d\'abord la planche');
  const f=MANGA_FORMATS[+$('mg-format').value];
  const jobs=ok.map(x=>({title:'Case '+(x.i+1),imageUrl:x.j.url,ratio:f[2]==='16:9'?'16:9':'9:16',seconds:5,status:'pending',prompt:'Animate this comic panel subtly in its own drawing style: '+(MG.panels[x.i].action||'')+'. Slight camera push-in, small character motion. No text.'}));
  MG.vidGrid=new Grid('mg-vid');MG.vidGrid.set(jobs);
  await runVideoJobs(jobs,MG.vidGrid);
}
