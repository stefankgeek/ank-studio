// ══════════════════════════════════════════════════════════════════
// MODE JT & MAGAZINES — Cinéma Studio (68b448) + NewsReel + VISUAL.JOURNAL Chœur + JT 861
// news (recherche / rubrique / multi-partis / thème IA) → choix au clic → réécriture →
// scénario (plateau + reportages + Chœur) → images (validation) → vidéos → lecteur + exports
// ══════════════════════════════════════════════════════════════════
const JT={items:[],picked:[],script:null,imgGrid:null,vidGrid:null,palette:null,chorus:null};

async function fetchRssUrl(rssUrl){
  for(const m of [{n:'rss2json',f:()=>fetchViaRss2Json(rssUrl)},{n:'allorigins',f:()=>fetchViaAllOrigins(rssUrl)},{n:'codetabs',f:()=>fetchViaCodeTabs(rssUrl)}]){
    try{const items=await m.f();const c=(items||[]).map(it=>({...it,title:cleanTitle(it.title)})).filter(it=>it.title.length>15);if(c.length)return {items:c,method:m.n}}
    catch(e){debugLog('warn','RSS',m.n+' → '+e.message)}
  }
  return {items:[],method:'none'};
}
function dedupe(items){const s=new Set();return items.filter(it=>{const k=it.title.toLowerCase().slice(0,60);if(s.has(k))return false;s.add(k);return true})}

function jtInitUI(){
  fillCastSelect('jt-cast');
  $('jt-style').innerHTML=styleOptionsHtml((LIB.styles.find(s=>s.n==='Wes Anderson')||{}).id,true);
  $('jt-palette').innerHTML=paletteOptionsHtml();
  $('jt-rubric').innerHTML=Object.keys(LIB.rubrics).map(k=>'<option value="'+k+'">'+({WORLD:'Monde',NATION:'France',BUSINESS:'Économie',TECHNOLOGY:'Technologie',ENTERTAINMENT:'Culture',SPORTS:'Sport',SCIENCE:'Science',HEALTH:'Santé'}[k]||k)+'</option>').join('');
  JT.chorus=makeChips('jt-chorus-authors',LIB.chorus,LIB.chorus.slice(0,3));
  const sync=()=>{const s=$('jt-source').value;$('jt-topic-wrap').classList.toggle('hidden',s==='rubric'||s==='parties');$('jt-rubric-wrap').classList.toggle('hidden',s!=='rubric');$('jt-parties-wrap').classList.toggle('hidden',s!=='parties')};
  $('jt-source').addEventListener('change',sync);sync();
  $('jt-chorus').addEventListener('change',e=>$('jt-chorus-authors').classList.toggle('hidden',!e.target.checked));
  $('jt-run').addEventListener('click',()=>runExclusive('jt',runJT));
  $('jt-play').addEventListener('click',()=>playSequence(jtClips()));
  $('jt-srt').addEventListener('click',()=>downloadText('jt.srt',buildSrt(jtClips())));
  $('jt-json').addEventListener('click',()=>exportBundle('jt-projet',jtProject()));
  $('jt-prompts').addEventListener('click',()=>JT.script&&promptsExport('jt',JT.script.scenes.map((s,i)=>({title:s.label,imagePrompt:(JT.imgGrid&&JT.imgGrid.items[i]||{}).prompt,videoPrompt:jtVideoPrompt(s)}))));
}

async function jtCollect(){
  const src=$('jt-source').value,n=parseInt($('jt-count').value,10);
  const topic=$('jt-topic').value.trim()||DEFAULT_TOPIC;
  if(src==='theme'){
    setStatus('Écriture des points du thème…');
    const j=await llmJson('Tu es rédacteur pédagogique. Tu réponds en JSON strict.',
      'Thème : « '+topic+' ». Propose '+(n+3)+' points distincts, concrets et exacts à présenter en vidéo courte. Pour chacun : "title" (phrase française de 8 à 14 mots qui énonce le point). Réponds { "items": [ {"title":"..."} ] }.',
      'Points du thème',()=>({items:Array.from({length:n+3},(_,i)=>({title:topic+' — point '+(i+1)}))}),2500);
    return (j.items||[]).map(x=>({title:String(x.title||x).trim(),source:'IA',group:''})).filter(x=>x.title);
  }
  if(src==='parties'){
    const lines=$('jt-parties').value.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const [name,q]=l.split('|').map(x=>x.trim());return {name,q:q||name}});
    let all=[];
    for(let i=0;i<lines.length;i++){
      if(state.stopRequested)throw stopError();
      setStatus('Actualités '+lines[i].name+' ('+(i+1)+'/'+lines.length+')…');
      const r=await fetchNewsForTopic(lines[i].q);
      const its=dedupe(r.items).slice(0,5).map(it=>({...it,group:lines[i].name}));
      journalLog(lines[i].name+' : '+its.length+' titre(s)',its.length?'news':'warn');
      all=all.concat(its);await sleep(300);
    }
    return all;
  }
  setStatus('Récupération des actualités Google News…');
  const r=src==='rubric'?await fetchRssUrl(LIB.rubrics[$('jt-rubric').value]):await fetchNewsForTopic(topic);
  journalLog(r.items.length+' titres récupérés'+(r.method!=='none'?' via '+r.method:''),r.items.length?'news':'warn');
  return dedupe(r.items).slice(0,20).map(it=>({...it,group:''}));
}

