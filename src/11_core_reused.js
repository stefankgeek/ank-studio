
// ══════════════════════════════════════════════════════════════════
// UTILS (repris de Cinéma Studio)
// ══════════════════════════════════════════════════════════════════
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function sleep(ms){return new Promise(r=>setTimeout(r,ms))}
function setStatus(text){const b=document.getElementById('status-bar');const t=document.getElementById('status-text');if(!b||!t)return;if(text){b.classList.add('visible');t.textContent=text}else b.classList.remove('visible')}

let toastTimeout=null;
function showToast(message,type='success',duration=2800){const t=document.getElementById('toast');const i=document.getElementById('toast-icon');const x=document.getElementById('toast-text');if(!t||!i||!x)return;t.classList.remove('visible','success','error','warn');void t.offsetWidth;const icons={success:'✓',error:'✕',warn:'⚠'};i.textContent=icons[type]||'✓';x.textContent=message;t.classList.add(type);requestAnimationFrame(()=>t.classList.add('visible'));if(toastTimeout)clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>t.classList.remove('visible'),duration)}

function nowTime(){return new Date().toLocaleTimeString('fr-FR',{hour12:false})}

// Nettoie un titre brut Google News
function cleanTitle(raw){
  if(!raw)return '';
  let t=String(raw);
  t=t.replace(/&quot;/g,'"')
     .replace(/&#39;/g,"'")
     .replace(/&apos;/g,"'")
     .replace(/&amp;/g,'&')
     .replace(/&lt;/g,'<')
     .replace(/&gt;/g,'>')
     .replace(/&nbsp;/g,' ')
     .replace(/&#x27;/g,"'")
     .replace(/&#x2F;/g,'/')
     .replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(parseInt(n,10)));
  t=t.replace(/\s+-\s+[^\-]{2,60}$/,'');
  t=t.replace(/[\u2018\u2019\u201B\u2032\u02BC]/g,"'")
     .replace(/[\u201C\u201D\u201F\u2033]/g,'"')
     .replace(/\u2013/g,'-')
     .replace(/\u2014/g,'-')
     .replace(/\u2026/g,'...')
     .replace(/[\u200B-\u200D\uFEFF]/g,'')
     .replace(/\u00A0/g,' ')
     .replace(/\u202F/g,' ')
     .replace(/\s+/g,' ')
     .trim();
  return t;
}

function sanitizeForApi(text){
  if(text==null)return '';
  return String(text)
    .replace(/[\u2018\u2019\u201B\u2032\u02BC]/g, "'")
    .replace(/[\u201C\u201D\u201F\u2033]/g, '"')
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, '--')
    .replace(/\u2026/g, '...')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/\u202F/g, ' ');
}

// ══════════════════════════════════════════════════════════════════
// JOURNAL NARRATIF
// ══════════════════════════════════════════════════════════════════
function journalLog(msg, level){
  level = level || 'info';
  const body = document.getElementById('journal-body');
  if(!body) return;
  const icons = { info:'·', highlight:'▶', success:'✅', warn:'⚠️', error:'❌', news:'📡', script:'✍️', video:'🎥', play:'🎬', key:'🔑', voice:'🔊' };
  const icon = icons[level] || '·';
  const entry = document.createElement('div');
  entry.className = 'j-entry ' + level;
  entry.innerHTML = '<span class="j-time">'+esc(nowTime())+'</span><span class="j-icon">'+icon+'</span><span class="j-msg">'+esc(msg)+'</span>';
  body.appendChild(entry);
  body.scrollTop = body.scrollHeight;
  while(body.children.length > DEBUG_MAX) body.removeChild(body.firstChild);
}

// ══════════════════════════════════════════════════════════════════
// DEBUG TECHNIQUE
// ══════════════════════════════════════════════════════════════════
let debugCount=0,debugEntries=[],debugCollapsed=false,currentTab='journal';
function debugLog(level,category,message,data){const body=document.getElementById('tech-body');if(!body)return;const time=nowTime();const entry=document.createElement('div');entry.className='debug-entry '+level;let html='<span class="debug-time">'+time+'</span><span class="debug-cat">['+esc(category)+']</span><span class="debug-msg">'+esc(message)+'</span>';if(data!==undefined&&data!==null){let ds;if(typeof data==='string')ds=data;else{try{ds=JSON.stringify(data,null,2)}catch(e){ds=String(data)}}if(ds.length>3000)ds=ds.slice(0,3000)+'\n…[tronqué]';html+='<pre class="debug-data">'+esc(ds)+'</pre>'}entry.innerHTML=html;body.appendChild(entry);debugEntries.push({time,level,category,message});if(debugEntries.length>DEBUG_MAX)debugEntries.shift();while(body.children.length>DEBUG_MAX)body.removeChild(body.firstChild);body.scrollTop=body.scrollHeight;debugCount++;}
function clearDebug(){const b=document.getElementById('tech-body');const j=document.getElementById('journal-body');if(b)b.innerHTML='';if(j)j.innerHTML='';debugEntries=[];debugCount=0;}
function copyDebug(){const lines=debugEntries.map(e=>e.time+' ['+e.category+'] '+e.message).join('\n');const finish=(ok)=>showToast(ok?'Console copiée':'Copie impossible',ok?'success':'error');try{if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(lines).then(()=>finish(true)).catch(()=>legacyCopy(lines,finish));return}}catch(e){}legacyCopy(lines,finish)}
function legacyCopy(text,cb){const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.focus();ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}document.body.removeChild(ta);cb(ok)}
function toggleDebugCollapse(){const p=document.getElementById('debug-panel');const b=document.getElementById('debug-collapse-btn');if(!p||!b)return;debugCollapsed=!debugCollapsed;p.classList.toggle('collapsed',debugCollapsed);b.textContent=debugCollapsed?'+':'−'}
function switchTab(tab){currentTab=tab;const j=document.getElementById('journal-body');const t=document.getElementById('tech-body');const tj=document.getElementById('tab-journal');const tt=document.getElementById('tab-tech');if(!j||!t)return;if(tab==='journal'){j.classList.remove('hidden');t.classList.add('hidden');tj.classList.add('active');tt.classList.remove('active')}else{t.classList.remove('hidden');j.classList.add('hidden');tt.classList.add('active');tj.classList.remove('active');t.scrollTop=t.scrollHeight}}

