// ══════════════════════════════════════════════════════════════════
// SOCLE COMMUN — ajouts (vision, fichiers, grilles, files d'attente, lecteur, exports)
// ══════════════════════════════════════════════════════════════════
function $(id){return document.getElementById(id)}
function pick(arr){return arr[Math.floor(Math.random()*arr.length)]}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function stopError(){return new Error('Arrêt demandé')}
function isStop(e){return e&&e.message==='Arrêt demandé'}

// ── Mesure des temps (cache de timing) ──
function recordTiming(kind,ms){
  const t=state.timings[kind]||(state.timings[kind]=[]);
  t.push(Math.round(ms));if(t.length>40)t.shift();
  try{localStorage.setItem(TIMING_STORAGE,JSON.stringify(state.timings))}catch(e){}
}
function avgTiming(kind){const t=state.timings[kind]||[];return t.length?Math.round(t.reduce((a,b)=>a+b,0)/t.length):0}
function loadTimings(){try{const t=JSON.parse(localStorage.getItem(TIMING_STORAGE)||'null');if(t&&typeof t==='object')state.timings=Object.assign({image:[],video:[],text:[]},t)}catch(e){}}

// ── Journal des médias ──
function logMedia(kind,url,label){
  if(!url)return;
  state.media.push({kind,url,label:label||'',t:new Date().toISOString()});
  if(state.media.length>600)state.media.shift();
  if(typeof renderMediaLog==='function')renderMediaLog();
}
function logPrompt(kind,label,prompt){state.lastPrompts.push({kind,label,prompt,t:nowTime()});if(state.lastPrompts.length>60)state.lastPrompts.shift()}

// ── Fichiers → data URL JPEG compressée (repris de Style Studio 618dc3) ──
function fileToDataUrl(file,maxSide){
  maxSide=maxSide||1280;
  return new Promise((resolve,reject)=>{
    if(!file||!file.type||!file.type.startsWith('image/'))return reject(new Error('Pas une image'));
    if(file.size>15*1024*1024)return reject(new Error('Image trop lourde (15 Mo max)'));
    const fr=new FileReader();
    fr.onerror=()=>reject(new Error('Lecture impossible'));
    fr.onload=()=>{
      const img=new Image();
      img.onload=()=>{
        const sc=Math.min(1,maxSide/Math.max(img.width,img.height));
        const w=Math.round(img.width*sc),h=Math.round(img.height*sc);
        const c=document.createElement('canvas');c.width=w;c.height=h;
        c.getContext('2d').drawImage(img,0,0,w,h);
        resolve(c.toDataURL('image/jpeg',0.88));
      };
      img.onerror=()=>resolve(fr.result);
      img.src=fr.result;
    };
    fr.readAsDataURL(file);
  });
}

// Zone de dépôt de photos réutilisable → retourne un objet {get():[dataUrl], clear()}
function makePhotoDrop(containerId,max,label){
  const box=$(containerId);
  const photos=[];
  box.innerHTML='<label class="drop"><input type="file" accept="image/*" multiple hidden><span>📷 '+esc(label||'Ajouter des photos')+' <small>(max '+max+', glisser-déposer accepté)</small></span></label><div class="thumbs"></div>';
  const input=box.querySelector('input'),thumbs=box.querySelector('.thumbs'),drop=box.querySelector('.drop');
  const render=()=>{thumbs.innerHTML='';photos.forEach((p,i)=>{const d=document.createElement('div');d.className='thumb';d.innerHTML='<img alt="Photo '+(i+1)+'"><button type="button" title="Retirer" aria-label="Retirer la photo">×</button>';d.querySelector('img').src=p;d.querySelector('button').onclick=()=>{photos.splice(i,1);render()};thumbs.appendChild(d)})};
  const add=async files=>{for(const f of files){if(photos.length>=max){showToast('Maximum '+max+' photo(s)','warn');break}try{photos.push(await fileToDataUrl(f))}catch(e){showToast(e.message,'warn')}}render()};
  input.addEventListener('change',e=>{add([...e.target.files]);input.value=''});
  drop.addEventListener('dragover',e=>{e.preventDefault();drop.classList.add('over')});
  drop.addEventListener('dragleave',()=>drop.classList.remove('over'));
  drop.addEventListener('drop',e=>{e.preventDefault();drop.classList.remove('over');add([...e.dataTransfer.files])});
  return {get:()=>photos.slice(),set:(arr)=>{photos.length=0;arr.slice(0,max).forEach(x=>photos.push(x));render()},clear:()=>{photos.length=0;render()}};
}

