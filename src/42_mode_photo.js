// ══════════════════════════════════════════════════════════════════
// MODE PHOTO → STYLES — Style Forge, 50 Styles Lab, Multi-Style, Director Lab, Egon/Moebius Labs,
// Pressbook, Hyperreal, Copy Studio. Image de départ via extra_body.image (correction Maia).
// Anti-fuite : l'image de STYLE est seulement analysée (vision), jamais envoyée à la transformation.
// ══════════════════════════════════════════════════════════════════
const PS={photos:null,ref:null,selected:[],grid:null,refStyle:null};
function psInitUI(){
  PS.photos=makePhotoDrop('ps-photos',4,'Ajouter 1 à 4 photos');
  PS.ref=makePhotoDrop('ps-ref',1,'Image de style (facultatif)');
  const groups=[...new Set(LIB.styles.map(s=>s.g))].sort();
  $('ps-style-group').innerHTML='<option value="">Tous les groupes ('+LIB.styles.length+' styles)</option>'+groups.map(g=>'<option>'+esc(g)+'</option>').join('');
  $('ps-universe').innerHTML=LIB.universes.map((u,i)=>'<option value="'+i+'">'+esc(u.n)+'</option>').join('');
  const draw=()=>psRenderStyleList();
  $('ps-style-search').addEventListener('input',draw);$('ps-style-group').addEventListener('change',draw);
  $('ps-random').addEventListener('click',()=>{const g=$('ps-style-group').value;const pool=LIB.styles.filter(s=>!g||s.g===g);PS.selected=shuffle(pool).slice(0,6).map(s=>s.id);psRenderStyleList()});
  psRenderStyleList();
  $('ps-run').addEventListener('click',()=>runExclusive('photostyle',runPhotoStyle));
  $('ps-to-video').addEventListener('click',()=>{const urls=PS.grid?PS.grid.items.filter(x=>x.status==='done'&&x.checked!==false).map(x=>x.url):[];if(!urls.length){showToast('Aucune image sélectionnée','warn');return}PV.photos.set(urls.slice(0,12));switchMode('photovideo');showToast(Math.min(12,urls.length)+' image(s) envoyée(s) vers Photo → Vidéo')});
  $('ps-slideshow').addEventListener('click',()=>PS.grid&&playSequence(PS.grid.items.filter(x=>x.status==='done'&&x.checked!==false).map(x=>({url:x.url,kind:'image',seconds:3,speaker:x.title}))));
  $('ps-prompts').addEventListener('click',()=>PS.grid&&promptsExport('photo-styles',PS.grid.items.map(x=>({title:x.title,imagePrompt:x.prompt}))));
  $('ps-json').addEventListener('click',()=>exportBundle('photo-styles',{type:'photostyle',items:PS.grid?PS.grid.items.map(x=>({title:x.title,url:x.url,prompt:x.prompt})):[]}));
}
function psRenderStyleList(){
  const q=$('ps-style-search').value.trim().toLowerCase(),g=$('ps-style-group').value;
  const list=LIB.styles.filter(s=>(!g||s.g===g)&&(!q||(s.n+' '+s.g+' '+s.p).toLowerCase().includes(q))).slice(0,150);
  $('ps-style-list').innerHTML=list.map(s=>'<label><input type="checkbox" data-id="'+s.id+'"'+(PS.selected.includes(s.id)?' checked':'')+'><span><strong>'+esc(s.n)+'</strong> <small>· '+esc(s.g)+'</small></span></label>').join('')||'<div class="hint">Aucun style trouvé.</div>';
  $('ps-style-list').querySelectorAll('input').forEach(cb=>cb.onchange=e=>{const id=e.target.dataset.id;PS.selected=e.target.checked?[...new Set(PS.selected.concat(id))]:PS.selected.filter(x=>x!==id);psRenderSelected()});
  psRenderSelected();
}
function psRenderSelected(){
  $('ps-selected').innerHTML=PS.selected.map(id=>{const s=libStyleById(id);return s?'<button type="button" class="chip on" data-id="'+id+'">'+esc(s.n)+'<span class="x">×</span></button>':''}).join('')||'<span class="hint">Aucun style choisi — cochez-en dans la liste.</span>';
  $('ps-selected').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{PS.selected=PS.selected.filter(x=>x!==b.dataset.id);psRenderStyleList()});
}
async function runPhotoStyle(){
  const photos=PS.photos.get();if(!photos.length)throw new Error('Ajoutez au moins une photo');
  const refImg=PS.ref.get()[0];
  const styles=PS.selected.map(libStyleById).filter(Boolean);
  if(refImg){setStatus('Analyse du style de référence (anti-fuite)…');PS.refStyle=await analyzeStyleReference(refImg);styles.unshift({id:'ref',n:'Style de l\'image de référence',p:PS.refStyle.prompt});journalLog('Style de référence analysé : '+PS.refStyle.name,'success')}
  if(!styles.length)throw new Error('Choisissez au moins un style (ou une image de style)');
  const variants=parseInt($('ps-variants').value,10),ratio=$('ps-ratio').value,uni=LIB.universes[+$('ps-universe').value]||LIB.universes[0];
  const descs=[];
  for(const p of photos){
    if($('ps-describe').checked){setStatus('Analyse du sujet…');try{descs.push(await describeSubject(p))}catch(e){if(isStop(e))throw e;descs.push('')}}else descs.push('');
  }
  const jobs=[];
  photos.forEach((p,pi)=>styles.forEach(st=>{for(let v=0;v<variants;v++){
    const mods=[$('ps-mod-pose').checked?'POSE: '+pick(LIB.poses):'',$('ps-mod-place').checked?'PLACE: '+pick(LIB.places):'',$('ps-mod-outfit').checked?'OUTFIT: '+pick(LIB.outfits):'',$('ps-mod-hat').checked?'HAT: '+pick(LIB.hats):'',$('ps-mod-harmony').checked?'COLOR HARMONY: '+pick(LIB.harmonies):''].filter(Boolean);
    const prompt=['Transform the input photo into this style: '+st.n+'.','STYLE: '+st.p,'FIDELITY: '+uni.p,descs[pi]?'SUBJECT (keep recognisable): '+descs[pi]:'',mods.join('\n'),$('ps-extra').value.trim()?'EXTRA: '+$('ps-extra').value.trim():'',v>0?'Variation #'+(v+1)+': different framing and pose.':'','No watermark. Fully clothed.'].filter(Boolean).join('\n');
    jobs.push({title:'Photo '+(pi+1)+' · '+st.n+(variants>1?' #'+(v+1):''),prompt,refs:[p],ratio,status:'pending',selectable:true,checked:true,regen:true});
  }}));
  if(jobs.length>120)throw new Error(jobs.length+' images demandées : réduisez styles × variantes × photos (max 120)');
  journalLog(jobs.length+' image(s) à générer ('+photos.length+' photo(s) × '+styles.length+' style(s) × '+variants+').','highlight');
  showSection('ps-sec-res');
  PS.grid=new Grid('ps-grid',{onChange:()=>$('ps-badge').textContent=PS.grid.items.filter(x=>x.status==='done').length+'/'+PS.grid.items.length});
  jobs.forEach(j=>j.onRetry=job=>runExclusive('photostyle',()=>runOneImage(job,PS.grid)));
  PS.grid.set(jobs);
  await runImageJobs(jobs,PS.grid);
  saveLastProject({type:'photostyle',items:jobs.map(x=>({title:x.title,url:x.url,prompt:x.prompt}))});
}