// ══════════════════════════════════════════════════════════════════
// AUTO-SCROLL
// ══════════════════════════════════════════════════════════════════
function userIsReadingConsole(){const sy=window.scrollY,vh=window.innerHeight,dh=document.documentElement.scrollHeight;return(sy+vh)>=dh-260}
function scrollToSection(id){if(userIsReadingConsole())return;const el=document.getElementById(id);if(!el||el.classList.contains('hidden'))return;setTimeout(()=>{if(userIsReadingConsole())return;const y=el.getBoundingClientRect().top+window.scrollY-40;window.scrollTo({top:y,behavior:'smooth'})},200)}
function revealSection(id){const el=document.getElementById(id);if(!el)return;el.classList.remove('hidden');el.classList.add('open');scrollToSection(id)}

// ══════════════════════════════════════════════════════════════════
// MULTI-CLÉS API (repris de Cinéma Studio)
// ══════════════════════════════════════════════════════════════════
function getStoredKeys(){
  try{
    const raw=localStorage.getItem(API_KEYS_STORAGE);
    if(!raw)return [];
    const arr=JSON.parse(raw);
    if(!Array.isArray(arr))return [];
    return arr.filter(k=>typeof k==='string'&&k.trim().length>0);
  }catch(e){return []}
}
function setStoredKeys(keys){try{localStorage.setItem(API_KEYS_STORAGE,JSON.stringify(keys))}catch(e){}}
function refreshKeyPool(){
  const stored=getStoredKeys();
  const old=state.keyPool||[];
  state.keyPool=stored.map(k=>{
    const existing=old.find(p=>p.key===k);
    return existing||{key:k,lastUsed:0,cooldownUntil:0,active:true,errorCount:0};
  });
}
function hasActiveKey(){return state.keyPool.some(k=>k.active)}
function getReadyKey(){
  const now=Date.now();
  const active=state.keyPool.filter(k=>k.active);
  if(active.length===0)return {key:null,waitMs:0};
  const ready=active.filter(k=>!k.cooldownUntil||k.cooldownUntil<=now);
  if(ready.length===0){
    const soonest=active.reduce((a,b)=>(a.cooldownUntil||0)<(b.cooldownUntil||0)?a:b);
    return {key:null,waitMs:Math.max(1000,(soonest.cooldownUntil||0)-now)};
  }
  ready.sort((a,b)=>(a.lastUsed||0)-(b.lastUsed||0));
  return {key:ready[0],waitMs:0};
}
async function acquireKey(label){
  while(true){
    if(state.stopRequested)throw new Error('Arrêt demandé');
    const {key,waitMs}=getReadyKey();
    if(key){key.lastUsed=Date.now();return key}
    if(waitMs===0)throw new Error('Aucune clé API active');
    debugLog('warn',label,'Toutes les clés en cooldown — attente '+Math.round(waitMs/1000)+'s');
    setStatus('Toutes les clés en cooldown — attente '+Math.round(waitMs/1000)+'s');
    await sleep(waitMs);
  }
}
function renderKeysStatus(){
  const el=document.getElementById('api-keys-status');
  if(!el)return;
  if(state.keyPool.length===0){el.innerHTML='';return}
  const now=Date.now();
  el.innerHTML=state.keyPool.map((k,i)=>{
    let stateHtml='<span class="key-state">Active</span>';
    if(!k.active)stateHtml='<span class="key-state dead">Inactive</span>';
    else if(k.cooldownUntil>now){
      const sec=Math.ceil((k.cooldownUntil-now)/1000);
      stateHtml='<span class="key-state cool">Cooldown '+sec+'s</span>';
    }
    return '<div class="key-row"><span class="key-id">#'+(i+1)+' · '+esc(k.key.slice(0,8))+'…'+esc(k.key.slice(-4))+'</span>'+stateHtml+'</div>';
  }).join('');
}
function saveKeysFromUI(){
  const input=document.getElementById('api-keys-input');
  if(!input)return;
  const raw=input.value||'';
  const keys=raw.split(/\r?\n/).map(l=>l.trim()).filter(l=>l.length>0);
  const valid=keys.filter(k=>k.startsWith('sk-'));
  const invalid=keys.filter(k=>!k.startsWith('sk-'));
  if(invalid.length>0){
    if(!confirm(invalid.length+' clé(s) ne commencent pas par "sk-". Les ignorer ?'))return;
  }
  setStoredKeys(valid);
  refreshKeyPool();
  updateApiPanel();
  renderKeysStatus();
  if(valid.length===0)showToast('Aucune clé valide enregistrée','warn');
  else showToast(valid.length+' clé(s) enregistrée(s) ✓','success');
  debugLog('success','CLÉS',valid.length+' clé(s) active(s) · parallélisme max = '+valid.length);
  journalLog(valid.length+' clé(s) API active(s). Parallélisme vidéo maximal : '+valid.length+'.','key');
}
function updateApiPanel(){
  const panel=document.getElementById('api-panel');
  const input=document.getElementById('api-keys-input');
  const line=document.getElementById('api-status-line');
  const text=document.getElementById('api-status-text');
  if(!panel||!input||!line||!text)return;
  refreshKeyPool();
  const n=state.keyPool.length;
  if(n>0){
    panel.classList.add('ok');line.classList.add('ok');
    text.textContent=n+' clé(s) active(s) · parallélisme vidéo : '+n;
    input.value=state.keyPool.map(k=>k.key).join('\n');
    input.placeholder='';
  }else{
    panel.classList.remove('ok');line.classList.remove('ok');
    text.textContent='Aucune clé API enregistrée';
    input.value='';
    input.placeholder='Collez vos clés API Agnes ici — une par ligne (sk-...)';
  }
  renderKeysStatus();
  updateButtons();
}