// ── Vision : analyse d'image (protocole Style Studio) ──
async function analyzeImage(dataUrl,instruction,label){
  const body={
    model:TEXT_MODELS[state.textModelIdx]||TEXT_MODELS[0],
    messages:[
      {role:'system',content:'You are a precise visual analyst. Return only valid JSON, no markdown.'},
      {role:'user',content:[{type:'text',text:instruction},{type:'image_url',image_url:{url:dataUrl}}]}
    ],
    temperature:0.4,max_tokens:1800,response_format:{type:'json_object'}
  };
  const t0=Date.now();
  const res=await apiFetch(API_BASE+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},label||'Vision',4);
  const data=await res.json();
  recordTiming('text',Date.now()-t0);
  const msg=data.choices&&data.choices[0]&&data.choices[0].message;
  const content=(msg&&(msg.content||msg.reasoning_content))||'';
  return extractJson(content)||{raw:content};
}
// Anti-fuite de style : la référence n'est JAMAIS envoyée au modèle de transformation,
// seule son analyse textuelle est injectée dans le prompt.
async function analyzeStyleReference(dataUrl){
  const j=await analyzeImage(dataUrl,'Analyze ONLY the visual STYLE of this image (medium, technique, line, color palette, lighting, texture, composition, mood). Do NOT identify or describe its subject or any person. Return JSON {"style_name":"...","style_prompt":"one dense English paragraph usable as an image-generation style instruction","palette":["#hex",...]}','Analyse de style');
  return {name:j.style_name||'Style de référence',prompt:j.style_prompt||j.raw||'',palette:j.palette||[]};
}
async function describeSubject(dataUrl){
  const j=await analyzeImage(dataUrl,'Describe the main subject of this photo for faithful re-creation: if a person, describe apparent age range, hair, clothing, build and pose WITHOUT guessing identity or naming anyone; if an object or place, describe it precisely. Return JSON {"subject":"one English sentence","details":"short English paragraph"}','Analyse du sujet');
  return ((j.subject||'')+' '+(j.details||'')).trim()||j.raw||'';
}

// LLM → JSON avec 2 essais puis repli programmatique (fallback)
async function llmJson(system,user,label,fallbackFn,maxTokens){
  for(let attempt=1;attempt<=2;attempt++){
    if(state.stopRequested)throw stopError();
    try{
      const t0=Date.now();
      const content=await callChatCompletion(system,user,label+(attempt>1?' (essai 2)':''),maxTokens||6000,0.7);
      recordTiming('text',Date.now()-t0);
      const j=extractJson(content);
      if(j)return j;
      debugLog('warn',label,'JSON illisible (essai '+attempt+')');
    }catch(e){if(isStop(e)||e.status===401||e.status===403)throw e;debugLog('warn',label,e.message)}
  }
  journalLog(label+' : IA indisponible — scénario de secours construit automatiquement.','warn');
  return fallbackFn();
}

// ── Attente d'une validation utilisateur (sélection, images) ──
function waitForUser(boxId,btnId,autoCheckboxId){
  const auto=autoCheckboxId&&$(autoCheckboxId)&&$(autoCheckboxId).checked;
  if(auto)return Promise.resolve();
  const box=$(boxId);box.classList.remove('hidden');
  return new Promise((resolve,reject)=>{
    const btn=$(btnId);
    const onClick=()=>{cleanup();resolve()};
    const cleanup=()=>{btn.removeEventListener('click',onClick);box.classList.add('hidden');state.waiter=null};
    btn.addEventListener('click',onClick);
    state.waiter={reject:e=>{cleanup();reject(e)}};
  });
}

