// ══════════════════════════════════════════════════════════════════
// LABO — outils techniques des codes sources (n°741–800, 1131–1180, 1231–1300…)
// ══════════════════════════════════════════════════════════════════
function laboInitUI(){
  document.querySelectorAll('#labo-tabs button').forEach(b=>b.onclick=()=>laboTab(b.dataset.t));
  $('labo-test-keys').onclick=testKeys;
  $('labo-parser-go').onclick=()=>{const raw=$('labo-parser-in').value;let out;try{const rep=repairJson(raw);const j=extractJson(raw);out='JSON réparé :\n'+rep+'\n\n'+(j?'✓ Lecture réussie :\n'+JSON.stringify(j,null,2):'✕ Irréparable — voir l\'onglet Technique de la console')}catch(e){out='Erreur : '+e.message}$('labo-parser-out').textContent=out};
  $('labo-style-search').oninput=renderLaboStyles;renderLaboStyles();
  $('labo-combo').onclick=()=>{const d=LIB.styles.filter(s=>s.g==='Réalisateurs'||s.g==='Peintres & artistes'||s.g==='Manga & anime');const a=pick(d),b=pick(d.filter(x=>x!==a));const th=pick(['politique','sport','écologie','culture','science','famille','technologie','cuisine']);$('labo-combo-out').innerHTML='<strong style="color:var(--acc)">'+esc(a.n)+' × '+esc(b.n)+' × '+esc(th)+'</strong><br><small>'+esc(a.p.slice(0,160))+'</small><br><small>'+esc(b.p.slice(0,160))+'</small><br><button type="button" class="mini-btn" id="labo-combo-film">🎬 Ouvrir dans Films</button>';$('labo-combo-film').onclick=()=>{switchMode('film');$('film-style').value=a.id;$('film-style2').value=b.id;$('film-combo').value='';$('film-idea').value='Un JT façon '+a.n+' × '+b.n+' sur le thème : '+th}};
  $('labo-pal-out').innerHTML=LIB.palettes.map(p=>'<div class="pal"><strong>'+esc(p.n)+'</strong><div class="sw">'+p.c.map(c=>'<span style="background:'+esc(c)+'" title="'+esc(c)+'"></span>').join('')+'</div></div>').join('')+LIB.combos.map(c=>'<div class="pal"><strong>🎲 '+esc(c.n)+'</strong><br><small>'+esc(c.a)+' × '+esc(c.b)+'</small></div>').join('');
  $('labo-media-txt').onclick=()=>downloadText('medias.txt',state.media.map(m=>m.kind+'\t'+m.label+'\t'+m.url).join('\n'));
  $('labo-media-json').onclick=()=>downloadText('medias.json',JSON.stringify(state.media,null,2),'application/json');
  $('labo-proj-dl').onclick=()=>{const p=localStorage.getItem(PROJECT_STORAGE);if(!p){showToast('Aucun projet sauvegardé','warn');return}downloadText('dernier-projet.json',p,'application/json')};
  $('labo-proj-up').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());$('labo-proj-out').textContent='Projet « '+(j.type||'?')+' » : '+JSON.stringify(j,null,2).slice(0,4000);(j.videos||j.images||j.items||[]).forEach(x=>x&&x.url&&logMedia(x.url.includes('.mp4')?'video':'image',x.url,x.title||'import'));showToast('Projet ouvert — médias ajoutés au journal')}catch(err){showToast('JSON invalide','error')}};
  $('labo-proj-clear').onclick=()=>{if(!confirm('Effacer le projet, les mesures et le journal des médias de ce navigateur ? (les clés sont conservées)'))return;[PROJECT_STORAGE,TIMING_STORAGE].forEach(k=>localStorage.removeItem(k));state.media=[];state.timings={image:[],video:[],text:[]};renderMediaLog();showToast('Données locales effacées')};
}
function laboTab(t){
  document.querySelectorAll('#labo-tabs button').forEach(b=>b.classList.toggle('active',b.dataset.t===t));
  document.querySelectorAll('.labo-pane').forEach(p=>p.classList.toggle('hidden',p.id!=='labo-'+t));
  if(t==='prompts')$('labo-prompts-out').innerHTML=state.lastPrompts.slice().reverse().map((p,i)=>'<div class="news-row"><span class="news-idx">'+esc(p.t)+'</span><strong>'+esc(p.kind)+' · '+esc(p.label)+'</strong> <button type="button" class="mini-btn" data-i="'+i+'">📋</button><pre style="white-space:pre-wrap;font-size:.7rem;color:var(--dim)">'+esc(p.prompt.slice(0,1200))+'</pre></div>').join('')||'Aucun prompt envoyé pour l\'instant.';
  if(t==='prompts')$('labo-prompts-out').querySelectorAll('button').forEach(b=>b.onclick=()=>copyText(state.lastPrompts.slice().reverse()[+b.dataset.i].prompt));
  if(t==='bench')renderBench();
  if(t==='media')renderMediaLog();
  if(t==='project'){const p=localStorage.getItem(PROJECT_STORAGE);$('labo-proj-out').textContent=p?('Dernier projet ('+Math.round(p.length/1024)+' Ko) : '+p.slice(0,1500)+'…'):'Aucun projet sauvegardé.'}
}
function renderLaboStyles(){
  const q=$('labo-style-search').value.trim().toLowerCase();
  const list=LIB.styles.filter(s=>!q||(s.n+' '+s.g+' '+s.p).toLowerCase().includes(q));
  $('labo-style-count').textContent=list.length+' style(s) sur '+LIB.styles.length+' — extraits des codes sources';
  $('labo-style-out').innerHTML=list.slice(0,200).map(s=>'<div class="news-row"><strong>'+esc(s.n)+'</strong> <span class="bdg">'+esc(s.g)+'</span> <button type="button" class="mini-btn" data-id="'+s.id+'">📋</button><div class="news-src" style="margin-left:0">'+esc(s.p)+'</div></div>').join('');
  $('labo-style-out').querySelectorAll('button').forEach(b=>b.onclick=()=>copyText(libStyleById(b.dataset.id).p));
}
function renderMediaLog(){
  const el=$('labo-media-out');if(!el)return;
  el.innerHTML=state.media.slice().reverse().map(m=>'<div class="news-row"><span class="news-idx">'+(m.kind==='video'?'🎞️':'🖼️')+'</span>'+esc(m.label)+' — <a href="'+esc(m.url)+'" target="_blank" rel="noopener noreferrer" style="color:var(--acc)">ouvrir</a></div>').join('')||'Aucun média généré pour l\'instant.';
}
function renderBench(){
  const f=ms=>ms?(ms/1000).toFixed(1)+' s':'—';
  const k=state.keyPool.filter(x=>x.active).length;
  $('labo-bench-out').innerHTML=['<strong>Temps moyens mesurés</strong> (40 dernières générations, gardés dans ce navigateur)',
    '🧠 Texte / vision : '+f(avgTiming('text'))+' ('+state.timings.text.length+' mesures)',
    '🎨 Image : '+f(avgTiming('image'))+' ('+state.timings.image.length+')',
    '🎞️ Vidéo (création + attente) : '+f(avgTiming('video'))+' ('+state.timings.video.length+')',
    '','<strong>Débit théorique</strong>','Clés actives : '+k+' → jusqu\'à '+k+' vidéo(s) toutes les '+Math.round(VIDEO_INTERVAL_PER_KEY_MS/1000)+' s',
    'Images : '+IMAGE_PARALLEL+' en parallèle, une toutes les '+(IMAGE_INTERVAL_MS/1000)+' s',
    '','<strong>Médias produits pendant cette session</strong> : '+state.media.filter(m=>m.kind==='image').length+' image(s), '+state.media.filter(m=>m.kind==='video').length+' vidéo(s)'].join('<br>');
}
async function testKeys(){
  refreshKeyPool();
  if(!state.keyPool.length){showToast('Aucune clé','warn');return}
  const out=$('labo-keys-out');out.innerHTML='Test en cours…';
  const lines=[];
  for(const [i,k] of state.keyPool.entries()){
    try{
      const res=await fetch(API_BASE+'/models',{headers:{Authorization:'Bearer '+k.key}});
      if(!res.ok){lines.push('✕ Clé #'+(i+1)+' …'+esc(k.key.slice(-4))+' → HTTP '+res.status);continue}
      const d=await res.json();const ids=(d.data||[]).map(m=>m.id||m.name).filter(Boolean);
      const want=[...TEXT_MODELS,...IMAGE_MODELS,MODEL_VIDEO];
      lines.push('✓ Clé #'+(i+1)+' …'+esc(k.key.slice(-4))+' → '+ids.length+' modèle(s)<br><small>'+want.map(w=>(ids.includes(w)?'✓ ':'✕ ')+w).join(' · ')+'</small>');
    }catch(e){lines.push('✕ Clé #'+(i+1)+' → '+esc(e.message))}
    out.innerHTML=lines.join('<br>');
  }
}