// ══════════════════════════════════════════════════════════════════
// API FETCH — version corrigée Maia + 2 protections :
//  · opts.noServerRetry : la création vidéo n'est PAS réessayée sur 5xx/coupure
//    (la tâche a pu être créée côté serveur → doublon facturé)
//  · « video_queue_full » : la file Agnes est pleine, la demande est refusée → on attend et on réessaie
// ══════════════════════════════════════════════════════════════════
async function apiFetch(url, options, label, maxAttempts, pinnedKey, opts){
  options=options||{};opts=opts||{};
  label=label||'API';
  maxAttempts=(typeof maxAttempts==='number'&&maxAttempts>0)?maxAttempts:6;
  let lastErr=null;

  for(let attempt=0;attempt<maxAttempts;attempt++){
    if(state.stopRequested)throw new Error('Arrêt demandé');
    let keyObj=null;
    if(pinnedKey){
      while((pinnedKey.cooldownUntil||0)>Date.now()){if(state.stopRequested)throw new Error('Arrêt demandé');await sleep(1000)}
      keyObj=pinnedKey;keyObj.lastUsed=Date.now();
    }else{
      keyObj=await acquireKey(label);
    }

    const method=options.method||'GET';
    let bodyPreview=null;
    if(options.body){
      try{
        const c=JSON.parse(options.body);
        const redact=(o)=>{if(Array.isArray(o)){o.forEach(redact);return}if(o&&typeof o==='object'){for(const k in o){if(typeof o[k]==='string'&&o[k].length>140)o[k]=o[k].slice(0,100)+'…[len '+o[k].length+']';else if(typeof o[k]==='object')redact(o[k])}}};
        redact(c);bodyPreview=c;
      }catch(e){bodyPreview=String(options.body).slice(0,400)}
    }
    debugLog('api','REQ '+label,method+' '+url+' · clé #'+(state.keyPool.indexOf(keyObj)+1)+' '+keyObj.key.slice(-4)+' (essai '+(attempt+1)+'/'+maxAttempts+')',bodyPreview);

    const headers=Object.assign({},options.headers||{},{'Authorization':'Bearer '+keyObj.key});
    const finalOptions=Object.assign({},options,{headers});

    let res;
    try{
      const t0=Date.now();
      res=await fetch(url,finalOptions);
      debugLog('response','RÉP '+label,'HTTP '+res.status+' en '+(Date.now()-t0)+'ms · clé '+keyObj.key.slice(-4));
    }catch(e){
      if(opts.noServerRetry){const err=new Error('Coupure réseau pendant « '+label+' » — non relancé automatiquement pour éviter un doublon');err.fatal=true;throw err}
      lastErr=e;
      const wait=Math.min(45,4+attempt*4);
      debugLog('warn','NETWORK',e.message+' — retry dans '+wait+'s');
      setStatus('Connexion instable — reprise dans '+wait+'s');
      await sleep(wait*1000);continue;
    }

    let retryAfter=0;
    try{retryAfter=parseInt(res.headers.get('Retry-After')||'0',10)||0}catch(e){}
    if(res.ok){keyObj.errorCount=0;res.keyObj=keyObj;return res}
    let errorText='';
    try{errorText=(await res.clone().text()).slice(0,1200)}catch(e){}
    if(errorText)debugLog('response','RÉP '+label,'Corps de l\'erreur',errorText);

    if(/video_queue_full|queue is full/i.test(errorText)){
      const wait=retryAfter>0?retryAfter:Math.min(180,75+attempt*12);
      debugLog('warn','VIDEO_QUEUE','File vidéo Agnes saturée — nouvelle tentative dans '+wait+'s');
      setStatus('File vidéo Agnes saturée — reprise dans '+wait+'s');
      await sleep(wait*1000);continue;
    }
    if([400,401,403,404].includes(res.status)){
      if(res.status===401||res.status===403){
        keyObj.errorCount=(keyObj.errorCount||0)+1;
        debugLog('error','CLÉ','Clé '+keyObj.key.slice(-4)+' → HTTP '+res.status+' (errorCount='+keyObj.errorCount+')');
        if(keyObj.errorCount>=3){keyObj.active=false;debugLog('error','CLÉ','Clé '+keyObj.key.slice(-4)+' désactivée après 3 erreurs auth');renderKeysStatus()}
      }
      const err=new Error('HTTP '+res.status+' — '+errorText.slice(0,400));
      err.status=res.status;err.body=errorText;
      if(!pinnedKey&&(res.status===401||res.status===403)&&state.keyPool.some(k=>k.active&&k!==keyObj)){lastErr=err;continue}
      throw err;
    }
    if(res.status===429){
      const wait=retryAfter>0?retryAfter:Math.min(120,20+attempt*15);
      keyObj.cooldownUntil=Date.now()+wait*1000;
      debugLog('warn','RATELIMIT','Clé '+keyObj.key.slice(-4)+' → cooldown '+wait+'s');
      renderKeysStatus();
      const {key:next}=getReadyKey();
      if(!pinnedKey&&next&&next!==keyObj){debugLog('info','ROTATION','Nouvelle clé : '+next.key.slice(-4));continue}
      setStatus('Limite API — nouvelle tentative dans '+wait+'s');
      await sleep(Math.min(wait*1000,3000));
      continue;
    }
    if(opts.noServerRetry){
      const err=new Error('HTTP '+res.status+' pendant « '+label+' » — non relancé automatiquement pour éviter un doublon');
      err.status=res.status;err.fatal=true;throw err;
    }
    const wait=[500,502,503,504,520,522,524].includes(res.status)?Math.min(60,8+attempt*6):Math.min(60,6+attempt*5);
    debugLog('warn','SERVICE','HTTP '+res.status+' — attente '+wait+'s');
    setStatus('Service occupé — reprise dans '+wait+'s');
    lastErr=new Error('HTTP '+res.status);
    await sleep(wait*1000);
  }
  throw lastErr||new Error('Tentatives épuisées pour '+label);
}