// ── Grille de cartes incrémentale (pas de clignotement des <video>/<img>) ──
class Grid{
  constructor(containerId,opts){this.el=$(containerId);this.items=[];this.opts=opts||{};}
  set(items){this.items=items;this.render()}
  render(){
    const el=this.el;if(!el)return;
    while(el.children.length>this.items.length)el.removeChild(el.lastChild);
    for(let i=el.children.length;i<this.items.length;i++){
      const c=document.createElement('div');c.className='scene-card';
      c.innerHTML='<div class="scene-card-header"><span class="scene-card-title"></span><span class="scene-card-status"></span></div><div class="scene-card-body"></div><div class="card-actions"></div>';
      el.appendChild(c);
    }
    this.items.forEach((it,i)=>{
      const c=el.children[i];
      c.querySelector('.scene-card-title').textContent=it.title||('#'+(i+1));
      const st=c.querySelector('.scene-card-status'),body=c.querySelector('.scene-card-body'),act=c.querySelector('.card-actions');
      const cls='scene-card '+(it.status==='done'?(it.checked===false?'unchecked':'done'):it.status==='error'?'error':(it.status==='loading'||it.status==='pending')?'generating':'');
      if(c.className!==cls)c.className=cls;
      if(it.status==='done'&&it.url){
        st.innerHTML='<span style="color:var(--ok)">✓</span>';
        if(c.dataset.url!==it.url){
          body.innerHTML='';
          if(it.kind==='video'){const v=document.createElement('video');v.src=it.url;v.controls=true;v.preload='metadata';v.setAttribute('playsinline','');body.appendChild(v)}
          else{const im=document.createElement('img');im.src=it.url;im.alt=it.title||'Image';im.loading='lazy';body.appendChild(im)}
          if(it.caption){const cp=document.createElement('div');cp.className='card-caption';cp.textContent=it.caption;body.appendChild(cp)}
          c.dataset.url=it.url;c.dataset.state='';
        }
      }else if(it.status==='error'||it.status==='stopped'){
        const key=it.status+'|'+(it.error||'');
        st.innerHTML=it.status==='error'?'<span style="color:var(--err)">✕</span>':'<span style="color:var(--warn)">⏹</span>';
        if(c.dataset.state!==key){body.innerHTML='<div class="scene-placeholder" style="color:var(--'+(it.status==='error'?'err':'warn')+')">'+esc(it.status==='error'?('Erreur : '+(it.error||'inconnue')):'Arrêté')+'</div>';c.dataset.state=key;c.dataset.url=''}
      }else{
        st.innerHTML='<span class="spinner-mini"></span>';
        const txt=it.progress||(it.status==='loading'?'Création…':'En attente…');
        const sp=body.querySelector('.scene-placeholder span');
        if(sp&&!c.dataset.state&&!c.dataset.url)sp.textContent=txt;
        else{body.innerHTML='<div class="scene-placeholder"><div class="spinner-mini"></div><span>'+esc(txt)+'</span></div>';c.dataset.state='';c.dataset.url=''}
      }
      // actions
      const acts=[];
      if(it.selectable&&it.status==='done')acts.push('<label class="keep"><input type="checkbox" data-a="check"'+(it.checked!==false?' checked':'')+'> Garder</label>');
      if(it.status==='done'&&it.url)acts.push('<a class="mini-btn" href="'+esc(it.url)+'" target="_blank" rel="noopener noreferrer" download>⬇</a>');
      if(it.prompt)acts.push('<button type="button" class="mini-btn" data-a="copy" title="Copier le prompt (Google Flow, etc.)">📋</button>');
      if(it.onRetry&&(it.status==='error'||it.status==='stopped'||(it.status==='done'&&it.regen))&&!state.isRunning)acts.push('<button type="button" class="mini-btn" data-a="retry">🔄</button>');
      const html=acts.join('');
      if(act.dataset.html!==html){
        act.innerHTML=html;act.dataset.html=html;
        const cb=act.querySelector('[data-a=check]');if(cb)cb.onchange=e=>{it.checked=e.target.checked;this.render();if(this.opts.onChange)this.opts.onChange()};
        const cp=act.querySelector('[data-a=copy]');if(cp)cp.onclick=()=>copyText(it.prompt);
        const rt=act.querySelector('[data-a=retry]');if(rt)rt.onclick=()=>it.onRetry(it);
      }
    });
    if(this.opts.onChange)this.opts.onChange();
  }
}

