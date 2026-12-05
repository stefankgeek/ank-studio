// ══════════════════════════════════════════════════════════════════
// MODE FILMS & SÉRIES — CINÉ-GENESIS, Studio d'auteur, Kata Studio, Dessin Animé IA, Plan-Séquence
// idée → scénario (LLM, repli programmatique après 2 échecs) → fiches personnages (références)
// → images clés (références personnages) → vidéos keyframe enchaînées → projection + exports
// ══════════════════════════════════════════════════════════════════
const FILM={script:null,charGrid:null,imgGrid:null,vidGrid:null,photos:null,palette:null};

function filmInitUI(){
  fillCastSelect('film-cast');
  $('film-cast').insertAdjacentHTML('beforeend','<optgroup label="Archétypes Kata Studio">'+LIB.characters.map((c,i)=>'<option value="kata:'+i+'">'+esc(c.n)+' — '+esc(c.a)+'</option>').join('')+'</optgroup>');
  $('film-genre').innerHTML=['Libre'].concat(LIB.genres,['Film noir','Science-fiction','Western','Horreur','Comédie','Romance','Documentaire','Arts martiaux','Fantastique','Dessin animé']).map(g=>'<option>'+esc(g)+'</option>').join('');
  $('film-tone').innerHTML='<option value="">Libre</option>'+LIB.tones.map(t=>'<option>'+esc(t)+'</option>').join('');
  $('film-structure').innerHTML='<option value="">3 actes classiques</option>'+LIB.structures.map(t=>'<option>'+esc(t)+'</option>').join('')+'<option>5 actes shakespeariens</option><option>Chronologie inversée (Memento)</option><option>Boucle temporelle</option><option>Plan-séquence unique</option>';
  $('film-style').innerHTML=styleOptionsHtml((LIB.styles.find(s=>s.n==='Wes Anderson')||{}).id,true);
  $('film-style2').innerHTML=styleOptionsHtml('',true);
  $('film-combo').innerHTML='<option value="">—</option>'+LIB.combos.map((c,i)=>'<option value="'+i+'">'+esc(c.n+' ('+c.a+' × '+c.b+')')+'</option>').join('');
  $('film-palette').innerHTML=paletteOptionsHtml();
  $('film-themes').innerHTML=LIB.themes.slice(0,6).map(t=>'<button type="button" class="chip">'+esc(t)+'</button>').join('');
  $('film-themes').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{$('film-idea').value=b.textContent});
  FILM.photos=makePhotoDrop('film-photos',2,'Photo du personnage principal / du décor');
  $('film-run').addEventListener('click',()=>runExclusive('film',runFilm));
  $('film-play').addEventListener('click',()=>playSequence(filmClips()));
  $('film-srt').addEventListener('click',()=>downloadText('film.srt',buildSrt(filmClips())));
  $('film-json').addEventListener('click',()=>exportBundle('film-projet',filmProject()));
  $('film-prompts').addEventListener('click',()=>FILM.script&&promptsExport('film',FILM.script.scenes.map((s,i)=>({title:'Scène '+(i+1)+' — '+s.title,imagePrompt:(FILM.imgGrid&&FILM.imgGrid.items[i]||{}).prompt,videoPrompt:filmVideoPrompt(s,i)}))));
}

function filmCastDesc(){
  const v=$('film-cast').value;
  if(v.startsWith('kata:')){const c=LIB.characters[+v.slice(5)];return 'Main archetype: '+c.n+' ('+c.a+') — '+c.d}
  return castBase(v,$('film-species').value);
}

function filmFallback(idea,n){
  const beats=['Ouverture : le monde ordinaire','L\'élément déclencheur','Premier obstacle','Le doute','Le grand affrontement','La révélation','Le dernier effort','Le dénouement','L\'épilogue','Écho final','Coda','Générique'];
  return {title:idea.slice(0,60)||'Film sans titre',logline:idea,
    characters:[{name:'Héros',visual:makeCharacter($('film-cast').value.startsWith('kata:')?'free':$('film-cast').value,$('film-species').value,0,'protagonist')},{name:'Rival',visual:makeCharacter($('film-cast').value.startsWith('kata:')?'free':$('film-cast').value,$('film-species').value,3,'antagonist')}],
    scenes:Array.from({length:n},(_,i)=>({title:beats[i]||('Scène '+(i+1)),setting:'a cinematic location fitting the story: '+idea.slice(0,100),action:beats[i]+' — '+idea.slice(0,80),camera:['wide establishing shot','slow dolly-in','tracking shot','close-up','low-angle shot','crane shot'][i%6],characters:[i%3===2?'Rival':'Héros'],dialogue:{speaker:i%3===2?'Rival':'Héros',line_fr:i===0?'Tout a commencé ici.':i===n-1?'Et maintenant, tout recommence.':''}}))};
}