// ══════════════════════════════════════════════════════════════════
// JSON PARSER (repris tel quel : repairJson + fixUnquotedKeys + fixMissingCommas + balanceJson)
// ══════════════════════════════════════════════════════════════════
function balanceJson(text){
  let ob=0,ok=0,inString=false,escape=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(escape){escape=false;continue}
    if(ch==='\\'){escape=true;continue}
    if(ch==='"'){inString=!inString;continue}
    if(inString)continue;
    if(ch==='{')ob++;
    else if(ch==='}')ob--;
    else if(ch==='[')ok++;
    else if(ch===']')ok--;
  }
  let r=text;
  if(inString)r+='"';
  while(ok>0){r+=']';ok--}
  while(ob>0){r+='}';ob--}
  return r;
}

function fixUnquotedKeys(text){
  let out='';let i=0;const n=text.length;let inString=false;let escape=false;
  const stack=[];let lastStructural='{';
  while(i<n){
    const ch=text[i];
    if(escape){out+=ch;escape=false;i++;continue}
    if(ch==='\\'){out+=ch;escape=true;i++;continue}
    if(inString){out+=ch;if(ch==='"')inString=false;i++;continue}
    if(ch==='"'){inString=true;out+=ch;i++;continue}
    if(ch==='{'){stack.push('{');lastStructural='{';out+=ch;i++;continue}
    if(ch==='['){stack.push('[');lastStructural='[';out+=ch;i++;continue}
    if(ch==='}'){if(stack.length)stack.pop();lastStructural='}';out+=ch;i++;continue}
    if(ch===']'){if(stack.length)stack.pop();lastStructural=']';out+=ch;i++;continue}
    if(ch===','){lastStructural=',';out+=ch;i++;continue}
    if(ch===':'){lastStructural=':';out+=ch;i++;continue}
    if(/\s/.test(ch)){out+=ch;i++;continue}
    const top=stack[stack.length-1];
    if((lastStructural==='{'||lastStructural===',')&&top==='{'&&/[A-Za-z_$]/.test(ch)){
      let j=i;while(j<n&&/[A-Za-z0-9_$]/.test(text[j]))j++;
      let k=j;while(k<n&&/\s/.test(text[k]))k++;
      if(text[k]===':'){out+='"'+text.slice(i,j)+'"';i=j;continue}
    }
    out+=ch;i++;
  }
  return out;
}