function copyText(text){
  const done=ok=>showToast(ok?'Copié':'Copie impossible',ok?'success':'error');
  try{if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(text).then(()=>done(true)).catch(()=>legacyCopy(text,done));return}}catch(e){}
  legacyCopy(text,done);
}

// ── Lot d'images (3 en parallèle, 3,4 s entre deux départs) ──
async function runImageJobs(jobs,grid){
  const q=createRateLimitedQueue(IMAGE_PARALLEL,IMAGE_INTERVAL_MS);
  await Promise.allSettled(jobs.map(job=>q.add(()=>runOneImage(job,grid))));
}
async function runOneImage(job,grid){
  if(state.stopRequested){job.status='stopped';grid&&grid.render();return}
  job.status='loading';job.error=null;grid&&grid.render();
  logPrompt('image',job.title,job.prompt);
  const t0=Date.now();
  try{
    job.url=await generateImage(job.prompt,{refs:job.refs,ratio:job.ratio,label:job.title});
    job.status='done';recordTiming('image',Date.now()-t0);logMedia('image',job.url,job.title);
  }catch(e){
    if(isStop(e)){job.status='stopped'}else{job.status='error';job.error=e.message.slice(0,140);debugLog('error','IMAGE',job.title+' : '+e.message)}
  }
  grid&&grid.render();
}

// ── Lot de vidéos : 1 worker par clé, 1 création / clé / 75 s, suivi avec la clé créatrice ──
async function runVideoJobs(jobs,grid){
  const workers=Math.max(1,Math.min(state.keyPool.filter(k=>k.active).length,jobs.length));
  journalLog(workers+' worker(s) vidéo pour '+jobs.length+' séquence(s) — 1 création par clé toutes les '+Math.round(VIDEO_INTERVAL_PER_KEY_MS/1000)+' s.','video');
  const queue=jobs.slice();
  await Promise.all(Array.from({length:workers},(_,w)=>(async()=>{while(queue.length&&!state.stopRequested)await runOneVideo(queue.shift(),grid,w)})()));
  jobs.forEach(j=>{if(j.status==='pending'||j.status==='loading'){j.status='stopped'}});
  grid&&grid.render();
}
async function runOneVideo(job,grid,w){
  if(state.stopRequested)return;
  job.kind='video';job.status='loading';job.error=null;job.progress='En file…';grid&&grid.render();
  logPrompt('video',job.title,job.prompt);
  const t0=Date.now();
  try{
    let task=null;
    for(let k=0;k<3&&!task;k++){
      const key=await acquireVideoKey(sec=>{job.progress='Créneau clé dans '+sec+' s';grid&&grid.render()});
      job.progress='Création de la tâche…';grid&&grid.render();
      try{task=await createVideoTask(job.prompt,job.imageUrl,key,{seconds:job.seconds,lastFrame:job.lastFrame,ratio:job.ratio})}
      catch(e){if((e.status===401||e.status===403)&&state.keyPool.some(x=>x.active&&x!==key))continue;throw e}
    }
    if(!task)throw new Error('Aucune clé n\'a accepté la création');
    journalLog('Worker '+((w||0)+1)+' → '+job.title+' : tâche créée.','video');
    job.url=await pollVideo(task,p=>{job.progress=p;grid&&grid.render()});
    job.status='done';recordTiming('video',Date.now()-t0);logMedia('video',job.url,job.title);
    journalLog(job.title+' : vidéo prête.','success');
  }catch(e){
    if(isStop(e)){job.status='stopped'}else{job.status='error';job.error=e.message.slice(0,160);journalLog(job.title+' : échec — '+e.message,'error')}
  }
  grid&&grid.render();
}