async function runFilm(){
  hideSections('film');['film-chars','film-img','film-vid'].forEach(id=>$(id).innerHTML='');
  const idea=$('film-idea').value.trim();if(!idea)throw new Error('Écrivez l\'idée du film');
  const n=parseInt($('film-scenes').value,10),dur=parseInt($('film-duration').value,10),ratio=$('film-ratio').value;
  FILM.palette=paletteById($('film-palette').value);
  const photos=FILM.photos.get();
  let photoDesc='';
  if(photos[0]){setStatus('Analyse de la photo de référence…');try{photoDesc=await describeSubject(photos[0])}catch(e){if(isStop(e))throw e;debugLog('warn','VISION',e.message)}}
  setStatus('Écriture du scénario…');journalLog('Écriture du scénario ('+n+' scènes)…','script');
  const style=styleBlockFromSelect('film-style','film-style2','film-combo');
  const sys='Tu es un scénariste et réalisateur. Tu écris des scénarios visuels courts, cohérents, sans violence graphique ni contenu sexuel. Tu réponds en JSON strict.';
  const user=['Idée : '+idea,'Genre : '+$('film-genre').value,$('film-tone').value?'Ton : '+$('film-tone').value:'','Structure : '+($('film-structure').value||'3 actes'),
    'Distribution : '+filmCastDesc(),photoDesc?'Le personnage principal ressemble à : '+photoDesc:'',style?'Univers visuel : '+style.split('\n')[0]:'',
    'Écris '+n+' scènes de '+dur+' secondes chacune.',
    'Réponds : {"title":"titre français","logline":"une phrase","characters":[{"name":"...","visual":"English visual description, consistent outfit and colors"}],"scenes":[{"title":"titre court FR","setting":"English location","action":"English visual action for a '+dur+'-second shot","camera":"English camera move","characters":["name"],"dialogue":{"speaker":"name","line_fr":"réplique française courte ou chaîne vide"}}]}',
    'Maximum 3 personnages. Les descriptions "visual" doivent rester identiques d\'une scène à l\'autre.'].filter(Boolean).join('\n');
  const sc=await llmJson(sys,user,'Scénario',()=>filmFallback(idea,n),7000);
  if(!Array.isArray(sc.scenes)||!sc.scenes.length)Object.assign(sc,filmFallback(idea,n));
  sc.scenes=sc.scenes.slice(0,n);sc.characters=(sc.characters||[]).slice(0,3);
  if(!sc.characters.length)sc.characters=filmFallback(idea,n).characters;
  FILM.script=sc;
  $('film-script').innerHTML=scriptHtml(sc.title,sc.logline,['🎨 '+(style.split('\n')[0]||'Style libre'),'🌈 Palette : '+(FILM.palette?FILM.palette.n:'aucune'),'🎭 '+sc.characters.map(c=>c.name).join(', ')],
    sc.scenes.map((s,i)=>({head:'Scène '+(i+1)+' · '+(s.title||''),lines:[{k:'Lieu',v:s.setting||''},{k:'Action',v:s.action||''},{k:'Caméra',v:s.camera||''},s.dialogue&&s.dialogue.line_fr?{k:'🔊 Voix',v:(s.dialogue.speaker||'')+' — « '+s.dialogue.line_fr+' »',cls:'sc-dialogue'}:null].filter(Boolean)})));
  $('film-script-badge').textContent=sc.scenes.length+' scènes';showSection('film-sec-script');
  // Fiches personnages (références de cohérence)
  setStatus('Fiches personnages…');showSection('film-sec-chars');
  const common=filmCommonStyle();
  const charJobs=sc.characters.map((c,i)=>({title:'🎭 '+c.name,caption:c.visual,ratio:'3:4',status:'pending',refs:(i===0&&photos[0])?[photos[0]]:null,
    prompt:['CHARACTER REFERENCE SHEET — full body, neutral pose, plain light background.',common,'CHARACTER: '+c.name+' — '+c.visual,(i===0&&photos[0])?'Keep the same face and features as the reference photo.':'','No text.'].filter(Boolean).join('\n')}));
  FILM.charGrid=new Grid('film-chars');FILM.charGrid.set(charJobs);
  await runImageJobs(charJobs,FILM.charGrid);
  if(state.stopRequested)throw stopError();
  // Images clés
  setStatus('Images clés des scènes…');showSection('film-sec-img');
  const refFor=s=>{const names=(s.characters||[]).map(x=>String(x).toLowerCase());const r=[];sc.characters.forEach((c,i)=>{if(charJobs[i].status==='done'&&(names.includes(c.name.toLowerCase())||!names.length))r.push(charJobs[i].url)});if(photos[1])r.push(photos[1]);return r.slice(0,3)};
  const jobs=sc.scenes.map((s,i)=>({title:(i+1)+' · '+(s.title||'Scène'),caption:(s.dialogue&&s.dialogue.line_fr)||s.action,ratio,status:'pending',selectable:true,checked:true,regen:true,refs:refFor(s),prompt:filmImagePrompt(s)}));
  FILM.imgGrid=new Grid('film-img',{onChange:()=>{const k=FILM.imgGrid.items.filter(x=>x.status==='done'&&x.checked!==false).length;$('film-img-badge').textContent=k+' gardée(s)';$('film-ok-img').textContent='🎬 Tourner '+k+' scène(s)'}});
  jobs.forEach(j=>j.onRetry=job=>runExclusive('film',()=>runOneImage(job,FILM.imgGrid)));
  FILM.imgGrid.set(jobs);
  await runImageJobs(jobs,FILM.imgGrid);
  if(state.stopRequested)throw stopError();
  setStatus(null);
  await waitForUser('film-wait-img','film-ok-img','film-auto');
  // Vidéos (enchaînement keyframe : last_frame = image de la scène suivante)
  showSection('film-sec-vid');
  const chain=$('film-chain').checked;
  const kept=jobs.map((j,i)=>({j,i})).filter(x=>x.j.status==='done'&&x.j.checked!==false);
  const vjobs=kept.map((x,k)=>({title:(x.i+1)+' · '+(sc.scenes[x.i].title||''),sceneIndex:x.i,imageUrl:x.j.url,lastFrame:chain&&kept[k+1]?kept[k+1].j.url:null,prompt:filmVideoPrompt(sc.scenes[x.i],x.i),seconds:dur,ratio,status:'pending'}));
  FILM.vidGrid=new Grid('film-vid',{onChange:()=>$('film-vid-badge').textContent=FILM.vidGrid.items.filter(x=>x.status==='done').length+'/'+FILM.vidGrid.items.length});
  vjobs.forEach(j=>j.onRetry=job=>runExclusive('film',()=>runOneVideo(job,FILM.vidGrid,0)));
  FILM.vidGrid.set(vjobs);
  await runVideoJobs(vjobs,FILM.vidGrid);
  showSection('film-sec-play');saveLastProject(filmProject());
}
function filmCommonStyle(){
  return [styleBlockFromSelect('film-style','film-style2','film-combo')||'cinematic film look',paletteText(FILM.palette),'Cast: '+filmCastDesc(),'Genre: '+$('film-genre').value].filter(Boolean).join('\n');
}
function filmImagePrompt(s){
  const sc=FILM.script;const chars=(s.characters||[]).map(n=>{const c=sc.characters.find(x=>x.name.toLowerCase()===String(n).toLowerCase());return c?c.name+' — '+c.visual:''}).filter(Boolean);
  return ['CINEMATIC KEYFRAME, '+$('film-ratio').value+'.',filmCommonStyle(),'SETTING: '+(s.setting||''),'ACTION: '+(s.action||''),'CAMERA: '+(s.camera||''),chars.length?'CHARACTERS (keep identical to the reference sheets): '+chars.join(' | '):'','No text, no subtitles, no watermark.'].filter(Boolean).join('\n');
}
function filmVideoPrompt(s,i){
  const line=s.dialogue&&s.dialogue.line_fr;
  return ['FILM SCENE '+(i+1)+' — '+$('film-duration').value+' seconds — '+$('film-ratio').value+'.',filmCommonStyle(),'SETTING: '+(s.setting||''),'ACTION: '+(s.action||''),'CAMERA: '+(s.camera||''),'MOTION INTENSITY: '+(LIB.intensity[$('film-intensity').value]||''),
    line?'SPOKEN LINE (French, by '+(s.dialogue.speaker||'the character')+'): "'+line+'"':'','Keep characters identical to the first frame. No on-screen text.'].filter(Boolean).join('\n');
}
function filmClips(){
  if(!FILM.script)return [];
  const dur=parseInt($('film-duration').value,10);const names=FILM.script.characters.map(c=>c.name);
  return FILM.script.scenes.map((s,i)=>{const v=FILM.vidGrid&&FILM.vidGrid.items.find(x=>x.sceneIndex===i&&x.status==='done');const im=FILM.imgGrid&&FILM.imgGrid.items[i];
    const sp=s.dialogue&&s.dialogue.speaker;return {url:v?v.url:(im&&im.status==='done'?im.url:null),kind:v?'video':'image',speaker:sp||'',line:(s.dialogue&&s.dialogue.line_fr)||'',voice:Math.max(0,names.indexOf(sp))+1,seconds:dur}});
}
function filmProject(){return {type:'film',version:STUDIO_VERSION,date:new Date().toISOString(),script:FILM.script,characters:FILM.charGrid&&FILM.charGrid.items.map(x=>({title:x.title,url:x.url})),images:FILM.imgGrid&&FILM.imgGrid.items.map(x=>({title:x.title,url:x.url,prompt:x.prompt})),videos:FILM.vidGrid&&FILM.vidGrid.items.map(x=>({title:x.title,url:x.url,prompt:x.prompt}))}}