function fixMissingCommas(text){
  let out='';let i=0;const n=text.length;let inString=false;let escape=false;let justClosedValue=false;
  while(i<n){
    const ch=text[i];
    if(escape){out+=ch;escape=false;i++;continue}
    if(ch==='\\'){out+=ch;escape=true;i++;continue}
    if(inString){
      out+=ch;
      if(ch==='"'){
        inString=false;
        let j=i+1;while(j<n&&/\s/.test(text[j]))j++;
        justClosedValue=(text[j]!==':');
      }
      i++;continue;
    }
    if(/\s/.test(ch)){out+=ch;i++;continue}
    if(justClosedValue&&ch!==','&&ch!=='}'&&ch!==']'&&ch!==':'){out+=',';justClosedValue=false}
    if(ch==='"'){inString=true;justClosedValue=false;out+=ch;i++;continue}
    if(ch==='{'){justClosedValue=false;out+=ch;i++;continue}
    if(ch==='['){justClosedValue=false;out+=ch;i++;continue}
    if(ch==='}'){justClosedValue=true;out+=ch;i++;continue}
    if(ch===']'){justClosedValue=true;out+=ch;i++;continue}
    if(ch===','){justClosedValue=false;out+=ch;i++;continue}
    if(ch===':'){justClosedValue=false;out+=ch;i++;continue}
    justClosedValue=false;out+=ch;i++;
  }
  return out;
}

function repairJson(text){
  if(!text)return null;
  let c=String(text).trim();
  const fm=c.match(/```(?:json)?\s*([\s\S]*?)```/);
  if(fm)c=fm[1].trim();
  const fb=c.indexOf('{');
  if(fb<0)return null;
  c=c.slice(fb);
  const lb=c.lastIndexOf('}');
  if(lb>0)c=c.slice(0,lb+1);

  let out='';let inString=false;let strDelim='"';let escape=false;
  for(let i=0;i<c.length;i++){
    const ch=c[i];
    if(escape){
      if('"\\/bfnrtu'.includes(ch)){out+='\\'+ch;} else {out+=ch;}
      escape=false;continue;
    }
    if(ch==='\\'){escape=true;continue}
    if(ch==='"'||ch==="'"){
      if(!inString){inString=true;strDelim=ch;out+='"';continue}
      if(ch===strDelim){inString=false;out+='"';continue}
      if(ch==='"'){out+='\\"';continue}
      out+="'";continue;
    }
    if(inString){
      if(ch==='\n'){out+='\\n';continue}
      if(ch==='\r'){out+='\\r';continue}
      if(ch==='\t'){out+='\\t';continue}
      const code=ch.charCodeAt(0);
      if(code<32){out+='\\u'+code.toString(16).padStart(4,'0');continue}
    }
    out+=ch;
  }
  if(escape)out+='\\';
  if(inString)out+='"';

  try{out=fixUnquotedKeys(out)}catch(e){}
  try{out=fixMissingCommas(out)}catch(e){}
  // 2e passage : une clé non quotée juste après une virgule manquante n'était pas réparée
  try{out=fixUnquotedKeys(out)}catch(e){}
  out=out.replace(/,\s*([}\]])/g,'$1');
  return out;
}

function extractJson(text){
  if(!text)return null;
  const repaired=repairJson(text);
  if(!repaired){debugLog('error','PARSE','Aucun { trouvé dans la réponse');return null}
  try{return JSON.parse(repaired)}
  catch(e1){
    debugLog('warn','PARSE','1er essai échoué : '+e1.message);
    const m=e1.message.match(/position\s+(\d+)/i);
    if(m){
      const pos=parseInt(m[1],10);
      debugLog('error','PARSE','Contexte autour de la position '+pos,repaired.slice(Math.max(0,pos-200),Math.min(repaired.length,pos+200)));
    }
    try{return JSON.parse(balanceJson(repaired))}
    catch(e2){
      debugLog('error','PARSE','2e essai échoué : '+e2.message);
      debugLog('error','PARSE','Aperçu du JSON réparé (2500 premiers chars)',repaired.slice(0,2500));
      return null;
    }
  }
}

// ══════════════════════════════════════════════════════════════════
// NEWS RSS — Google News + 3 relais (rss2json, allorigins, codetabs) — repris tel quel
// ══════════════════════════════════════════════════════════════════
function buildRssUrl(query){
  const q=encodeURIComponent((query||DEFAULT_TOPIC).trim());
  return 'https://news.google.com/rss/search?q='+q+'&hl=fr&gl=FR&ceid=FR:fr';
}