// ── Exécution exclusive d'une tâche longue (un seul pipeline à la fois) ──
async function runExclusive(mode,fn){
  if(state.isRunning){showToast('Une production est déjà en cours','warn');return}
  if(!hasActiveKey()){showToast('Ajoutez au moins une clé API Agnes','error');$('api-keys-input').focus();return}
  state.isRunning=true;state.stopRequested=false;state.runningMode=mode;state.workingPollUrlBuilder=null;
  updateButtons();await ensureWakeLock();
  try{await fn()}
  catch(e){
    if(isStop(e)){journalLog('Arrêt demandé par l\'utilisateur.','warn')}
    else{journalLog('Erreur : '+e.message,'error');debugLog('error',mode,e.message);showToast('Erreur : '+e.message.slice(0,80),'error',4000)}
  }
  state.isRunning=false;state.stopRequested=false;state.runningMode=null;
  setStatus(null);await releaseWakeLock();updateButtons();
  document.querySelectorAll('.wait-box').forEach(b=>b.classList.add('hidden'));
  if(typeof window.__afterRun==='function')window.__afterRun();
}
function requestStop(){
  if(!state.isRunning)return;
  state.stopRequested=true;stopTTS();
  if(state.waiter)state.waiter.reject(stopError());
  journalLog('Arrêt demandé — je termine proprement…','warn');setStatus('Arrêt en cours…');
}

// ── Anti-veille ──
let wakeLock=null;
async function ensureWakeLock(){
  if(!$('wake-toggle')||!$('wake-toggle').checked||!state.isRunning)return;
  try{if('wakeLock' in navigator&&(!wakeLock||wakeLock.released)){wakeLock=await navigator.wakeLock.request('screen')}}catch(e){debugLog('warn','WAKE','Wake Lock indisponible : '+e.message)}
}
async function releaseWakeLock(){try{if(wakeLock&&!wakeLock.released)await wakeLock.release()}catch(e){}wakeLock=null}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')ensureWakeLock()});

// ── Voix françaises (une voix par personnage) ──
let frVoices=[];
function initTTS(){
  if(!('speechSynthesis' in window))return;
  const up=()=>{const all=window.speechSynthesis.getVoices()||[];frVoices=all.filter(v=>v.lang&&v.lang.toLowerCase().startsWith('fr'));
    const good=/premium|enhanced|amelie|thomas|audrey|marie|google/i;frVoices.sort((a,b)=>(good.test(b.name)?1:0)-(good.test(a.name)?1:0))};
  up();window.speechSynthesis.onvoiceschanged=up;
}
function speakFR(text,voiceIdx,rate){
  if(!state.voiceEnabled||!('speechSynthesis' in window)||!text)return;
  try{
    window.speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang='fr-FR';u.rate=rate||1.0;u.volume=1;
    const n=voiceIdx||0;
    if(frVoices.length)u.voice=frVoices[n%frVoices.length];
    u.pitch=[1,0.92,1.08,0.98,1.15,0.88,1.04][n%7];
    window.speechSynthesis.speak(u);
  }catch(e){debugLog('warn','TTS',e.message)}
}
function stopTTS(){try{if('speechSynthesis' in window)window.speechSynthesis.cancel()}catch(e){}}