function jtRenderPick(){
  const el=$('jt-pick');const parties=$('jt-source').value==='parties';
  let h='',lastG=null;
  JT.items.forEach((it,i)=>{
    if(parties&&it.group!==lastG){h+='<div class="pick-group">'+esc(it.group)+'</div>';lastG=it.group}
    const d=it.pubDate?new Date(it.pubDate):null;const ds=(d&&!isNaN(d))?d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'';
    h+='<label class="pick-row'+(it.sel?' sel':'')+'"><input type="checkbox" data-i="'+i+'"'+(it.sel?' checked':'')+'><span>'+esc(it.title)+'<small>'+esc([it.source,ds].filter(Boolean).join(' · '))+'</small></span></label>';
  });
  el.innerHTML=h||'<div class="hint">Aucun sujet.</div>';
  el.querySelectorAll('input').forEach(cb=>cb.onchange=e=>{JT.items[+e.target.dataset.i].sel=e.target.checked;jtRenderPick()});
  const k=JT.items.filter(x=>x.sel).length;$('jt-pick-badge').textContent=k+' sujet(s) retenu(s)';
  $('jt-ok-pick').disabled=k===0;
}

async function jtRewrite(picked){
  const tone=$('jt-tone').value,dur=parseInt($('jt-duration').value,10),parties=$('jt-source').value==='parties';
  const useChorus=$('jt-chorus').checked;const authors=JT.chorus.get();
  const toneTxt={neutre:'ton neutre et factuel de journal télévisé',humour:'humour pince-sans-rire, jamais moqueur envers les personnes',pedago:'ton pédagogique clair, comme un bon professeur',dramatique:'ton dramatique et tendu, sans exagérer les faits'}[tone];
  const sys='Tu es rédacteur en chef d\'un journal vidéo français. '+(parties?'Obligation stricte de neutralité politique : même traitement pour chaque parti, aucun jugement, aucun fait ajouté. ':'')+'Tu n\'ajoutes aucun fait absent des titres. Tu réponds en JSON strict.';
  const user=['Sujets (un par ligne) :',picked.map((p,i)=>(i+1)+'. '+(p.group?'['+p.group+'] ':'')+p.title).join('\n'),'',
    'Pour CHAQUE sujet, dans le même ordre, donne :',
    '- "line": une phrase française de 8 à 16 mots, '+toneTxt+', prononçable en '+dur+' secondes, à dire face caméra'+(parties?' (le nom du parti y figure)':'')+'.',
    '- "decor": en anglais, un décor concret et visuel lié au sujet, SANS aucun texte écrit, sans logo, sans personne réelle.',
    useChorus?'- "chorus": une réplique française de 10 à 20 mots écrite DANS L\'ESPRIT de l\'auteur imposé (pas une citation réelle), qui commente le sujet. Auteurs à faire tourner dans cet ordre : '+authors.join(', ')+'.':'',
    'Ajoute "intro" (phrase d\'ouverture, 10 à 18 mots) et "outro" (phrase de clôture qui résume sans juger, 10 à 20 mots).',
    'Réponds : { "intro":"...", "items":[{"line":"...","decor":"..."'+(useChorus?',"chorus":"..."':'')+'}], "outro":"..." }'].filter(Boolean).join('\n');
  return llmJson(sys,user,'Réécriture JT',()=>({intro:'Bonsoir, voici l\'essentiel de l\'actualité.',items:picked.map(p=>({line:(p.group?p.group+' : ':'')+p.title,decor:'a retro newsroom set evoking: '+p.title.slice(0,80),chorus:''})),outro:'C\'était votre journal. Merci de nous avoir suivis.'}),5000);
}