async function fetchViaRss2Json(rssUrl){
  const url='https://api.rss2json.com/v1/api.json?rss_url='+encodeURIComponent(rssUrl);
  const res=await fetch(url);
  if(!res.ok)throw new Error('HTTP '+res.status);
  const data=await res.json();
  if(data.status!=='ok')throw new Error('rss2json status: '+data.status);
  return(data.items||[]).map((item,i)=>({title:item.title||'',link:item.link||'',pubDate:item.pubDate||'',source:item.author||'',rank:i+1}));
}
async function fetchViaAllOrigins(rssUrl){
  const url='https://api.allorigins.win/raw?url='+encodeURIComponent(rssUrl);
  const res=await fetch(url);
  if(!res.ok)throw new Error('HTTP '+res.status);
  return parseRssXml(await res.text());
}
async function fetchViaCodeTabs(rssUrl){
  const url='https://api.codetabs.com/v1/proxy/?quest='+encodeURIComponent(rssUrl);
  const res=await fetch(url);
  if(!res.ok)throw new Error('HTTP '+res.status);
  return parseRssXml(await res.text());
}
function parseRssXml(text){
  const parser=new DOMParser();
  const xmlDoc=parser.parseFromString(text,'text/xml');
  const items=xmlDoc.querySelectorAll('item');
  const out=[];
  items.forEach((item,i)=>{
    if(i>=30)return;
    const title=item.querySelector('title')?.textContent||'';
    const link=item.querySelector('link')?.textContent||'';
    const pubDate=item.querySelector('pubDate')?.textContent||'';
    const source=item.querySelector('source')?.textContent||'';
    if(title)out.push({title,link,pubDate,source,rank:i+1});
  });
  return out;
}

async function fetchNewsForTopic(query){
  const rssUrl=buildRssUrl(query);
  debugLog('info','RSS','URL : '+rssUrl);
  const methods=[
    {name:'rss2json',fn:()=>fetchViaRss2Json(rssUrl)},
    {name:'allorigins',fn:()=>fetchViaAllOrigins(rssUrl)},
    {name:'codetabs',fn:()=>fetchViaCodeTabs(rssUrl)}
  ];
  for(const m of methods){
    try{
      debugLog('info','RSS','Tentative via '+m.name);
      const items=await m.fn();
      if(items&&items.length>0){
        const cleaned=items
          .map(it=>({...it,title:cleanTitle(it.title)}))
          .filter(it=>it.title.length>15);
        debugLog('success','RSS',cleaned.length+' titres nettoyés via '+m.name);
        if(cleaned.length>0)return {items:cleaned, method:m.name};
      }
    }catch(e){debugLog('warn','RSS',m.name+' → '+e.message)}
  }
  debugLog('warn','RSS','Aucun flux accessible pour « '+query+' »');
  return {items:[], method:'none'};
}

// ══════════════════════════════════════════════════════════════════
// TEXTE — chat completions avec repli de modèle
// ══════════════════════════════════════════════════════════════════
async function callChatCompletion(systemPrompt, userPrompt, label, maxTokens, temperature){
  const sysMsg=sanitizeForApi(systemPrompt)||'Tu es un assistant utile.';
  const usrMsg=sanitizeForApi(userPrompt);
  if(!usrMsg)throw new Error('callChatCompletion : userPrompt vide');
  let lastErr=null;
  for(let m=state.textModelIdx;m<TEXT_MODELS.length;m++){
    const body={
      model:TEXT_MODELS[m],
      messages:[{role:'system',content:sysMsg},{role:'user',content:usrMsg}],
      temperature:typeof temperature==='number'?temperature:0.7,
      max_tokens:maxTokens||4000,
      reasoning_effort:'none',
      chat_template_kwargs:{enable_thinking:false}
    };
    try{
      const res=await apiFetch(API_BASE+'/chat/completions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},label+' ['+TEXT_MODELS[m]+']',4);
      const data=await res.json();
      const choice=data.choices&&data.choices[0];
      const msg=choice&&choice.message;
      let content=msg&&msg.content;
      if(!content&&msg&&msg.reasoning_content){debugLog('warn',label,'content vide → reasoning_content');content=msg.reasoning_content}
      debugLog('response',label,'modèle='+TEXT_MODELS[m]+' · finish_reason='+(choice&&choice.finish_reason)+' · content_len='+((content&&content.length)||0));
      state.textModelIdx=m;
      return content;
    }catch(e){
      if(e.message==='Arrêt demandé'||e.status===401||e.status===403)throw e;
      lastErr=e;
      if(e.status===400||e.status===404){debugLog('warn',label,'Modèle '+TEXT_MODELS[m]+' refusé → modèle de secours');continue}
      throw e;
    }
  }
  throw lastErr||new Error('Aucun modèle texte disponible');
}

// ══════════════════════════════════════════════════════════════════
// IMAGE — format « 1K + ratio » validé, repli de modèle
// ══════════════════════════════════════════════════════════════════
async function generateImage(prompt, opts){
  opts=opts||{};
  let lastErr=null;
  for(let m=state.imageModelIdx;m<IMAGE_MODELS.length;m++){
    const body={model:IMAGE_MODELS[m],prompt:sanitizeForApi(prompt).slice(0,1900),n:1,size:'1K',ratio:opts.ratio||VIDEO_RATIO};
    // Images de référence : dans extra_body (doc Agnes, correction Maia)
    if(opts.refs&&opts.refs.length)body.extra_body={image:opts.refs.slice(0,4),response_format:'url'};
    try{
      const res=await apiFetch(API_BASE+'/images/generations',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},(opts.label||'Image')+' ['+IMAGE_MODELS[m]+']',4);
      const data=await res.json();
      const item=data.data&&data.data[0];
      if(!item)throw new Error('Pas d\'image');
      state.imageModelIdx=m;
      if(item.url)return item.url;
      if(item.b64_json)return 'data:image/png;base64,'+item.b64_json;
      throw new Error('Format inconnu');
    }catch(e){
      if(e.message==='Arrêt demandé'||e.status===401||e.status===403)throw e;
      lastErr=e;
      if(e.status===400||e.status===404){debugLog('warn','IMAGE','Modèle '+IMAGE_MODELS[m]+' refusé → modèle de secours');continue}
      throw e;
    }
  }
  throw lastErr||new Error('Aucun modèle image disponible');
}