// ── Lecteur Canvas plein écran : clips [{url,kind,speaker,tag,line,voice,seconds}] ──
async function playSequence(clips,opts){
  opts=opts||{};
  clips=clips.filter(c=>c.url);
  if(!clips.length){showToast('Rien à diffuser','error');return}
  if(state.isPlayingFilm)return;
  state.isPlayingFilm=true;updateButtons();
  const overlay=$('player-overlay'),canvas=$('player-canvas'),hint=$('player-hint-overlay');
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.round(innerWidth*dpr);canvas.height=Math.round(innerHeight*dpr);
  canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';
  const ctx=canvas.getContext('2d');
  overlay.classList.add('visible');hint.classList.remove('hidden');setTimeout(()=>hint.classList.add('hidden'),3500);
  try{if('speechSynthesis' in window){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}}catch(e){}
  for(const clip of clips){if(!state.isPlayingFilm)break;await playClip(clip,ctx,canvas,dpr,opts)}
  stopFilmPlayback();
}
function playClip(clip,ctx,canvas,dpr,opts){
  return new Promise(resolve=>{
    let done=false,spoken=false,raf=null,t0=performance.now();
    const finish=()=>{if(done)return;done=true;if(raf)cancelAnimationFrame(raf);resolve()};
    const speak=()=>{if(spoken)return;spoken=true;if(clip.line)speakFR(clip.line,clip.voice||0,opts.rate)};
    const isVideo=clip.kind!=='image';
    const media=isVideo?document.createElement('video'):new Image();
    const font=(w,s)=>w+' '+s+'px -apple-system,BlinkMacSystemFont,Helvetica,Arial';
    const wrap=(text,maxW,maxLines)=>{const words=String(text).split(/\s+/);const lines=[];let cur='';for(const w of words){const t=cur?cur+' '+w:w;if(ctx.measureText(t).width>maxW&&cur){lines.push(cur);cur=w}else cur=t}if(cur)lines.push(cur);if(lines.length>maxLines){lines.length=maxLines;lines[maxLines-1]+='…'}return lines};
    const dur=()=>isVideo?(media.duration||clip.seconds||8):(clip.seconds||5);
    const cur=()=>isVideo?(media.currentTime||0):(performance.now()-t0)/1000;
    const draw=()=>{
      const W=canvas.width,H=canvas.height;
      ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
      const vw=isVideo?(media.videoWidth||720):(media.naturalWidth||720),vh=isVideo?(media.videoHeight||1280):(media.naturalHeight||1280);
      const ar=vw/vh,car=W/H;let dw,dh,dx,dy;
      if(ar>car){dw=W;dh=W/ar;dx=0;dy=(H-dh)/2}else{dh=H;dw=H*ar;dx=(W-dw)/2;dy=0}
      if(!isVideo){const k=1+0.06*Math.min(1,cur()/dur());const cx=dx+dw/2,cy=dy+dh/2;dw*=k;dh*=k;dx=cx-dw/2;dy=cy-dh/2}
      try{ctx.drawImage(media,dx,dy,dw,dh)}catch(e){}
      ctx.save();
      const tag=Math.round(Math.min(12*dpr,H*0.016));ctx.font=font('700',tag);ctx.textBaseline='top';
      const lbl='GÉNÉRÉ PAR IA',lw=ctx.measureText(lbl).width;
      ctx.fillStyle='rgba(10,10,18,.6)';ctx.fillRect(W-lw-tag*2.2,tag*1.2,lw+tag*1.4,tag*1.8);
      ctx.fillStyle='rgba(245,240,225,.85)';ctx.fillText(lbl,W-lw-tag*1.5,tag*1.6);
      const t=cur(),d=dur();let a=1;if(t<0.4)a=t/0.4;else if(d-t<0.5)a=Math.max(0,(d-t)/0.5);
      if((clip.line||clip.speaker)&&a>0&&!opts.noBand){
        ctx.globalAlpha=a;
        const pad=Math.round(Math.min(30*dpr,W*0.03)),ns=Math.round(Math.min(15*dpr,H*0.02)),ts=Math.round(Math.min(21*dpr,H*0.026));
        const bx=pad,bw=W-pad*2,inner=bw-ns*2.4;
        ctx.font=font('500',ts);const lines=wrap(clip.line||'',inner,3);
        const bh=Math.round(ns*2.6+lines.length*ts*1.3+ns),by=H-bh-pad;
        const g=ctx.createLinearGradient(bx,by,bx,by+bh);g.addColorStop(0,'rgba(10,10,18,0)');g.addColorStop(.25,'rgba(10,10,18,.85)');g.addColorStop(1,'rgba(10,10,18,.95)');
        ctx.fillStyle=g;ctx.fillRect(bx,by,bw,bh);
        ctx.fillStyle='#e5c15a';ctx.fillRect(bx,by+ns,Math.round(5*dpr),bh-ns*1.6);
        const x=bx+ns*1.2;let y=by+ns*1.1;
        ctx.font=font('700',ns);ctx.fillStyle='#e5c15a';const sp=(clip.speaker||'').toUpperCase();ctx.fillText(sp,x,y);
        if(clip.tag){const sw=ctx.measureText(sp+'   ').width;const tg=clip.tag.toUpperCase(),tw=ctx.measureText(tg).width;ctx.strokeStyle='rgba(229,193,90,.7)';ctx.lineWidth=Math.max(1,dpr);ctx.strokeRect(x+sw-ns*.3,y-ns*.25,tw+ns*.6,ns*1.5);ctx.fillStyle='#f5f0e1';ctx.fillText(tg,x+sw,y)}
        y+=ns*1.7;ctx.font=font('500',ts);ctx.fillStyle='#f5f0e1';lines.forEach(l=>{ctx.fillText(l,x,y);y+=ts*1.3});
      }
      ctx.restore();
    };
    const loop=()=>{
      if(!state.isPlayingFilm){finish();return}
      if(isVideo&&(media.paused||media.ended)){finish();return}
      if(!isVideo&&cur()>=dur()){finish();return}
      draw();raf=requestAnimationFrame(loop);state.playRAF=raf;
    };
    const guard=setTimeout(speak,1500);
    if(isVideo){
      media.src=clip.url;media.playsInline=true;media.muted=true;
      media.onloadedmetadata=()=>{clearTimeout(guard);speak();media.play().then(loop).catch(()=>finish())};
      media.onended=finish;media.onerror=()=>{clearTimeout(guard);finish()};media.load();
    }else{
      media.onload=()=>{clearTimeout(guard);speak();t0=performance.now();loop()};
      media.onerror=()=>{clearTimeout(guard);finish()};media.src=clip.url;
    }
  });
}
function stopFilmPlayback(){
  state.isPlayingFilm=false;
  if(state.playRAF)cancelAnimationFrame(state.playRAF);state.playRAF=null;
  stopTTS();$('player-overlay').classList.remove('visible');updateButtons();
}