// ══════════════════════════════════════════════════════════════════
// MODE PHOTO → VIDÉO — MoneyPrinterTurbo, Atelier vidéo d'origine, Style Studio (vidéo),
// effets n°1–300 du catalogue, narration IA / Chœur, transitions morphing (keyframes)
// ══════════════════════════════════════════════════════════════════
const PV={photos:null,grid:null,lines:[],presets:[]};
function pvInitUI(){
  PV.photos=makePhotoDrop('pv-photos',12,'Ajouter 1 à 12 photos');
  // Effets : préréglages MoneyPrinter + ambiances + les 300 premiers numéros du catalogue
  PV.presets=[].concat(LIB.motionPresets.map(p=>({n:p.n,p:p.p})),LIB.ambiance.map(a=>({n:'Ambiance · '+a.n,p:a.p})),CATALOG.filter(c=>c[0]<=300).map(c=>({n:'n°'+c[0]+' · '+c[1],p:c[1]+' — '+c[2],num:c[0]})));
  const fill=()=>{const q=$('pv-preset-search').value.trim().toLowerCase();$('pv-preset').innerHTML='<option value="">— Choisir un effet ('+PV.presets.length+') —</option>'+PV.presets.map((p,i)=>(!q||p.n.toLowerCase().includes(q)||p.p.toLowerCase().includes(q))?'<option value="'+i+'">'+esc(p.n)+'</option>':'').join('')};
  $('pv-preset-search').addEventListener('input',fill);fill();
  $('pv-preset').addEventListener('change',e=>{const p=PV.presets[+e.target.value];if(p)$('pv-prompt').value=p.p});
  $('pv-style').innerHTML=styleOptionsHtml('',true);
  $('pv-camera').innerHTML='<option value="">Automatique</option>'+LIB.camera.map(c=>'<option>'+esc(c)+'</option>').join('')+LIB.sequenceTypes.map(s=>'<option>'+esc(s.cam)+'</option>').join('');
  $('pv-light').innerHTML='<option value="">Celle de la photo</option>'+LIB.lighting.map(c=>'<option>'+esc(c)+'</option>').join('');
  $('pv-run').addEventListener('click',()=>runExclusive('photovideo',runPhotoVideo));
  $('pv-play').addEventListener('click',()=>playSequence(pvClips()));
  $('pv-srt').addEventListener('click',()=>downloadText('photo-video.srt',buildSrt(pvClips())));
  $('pv-json').addEventListener('click',()=>exportBundle('photo-video',{type:'photovideo',lines:PV.lines,videos:PV.grid?PV.grid.items.map(x=>({title:x.title,url:x.url,prompt:x.prompt})):[]}));
}
async function runPhotoVideo(){
  let photos=PV.photos.get();if(!photos.length)throw new Error('Ajoutez au moins une photo');
  const motion=$('pv-prompt').value.trim()||'gentle natural cinematic motion, subtle parallax, the subject stays identical';
  const dur=parseInt($('pv-duration').value,10),ratio=$('pv-ratio').value;
  showSection('pv-sec-res');
  // 1. Stylisation facultative (image → image)
  const st=libStyleById($('pv-style').value);
  if(st){
    setStatus('Stylisation des photos ('+st.n+')…');
    const sj=photos.map((p,i)=>({title:'Stylisation '+(i+1),prompt:'Transform the input photo into this style: '+st.n+'. STYLE: '+st.p+'. Keep the same composition and subject.',refs:[p],ratio,status:'pending'}));
    await runImageJobs(sj,null);
    photos=sj.map((j,i)=>j.status==='done'?j.url:photos[i]);
    journalLog('Stylisation : '+sj.filter(j=>j.status==='done').length+'/'+sj.length,'success');
  }
  if(state.stopRequested)throw stopError();
  // 2. Narration
  PV.lines=photos.map(()=>'');
  const mode=$('pv-narration').value,theme=$('pv-theme').value.trim()||'souvenirs';
  if(mode!=='none'){
    setStatus('Écriture de la narration…');
    const authors=LIB.chorus;
    const j=await llmJson('Tu écris des voix off françaises courtes. JSON strict.',
      'Thème : « '+theme+' ». Écris '+photos.length+' phrases de voix off (une par photo, dans l\'ordre), 8 à 16 mots, prononçables en '+dur+' secondes'+(mode==='chorus'?', chacune écrite DANS L\'ESPRIT d\'un auteur différent parmi : '+authors.join(', ')+' (pas de citation réelle) — indique "author"':'')+'. Réponds {"lines":[{"text":"..."'+(mode==='chorus'?',"author":"..."':'')+'}]}',
      'Narration',()=>({lines:photos.map((_,i)=>({text:i===0?'Tout commence ici.':'Et l\'histoire continue.'}))}),2500);
    PV.lines=photos.map((_,i)=>{const l=(j.lines||[])[i];return l?(typeof l==='string'?{text:l}:l):{text:''}});
  }else PV.lines=photos.map(()=>({text:''}));
  // 3. Vidéos
  const morph=$('pv-morph').checked;
  const extra=[$('pv-camera').value?'CAMERA: '+$('pv-camera').value:'',$('pv-light').value?'LIGHTING: '+$('pv-light').value:'','INTENSITY: '+(LIB.intensity[$('pv-intensity').value]||'')].filter(Boolean).join('\n');
  const jobs=photos.map((p,i)=>({title:'Vidéo '+(i+1)+(PV.lines[i].text?' — '+PV.lines[i].text.slice(0,40):''),imageUrl:p,lastFrame:morph&&photos[i+1]?photos[i+1]:null,ratio,seconds:dur,status:'pending',
    prompt:['Animate this photo. '+motion,extra,morph&&photos[i+1]?'TRANSITION: morph smoothly into the last frame by the end of the shot.':'Keep the subject identical to the photo.',PV.lines[i].text?'Optional spoken line (French): "'+PV.lines[i].text+'"':'','No on-screen text.'].filter(Boolean).join('\n')}));
  PV.grid=new Grid('pv-grid',{onChange:()=>$('pv-badge').textContent=PV.grid.items.filter(x=>x.status==='done').length+'/'+PV.grid.items.length});
  jobs.forEach(j=>j.onRetry=job=>runExclusive('photovideo',()=>runOneVideo(job,PV.grid,0)));
  PV.grid.set(jobs);
  await runVideoJobs(jobs,PV.grid);
  saveLastProject({type:'photovideo',lines:PV.lines,videos:jobs.map(x=>({title:x.title,url:x.url,prompt:x.prompt}))});
}
function pvClips(){
  if(!PV.grid)return [];
  return PV.grid.items.map((x,i)=>{const l=PV.lines[i]||{};return {url:x.status==='done'?x.url:x.imageUrl,kind:x.status==='done'?'video':'image',line:l.text||'',speaker:l.author?l.author+' (dans son esprit)':'',voice:l.author?LIB.chorus.indexOf(l.author)+1:0,seconds:x.seconds||5}});
}