// File limitée : IMAGE_PARALLEL tâches en même temps, IMAGE_INTERVAL_MS entre deux départs
function createRateLimitedQueue(parallel, intervalMs){
  let running=0,lastStart=0;const waiting=[];
  const pump=async()=>{
    while(running<parallel&&waiting.length){
      const gap=lastStart+intervalMs-Date.now();
      if(gap>0){await sleep(gap);continue}
      const job=waiting.shift();running++;lastStart=Date.now();
      job.fn().then(job.resolve,job.reject).finally(()=>{running--;pump()});
    }
  };
  return {add:(fn)=>new Promise((resolve,reject)=>{waiting.push({fn,resolve,reject});pump()})};
}

// ══════════════════════════════════════════════════════════════════
// VIDÉO — décodeur d'ID composite LiteLLM + polling 4 routes (repris)
// Création : agnes-video-2.5-flash, mode keyframe (protocole NewsReel Studio v2)
// ══════════════════════════════════════════════════════════════════
function decodeCompositeId(composite){
  if(!composite||typeof composite!=='string')return null;
  if(!composite.startsWith('video_'))return null;
  let b64=composite.slice(6);
  while(b64.length%4)b64+='=';
  try{
    const decoded=atob(b64);
    const m=decoded.match(/video_id:([^;]+)/);
    if(m&&m[1])return m[1].trim();
  }catch(e){}
  return null;
}

function buildIdCandidates(videoIdObj){
  const ids=[];
  if(typeof videoIdObj==='string'){
    ids.push({label:'composite',value:videoIdObj});
    const inner=decodeCompositeId(videoIdObj);
    if(inner&&inner!==videoIdObj)ids.push({label:'inner',value:inner});
  } else if(videoIdObj&&typeof videoIdObj==='object'){
    if(videoIdObj.compositeId)ids.push({label:'composite',value:videoIdObj.compositeId});
    if(videoIdObj.innerId)ids.push({label:'inner',value:videoIdObj.innerId});
    const raw=videoIdObj.raw||{};
    for(const f of ['id','task_id','request_id']){
      if(raw[f]&&!ids.some(x=>x.value===raw[f]))ids.push({label:'raw.'+f,value:raw[f]});
    }
  }
  const seen=new Set();
  return ids.filter(x=>{if(seen.has(x.value))return false;seen.add(x.value);return true});
}

const POLL_URL_BUILDERS=[
  {name:'agnesapi-composite', build:(id)=>POLL_BASE+'?video_id='+encodeURIComponent(id)+'&model_name='+encodeURIComponent(MODEL_VIDEO)},
  {name:'v1-rest',            build:(id)=>API_BASE+'/videos/'+encodeURIComponent(id)},
  {name:'v1-rest-status',     build:(id)=>API_BASE+'/videos/'+encodeURIComponent(id)+'/status'},
  {name:'v1-rest-model',      build:(id)=>API_BASE+'/videos/'+encodeURIComponent(id)+'?model_name='+encodeURIComponent(MODEL_VIDEO)},
];

// Choisit la clé dont la prochaine création vidéo est autorisée le plus tôt
async function acquireVideoKey(label){
  while(true){
    if(state.stopRequested)throw new Error('Arrêt demandé');
    const active=state.keyPool.filter(k=>k.active);
    if(!active.length)throw new Error('Aucune clé API active');
    const now=Date.now();
    const readyAt=k=>Math.max(k.cooldownUntil||0,k.nextVideoAt||0);
    active.sort((a,b)=>readyAt(a)-readyAt(b));
    const k=active[0];
    const wait=readyAt(k)-now;
    if(wait<=0){k.nextVideoAt=now+VIDEO_INTERVAL_PER_KEY_MS;return k}
    if(label)label(Math.ceil(wait/1000));
    await sleep(Math.min(wait,1000));
  }
}