// ── Exports ──
function downloadText(name,text,mime){
  const b=new Blob([text],{type:(mime||'text/plain')+';charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
function srtTime(s){const ms=Math.round(s*1000);const h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000),se=Math.floor(ms%60000/1000),r=ms%1000;const p=(n,l)=>String(n).padStart(l||2,'0');return p(h)+':'+p(m)+':'+p(se)+','+p(r,3)}
function buildSrt(clips){let t=0,i=1,out='';clips.forEach(c=>{const d=c.seconds||8;if(c.line){out+=(i++)+'\n'+srtTime(t+0.2)+' --> '+srtTime(t+d-0.2)+'\n'+(c.speaker?c.speaker+' : ':'')+c.line+'\n\n'}t+=d});return out}
function exportBundle(name,project){
  // Projet complet : scénario, prompts, URLs (aucune clé API n'est exportée)
  downloadText(name+'.json',JSON.stringify(project,null,2),'application/json');
}
function saveLastProject(project){try{localStorage.setItem(PROJECT_STORAGE,JSON.stringify(project).slice(0,2000000))}catch(e){debugLog('warn','SAUVEGARDE','Projet trop gros pour le stockage local')}}

// ── Bibliothèque de styles : recherche par mots-clés ──
function libStyleById(id){return LIB.styles.find(s=>s.id===id)}
function matchStylesInText(text,limit){
  const T=' '+String(text).toLowerCase()+' ';
  const found=[];
  for(const s of LIB.styles){
    const base=s.n.toLowerCase().replace(/\s*\(.*?\)\s*/g,'').replace(/^schiele — /,'').trim();
    if(base.length<4)continue;
    const last=base.split(/\s+/).pop();
    if(T.includes(base)||(last.length>=5&&new RegExp('[^a-zà-ÿ]'+last.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[^a-zà-ÿ]').test(T)))found.push(s);
    if(found.length>=(limit||4))break;
  }
  return found;
}
function styleOptionsHtml(selectedId,withNone){
  const groups={};LIB.styles.forEach(s=>{(groups[s.g]=groups[s.g]||[]).push(s)});
  let h=withNone?'<option value="">— Aucun / libre —</option>':'';
  Object.keys(groups).sort().forEach(g=>{h+='<optgroup label="'+esc(g)+'">'+groups[g].map(s=>'<option value="'+s.id+'"'+(s.id===selectedId?' selected':'')+'>'+esc(s.n)+'</option>').join('')+'</optgroup>'});
  return h;
}
function paletteOptionsHtml(){return '<option value="">🎲 Au hasard</option><option value="none">Aucune palette imposée</option>'+LIB.palettes.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.n)+'</option>').join('')}
function paletteById(id){if(id==='none')return null;return LIB.palettes.find(p=>p.id===id)||pick(LIB.palettes)}
function paletteText(p){return p?('COLOR PALETTE (strict) : '+p.n+' → '+p.c.join(', ')+(p.full?' — '+p.full:'')):''}