function jtBuildScript(picked,rw){
  const cast=$('jt-cast').value,species=$('jt-species').value;
  const scenes=[];
  const presenter={name:'Élise Moreau',visual:makeCharacter(cast,species,0,'news anchor seated at a symmetric retro news desk')};
  const studio='symmetric retro 1960s pastel TV news studio, formica desk, cardboard wall map without any text, chrome microphones';
  scenes.push({type:'plateau',label:'🎙️ Ouverture',speaker:presenter.name,visual:presenter.visual,decor:studio,line:String(rw.intro||'Bonsoir.'),tag:'',voice:0});
  const authors=JT.chorus.get();
  picked.forEach((p,i)=>{
    const it=(rw.items||[])[i]||{};
    const rep={name:'Reporter '+(i+1),visual:makeCharacter(cast,species,i+1,'field reporter holding a chrome retro microphone')};
    scenes.push({type:'reportage',label:'📍 Sujet '+(i+1)+(p.group?' · '+p.group:''),speaker:rep.name,visual:rep.visual,decor:String(it.decor||('a set evoking: '+p.title.slice(0,90))),line:String(it.line||p.title),tag:p.group||'',source:p.title,voice:i+1});
    if($('jt-chorus').checked&&it.chorus){
      const a=authors[i%Math.max(1,authors.length)]||'Le Chœur';
      scenes.push({type:'choeur',label:'🎭 Chœur · '+a,speaker:a.split(' ').pop()+' (dans son esprit)',visual:makeCharacter(cast,species,i+20,'thoughtful old writer character in 19th-century attire, evoking '+a+' (stylized, not a portrait of the real person)'),decor:'a dim symmetric library with tall bookshelves and a single desk lamp',line:String(it.chorus),tag:'Le Chœur',voice:10+i});
    }
  });
  scenes.push({type:'plateau',label:'🎙️ Clôture',speaker:presenter.name,visual:presenter.visual,decor:studio,line:String(rw.outro||'Merci de nous avoir suivis.'),tag:'',voice:0,sameAs:0});
  return {title:'Journal — '+($('jt-topic').value.trim()||$('jt-source').selectedOptions[0].text)+' — '+new Date().toLocaleDateString('fr-FR'),scenes};
}

function jtCommonStyle(){
  const st=styleBlockFromSelect('jt-style');
  return [st||'cinematic TV news look',paletteText(JT.palette),'35mm film grain, symmetric composition','Base cast: '+castBase($('jt-cast').value,$('jt-species').value)].filter(Boolean).join('\n');
}
function jtImagePrompt(sc){
  return ['TV NEWS KEYFRAME, '+$('jt-ratio').value+' frame.',jtCommonStyle(),'CHARACTER (centered, facing camera): '+sc.visual,'SET: '+sc.decor,
    $('jt-source').value==='parties'?'Strictly neutral: no party logo, no flag, no slogan, no real politician likeness.':'',
    'No text, no letters, no watermark, no real person likeness.'].filter(Boolean).join('\n');
}
function jtVideoPrompt(sc){
  return ['TV NEWS SEGMENT — '+$('jt-duration').value+' seconds — '+$('jt-ratio').value+'.',jtCommonStyle(),
    'CHARACTER: '+sc.visual,'SET: '+sc.decor,'ACTION: the character speaks to camera, then a hard cut to an insert on a symbolic prop, then back to the character.',
    'SPOKEN LINE (French, mouth clearly moving): "'+sc.line+'"','SOUND: voice and room tone only, light foley, no music.',
    'No on-screen text, no subtitles, no logos.'].join('\n');
}