async function createVideoTask(prompt, imageUrl, keyObj, opts){
  opts=opts||{};
  const body={
    model:MODEL_VIDEO,
    prompt:sanitizeForApi(prompt),
    seconds:String(opts.seconds||8),
    mode:'keyframe',
    size:VIDEO_SIZE,
    // Pas d'aspect_ratio en mode keyframe : Agnes le refuse (HTTP 400), le format suit l'image de départ
    first_frame:imageUrl,
    last_frame:opts.lastFrame||imageUrl
  };
  debugLog('ai','PROMPT VIDÉO','Envoyé ('+body.prompt.length+' chars · '+body.seconds+' s · '+VIDEO_RATIO+')',body.prompt.slice(0,700)+'…');
  const res=await apiFetch(API_BASE+'/videos',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)},'Création vidéo',4,keyObj,{noServerRetry:true});
  const data=await res.json();
  debugLog('response','VIDÉO CRÉÉE','Réponse du POST /videos',data);
  const compositeId=data.video_id||data.id||data.task_id;
  if(!compositeId)throw new Error('Pas de video_id');
  const innerId=decodeCompositeId(compositeId);
  debugLog('info','VIDÉO ID','composite='+String(compositeId).slice(0,60)+'… · inner='+(innerId||'—'));
  return {compositeId,innerId,raw:data,keyObj:res.keyObj||keyObj||null};
}

async function pollVideo(videoIdObj, onProgress) {
  const candidates=buildIdCandidates(videoIdObj);
  if(candidates.length===0)throw new Error('Aucun ID de vidéo exploitable');

  const minWait=Math.min(VIDEO_FIRST_POLL_DELAY_SEC,Math.max(40,Math.floor(90*0.7)));
  let rem=minWait;
  while(rem>0){
    if(state.stopRequested)throw new Error('Arrêt demandé');
    onProgress('Préparation — '+rem+'s');
    await sleep(1000);rem--;
  }

  let working={builder:state.workingPollUrlBuilder||null, id:null};

  for(let attempt=0;attempt<VIDEO_MAX_POLL_ATTEMPTS;attempt++){
    if(state.stopRequested)throw new Error('Arrêt demandé');

    if(attempt>0){
      const idx=Math.min(attempt-1,VIDEO_POLL_INTERVALS.length-1);
      let r=VIDEO_POLL_INTERVALS[idx];
      while(r>0){
        if(state.stopRequested)throw new Error('Arrêt demandé');
        onProgress('Création — '+r+'s');
        await sleep(1000);r--;
      }
    }

    const approaches=[];
    if(working.builder&&working.id){
      approaches.push({builder:working.builder,id:working.id,priority:true});
    }
    for(const builder of POLL_URL_BUILDERS){
      for(const cand of candidates){
        if(!approaches.some(a=>a.builder===builder&&a.id===cand.value)){
          approaches.push({builder,id:cand.value,idLabel:cand.label});
        }
      }
    }

    let gotSuccessResponse=false;
    let lastError=null;

    for(const ap of approaches){
      if(state.stopRequested)throw new Error('Arrêt demandé');
      const url=ap.builder.build(ap.id);
      try{
        const res=await apiFetch(url,{method:'GET'},'Polling',2,(videoIdObj&&videoIdObj.keyObj)||null);
        const d=await res.json();
        if(!working.builder||!working.id){
          working.builder=ap.builder;
          working.id=ap.id;
          state.workingPollUrlBuilder=ap.builder;
          debugLog('success','POLLING','Endpoint validé : '+ap.builder.name+' · id='+ap.idLabel+' ('+ap.id.slice(0,40)+'…)');
        }
        gotSuccessResponse=true;

        const status=d.status||'unknown';
        const progress=d.progress||0;
        onProgress('Création — '+progress+'%');
        debugLog('info','POLLING','status='+status+' progress='+progress+' ('+ap.builder.name+')');

        if(status==='completed'||status==='succeeded'||status==='done'){
          const videoUrl=(d.metadata&&d.metadata.url)||d.url||(d.output&&d.output.url);
          if(!videoUrl){const err=new Error('Terminé mais pas d\'URL');err.fatal=true;throw err}
          return videoUrl;
        }
        if(status==='failed'||status==='error'||status==='cancelled'){
          const err=new Error('Échec ('+status+')');err.fatal=true;throw err;
        }
        break;
      }catch(e){
        if(e.message==='Arrêt demandé')throw e;
        if(e.fatal)throw e;// sinon un échec définitif était avalé et le polling continuait ~40 min
        lastError=e;
        if(e.status===404){
          debugLog('warn','POLLING','404 sur '+ap.builder.name+' id='+(ap.idLabel||'?')+' ('+ap.id.slice(0,30)+'…)');
          continue;
        }
        if(e.status===401||e.status===403){continue;}
        debugLog('warn','POLLING','Erreur '+ap.builder.name+' : '+e.message);
        break;
      }
    }

    if(!gotSuccessResponse&&lastError){
      debugLog('warn','POLLING','Itération '+attempt+': aucune approche n\'a répondu 200 — '+lastError.message);
    }
  }
  throw new Error('Délai maximal dépassé');
}