// ══════════════════════════════════════════════════════════════════
// CATALOGUE 1300 — chaque numéro ouvre le bon mode avec ses réglages
// ══════════════════════════════════════════════════════════════════
const MODE_LABEL={jt:'📺 JT',film:'🎬 Film',photostyle:'🖼️ Photo→Styles',photovideo:'🎞️ Photo→Vidéo',manga:'📖 Manga/BD',labo:'🔧 Labo',refus:'⛔ Non réalisé'};
let catRendered=0;
function catalogInitUI(){
  ['cat-search','cat-mode','cat-range'].forEach(id=>$(id).addEventListener(id==='cat-search'?'input':'change',renderCatalog));
  renderCatalog();
}
function catFiltered(){
  const q=$('cat-search').value.trim().toLowerCase(),m=$('cat-mode').value,r=$('cat-range').value;
  let lo=1,hi=1300;if(r){[lo,hi]=r.split('-').map(Number)}
  const num=/^\d+$/.test(q)?parseInt(q,10):null;
  return CATALOG.filter(c=>c[0]>=lo&&c[0]<=hi&&(!m||c[4]===m)&&(num?c[0]===num:(!q||(c[1]+' '+c[2]+' '+c[3]).toLowerCase().includes(q))));
}
function renderCatalog(){
  const list=catFiltered();
  $('cat-count').textContent=list.length+' idée(s) sur 1300 · cliquez « Ouvrir » pour lancer l\'idée dans le bon mode, réglages pré-remplis.';
  const el=$('cat-list');const max=Math.min(list.length,250);
  el.innerHTML=list.slice(0,max).map(c=>'<div class="cat-row"><span class="cat-n">n°'+c[0]+'</span><div><div class="cat-t">'+esc(c[1])+'</div><div class="cat-d">'+esc(c[2])+'</div><div class="cat-badges"><span class="bdg m">'+MODE_LABEL[c[4]]+'</span>'+(c[3]?'<span class="bdg">'+esc(c[3].replace(/^CATÉGORIE \d+ : /,'').slice(0,40))+'</span>':'')+(c[5].includes('x')?'<span class="bdg x">service externe</span>':'')+(c[5].includes('c')?'<span class="bdg">Chœur</span>':'')+(c[5].includes('k')?'<span class="bdg">chatons</span>':'')+'</div></div>'+(c[4]==='refus'?'<span class="bdg r">non réalisé</span>':'<button type="button" class="btn" data-n="'+c[0]+'">Ouvrir</button>')+'</div>').join('')+(list.length>max?'<div class="hint">… '+(list.length-max)+' autres : affinez la recherche.</div>':'');
  el.querySelectorAll('button[data-n]').forEach(b=>b.onclick=()=>openCatalogItem(+b.dataset.n));
}
function setVal(id,v){const e=$(id);if(e&&v!=null)e.value=v}
function openCatalogItem(n){
  const c=CATALOG.find(x=>x[0]===n);if(!c)return;
  const [num,title,desc,cat,mode,flags]=c;
  const full=title+(desc?' — '+desc:'');
  const styles=matchStylesInText(full,3);
  const banner=$('item-banner');
  let warn='';
  if(flags.includes('x'))warn='⚠️ Une partie de cette idée demande un service extérieur (publication automatique sur un réseau social, voix ElevenLabs, montage FFmpeg, envoi d\'e-mails…) qu\'une page web seule ne peut pas faire. Le studio produit le contenu ; la publication ou le montage final se font à la main avec les fichiers téléchargés.';
  if(mode==='refus'){banner.innerHTML='<button type="button" onclick="this.parentNode.classList.add(\'hidden\')">×</button><span class="ib-n">n°'+num+'</span> '+esc(full)+'<span class="ib-warn">Cette idée n\'est pas réalisée dans le studio.</span>';banner.classList.remove('hidden');return}
  banner.innerHTML='<button type="button" aria-label="Fermer">×</button><span class="ib-n">n°'+num+'</span> <strong>'+esc(title)+'</strong> — '+esc(desc)+(styles.length?'<br><small>Styles reconnus : '+styles.map(s=>esc(s.n)).join(', ')+'</small>':'')+(warn?'<span class="ib-warn">'+warn+'</span>':'')+(mode==='labo'?'<br><small>'+esc(laboHint(full))+'</small>':'');
  banner.querySelector('button').onclick=()=>banner.classList.add('hidden');
  banner.classList.remove('hidden');
  switchMode(mode);
  const kitt=flags.includes('k'),chorus=flags.includes('c'),vertical=flags.includes('v');
  const spec=(full.match(/\b(chiots?|lapins?|capybaras?|pandas? roux|loutres?|koalas?|dinosaures?|dragons?|licornes?|sirènes?|fées?|sorcières?|vampires?|loups-garous|fantômes?|bébés animaux)\b/i)||[])[1];
  if(mode==='jt'){
    const T=full.toLowerCase();
    let source='search';
    if(num===861||/multi-partis|par parti/.test(T))source='parties';
    else if(/cours|formation|tiktok|tuto|leçon|conseil|recette|horoscope|météo|astro|podcast|magazine|mariage|anniversaire|école|association|paroisse|syndic|club|entreprise|festival|salon|conférence|voyage|livre|musique|cinéma|gaming|tech|auto|immobilier|crypto|bourse|parodi|fiction|rétro|futur|apo|guerre|chatons uniquement|chiots|lapins|capybaras|pandas|loutres|koalas|bébés|dinosaures|dragons|licornes|sirènes|fées|sorcières|vampires|loups|fantômes/.test(T))source='theme';
    setVal('jt-source',source);$('jt-source').dispatchEvent(new Event('change'));
    setVal('jt-topic',title.replace(/^(TikTok\s+)?(JT|Cours( de| d')?|Journal)\s*/i,'').trim()||title);
    setVal('jt-cast',kitt||!spec?'kittens':'animals');setVal('jt-species',spec||'chatons');
    $('jt-chorus').checked=chorus;$('jt-chorus').dispatchEvent(new Event('change'));
    if(chorus){const auth=LIB.chorus.filter(a=>full.includes(a.split(' ').pop()));if(auth.length)JT.chorus.set(auth)}
    setVal('jt-tone',/cours|formation|tuto/i.test(full)?'pedago':/parodi|humour|comédie|absurde/i.test(full)?'humour':'neutre');
    setVal('jt-ratio',vertical||/tiktok/i.test(full)?'9:16':$('jt-ratio').value);
    if(/tiktok|micro|15s|60s/i.test(full))setVal('jt-count','3');
    if(styles[0])setVal('jt-style',styles[0].id);
  }else if(mode==='film'){
    setVal('film-idea',full);
    if(styles[0])setVal('film-style',styles[0].id);
    setVal('film-style2',styles[1]?styles[1].id:'');setVal('film-combo','');
    setVal('film-cast',kitt||spec?(spec?'animals':'kittens'):'free');setVal('film-species',spec||'chatons');
    const g=[...$('film-genre').options].find(o=>full.toLowerCase().includes(o.text.toLowerCase().split(' ')[0])&&o.text!=='Libre');if(g)setVal('film-genre',g.value);
    if(/inversé|memento/i.test(full))setVal('film-structure','Chronologie inversée (Memento)');
    if(/boucle/i.test(full))setVal('film-structure','Boucle temporelle');
    if(/5 actes/i.test(full))setVal('film-structure','5 actes shakespeariens');
    if(/série|saison|épisode/i.test(full))setVal('film-scenes','10');
    setVal('film-ratio',vertical?'9:16':'16:9');
  }else if(mode==='photostyle'){
    PS.selected=styles.map(s=>s.id);setVal('ps-style-search','');psRenderStyleList();
    setVal('ps-extra',full);
  }else if(mode==='photovideo'){
    const idx=PV.presets.findIndex(p=>p.num===num);
    if(idx>=0){setVal('pv-preset-search','');$('pv-preset-search').dispatchEvent(new Event('input'));setVal('pv-preset',String(idx))}
    setVal('pv-prompt',full);
    const st=matchStylesInText(full,1)[0];setVal('pv-style',st&&num<=40?st.id:'');
    if(/diaporama|chœur|voix off|narration/i.test(full)){setVal('pv-narration',chorus?'chorus':'ai');setVal('pv-theme',title.replace(/^Studio\s+/i,''))}
    if(/morph|transition|avant\/après/i.test(full))$('pv-morph').checked=true;
  }else if(mode==='manga'){
    setVal('mg-idea',full);
    const fi=MANGA_FORMATS.findIndex(f=>full.toLowerCase().includes(f[0].toLowerCase().split(' ')[1]||'§'));
    const fi2=MANGA_FORMATS.findIndex(f=>{const k=f[0].toLowerCase();return (/webtoon/i.test(full)&&k.includes('webtoon'))||(/manhwa/i.test(full)&&k.includes('manhwa'))||(/storyboard/i.test(full)&&k.includes('storyboard'))||(/franco-belge|tintin|hergé|ligne claire/i.test(full)&&k.includes('franco'))||(/comics us|marvel|dc|super-héros/i.test(full)&&k.includes('comics'))||(/roman photo|photo-roman/i.test(full)&&k.includes('roman-photo'))||(/métal hurlant|\bsf\b/i.test(full)&&k.includes('métal'))||(/junji|horreur/i.test(full)&&k.includes('horreur'))});
    setVal('mg-format',String(fi2>=0?fi2:(fi>=0?fi:0)));
    if(styles[0])setVal('mg-style',styles[0].id);
    setVal('mg-cast',kitt?'kittens':'free');
  }else if(mode==='labo'){laboTab(laboTabFor(full))}
  window.scrollTo({top:0,behavior:'smooth'});
}
function laboTabFor(t){t=t.toLowerCase();if(/clé|key|endpoint|polling|modèle|litellm|id /.test(t))return 'keys';if(/json|parser/.test(t))return 'parser';if(/palette|combo|combinaison/.test(t))return 'palettes';if(/prompt|insert|shot|cadrage|caméra|style/.test(t))return 'prompts';if(/benchmark|mesure|analytics|timing|stat|limite|durée|vitesse/.test(t))return 'bench';if(/export|import|zip|sauvegarde|session|version|historique/.test(t))return 'project';if(/média|url|journal/.test(t))return 'media';return 'styles'}
function laboHint(t){
  const T=t.toLowerCase();
  if(/pool|multi-clés|worker|parallèle/.test(T))return 'Intégré au socle : une clé = un worker vidéo, rotation automatique sur erreur 429, clé désactivée après 3 refus.';
  if(/parser|json/.test(T))return 'Intégré : parser 5 stratégies (+ 2e passage clés non quotées). Testez-le dans l\'onglet Parser JSON.';
  if(/polling|endpoint|litellm|décodeur|id/.test(T))return 'Intégré : suivi des vidéos sur 4 routes en cascade avec décodage de l\'ID composite, suivi avec la clé qui a créé la tâche.';
  if(/rendu incrémental|clignot/.test(T))return 'Intégré : les grilles ne recréent jamais une image ou vidéo déjà affichée.';
  if(/anti-fuite|vision|analyse/.test(T))return 'Intégré au mode Photo → Styles : l\'image de style est analysée puis seule sa description est utilisée.';
  if(/tts|voix|player|canvas|sous-titres|srt/.test(T))return 'Intégré : lecteur Canvas plein écran, bandeau, voix française différente par personnage, export SRT.';
  if(/fallback|secours/.test(T))return 'Intégré : après 2 échecs de l\'IA, un scénario de secours est construit automatiquement.';
  if(/rss|proxy/.test(T))return 'Intégré : Google News + relais rss2json, allorigins, codetabs.';
  if(/upload|youtube|tiktok|instagram|facebook|ffmpeg|whisper|elevenlabs|newsletter|multi-user|signature/.test(T))return 'Demande un service extérieur ou un serveur : non faisable dans une page web seule. Les fichiers produits peuvent être téléchargés puis publiés à la main.';
  return 'Les outils du Labo couvrent cette fonction (styles, prompts, médias, mesures, projet).';
}

// ══════════════════════════════════════════════════════════════════
// INVENTAIRE des 32 dépôts
// ══════════════════════════════════════════════════════════════════
function inventoryInitUI(){
  const s=INVENTORY.summary;
  $('inv-summary').innerHTML='<p style="font-size:.85rem;line-height:1.6">'+esc(s.text)+'</p>';
  $('inv-list').innerHTML=INVENTORY.tools.map(t=>'<div class="inv-card"><h3>'+esc(t.name)+'</h3><div class="meta">'+esc(t.repo)+' · '+t.versions+' version(s) · '+esc(t.models.join(', '))+'</div><p>→ '+esc(t.where)+(t.note?'<br>⚠️ '+esc(t.note):'')+'</p></div>').join('');
}