async function runJT(){
  hideSections('jt');['jt-img','jt-vid'].forEach(id=>$(id).innerHTML='');
  JT.palette=paletteById($('jt-palette').value);JT.script=null;
  journalLog('JT lancé — source : '+$('jt-source').selectedOptions[0].text,'highlight');
  const items=await jtCollect();
  if(!items.length)throw new Error('Aucun sujet trouvé (relais RSS indisponibles ? essayez « Thème libre écrit par l\'IA »)');
  const n=parseInt($('jt-count').value,10),parties=$('jt-source').value==='parties';
  const seenG=new Set();
  JT.items=items.map((it,i)=>{let sel;if(parties){sel=!seenG.has(it.group);seenG.add(it.group)}else sel=i<n;return {...it,sel}});
  setStatus(null);showSection('jt-sec-pick');jtRenderPick();
  await waitForUser('jt-wait-pick','jt-ok-pick','jt-auto');
  const picked=JT.items.filter(x=>x.sel);
  if(!picked.length)throw new Error('Aucun sujet retenu');
  setStatus('Réécriture et scénario…');
  const rw=await jtRewrite(picked);
  JT.script=jtBuildScript(picked,rw);
  $('jt-script').innerHTML=scriptHtml(JT.script.title,'Plateau + '+picked.length+' sujets'+($('jt-chorus').checked?' + Chœur':''),['🎨 Style : '+(styleNameFromSelect('jt-style')||'libre'),'🌈 Palette : '+(JT.palette?JT.palette.n:'aucune'),'🐾 Personnages : '+$('jt-cast').selectedOptions[0].text+' ('+$('jt-species').value+')'],
    JT.script.scenes.map(s=>({head:s.label,lines:[{k:'🔊 Voix',v:s.speaker+' — « '+s.line+' »',cls:'sc-dialogue'},s.source?{k:'Source',v:s.source}:null,{k:'Décor',v:s.decor}].filter(Boolean)})));
  $('jt-script-badge').textContent=JT.script.scenes.length+' scènes';showSection('jt-sec-script');
  // Images
  setStatus('Images clés…');showSection('jt-sec-img');
  const ratio=$('jt-ratio').value;
  const jobs=JT.script.scenes.map((sc,i)=>({title:(i+1)+' · '+sc.label,caption:sc.line,prompt:jtImagePrompt(sc),ratio,status:'pending',selectable:true,checked:sc.type!=='choeur'||$('jt-animate-chorus').checked,regen:true}));
  JT.imgGrid=new Grid('jt-img',{onChange:()=>{const k=JT.imgGrid.items.filter(x=>x.status==='done'&&x.checked!==false).length;$('jt-img-badge').textContent=JT.imgGrid.items.filter(x=>x.status==='done').length+'/'+JT.imgGrid.items.length+' · '+k+' à animer';$('jt-ok-img').textContent='🎬 Lancer les vidéos ('+k+')'}});
  jobs.forEach((j,i)=>j.onRetry=job=>runExclusive('jt',async()=>{await runOneImage(job,JT.imgGrid);jtSyncSame()}));
  JT.imgGrid.set(jobs);
  const last=jobs.length-1;
  await runImageJobs(jobs.slice(0,last),JT.imgGrid);
  jtSyncSame();
  if(jobs[last].status!=='done')await runOneImage(jobs[last],JT.imgGrid);
  if(state.stopRequested)throw stopError();
  setStatus(null);
  await waitForUser('jt-wait-img','jt-ok-img','jt-auto');
  // Vidéos
  showSection('jt-sec-vid');
  const vjobs=[];
  JT.script.scenes.forEach((sc,i)=>{const im=jobs[i];if(im.status==='done'&&im.checked!==false)vjobs.push({title:(i+1)+' · '+sc.label,sceneIndex:i,imageUrl:im.url,prompt:jtVideoPrompt(sc),seconds:parseInt($('jt-duration').value,10),ratio,status:'pending'})});
  JT.vidGrid=new Grid('jt-vid',{onChange:()=>$('jt-vid-badge').textContent=JT.vidGrid.items.filter(x=>x.status==='done').length+'/'+JT.vidGrid.items.length});
  vjobs.forEach(j=>j.onRetry=job=>runExclusive('jt',()=>runOneVideo(job,JT.vidGrid,0)));
  JT.vidGrid.set(vjobs);
  await runVideoJobs(vjobs,JT.vidGrid);
  showSection('jt-sec-play');saveLastProject(jtProject());
  journalLog('JT prêt : '+vjobs.filter(v=>v.status==='done').length+' vidéo(s). Les scènes sans vidéo sont diffusées en image.','success');
}
function jtSyncSame(){
  // Le présentateur reste identique : la clôture reprend l'image de l'ouverture
  if(!JT.imgGrid)return;const it=JT.imgGrid.items,last=it.length-1;
  if(it[0]&&it[0].status==='done'&&it[last]){it[last].url=it[0].url;it[last].status='done';it[last].error=null;JT.imgGrid.render()}
}
function jtClips(){
  if(!JT.script)return [];
  const dur=parseInt($('jt-duration').value,10);
  return JT.script.scenes.map((sc,i)=>{
    const v=JT.vidGrid&&JT.vidGrid.items.find(x=>x.sceneIndex===i&&x.status==='done');
    const im=JT.imgGrid&&JT.imgGrid.items[i];
    return {url:v?v.url:(im&&im.status==='done'?im.url:null),kind:v?'video':'image',speaker:sc.speaker,tag:sc.tag,line:sc.line,voice:sc.voice,seconds:v?dur:Math.max(4,Math.min(9,Math.round(sc.line.split(/\s+/).length/2.6)))};
  });
}
function jtProject(){return {type:'jt',version:STUDIO_VERSION,date:new Date().toISOString(),script:JT.script,images:JT.imgGrid&&JT.imgGrid.items.map(x=>({title:x.title,url:x.url,prompt:x.prompt})),videos:JT.vidGrid&&JT.vidGrid.items.map(x=>({title:x.title,url:x.url,prompt:x.prompt}))}}
