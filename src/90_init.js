// ══════════════════════════════════════════════════════════════════
// NAVIGATION, BOUTONS, INITIALISATION
// ══════════════════════════════════════════════════════════════════
function switchMode(m){
  state.mode=m;
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));
  document.querySelectorAll('section.mode').forEach(s=>s.classList.toggle('hidden',s.id!=='mode-'+m));
  if(m!=='catalogue'&&m!=='labo'&&m!=='inventaire')null;
  if(m==='labo')renderBench();
}
function updateButtons(){
  const hasKey=hasActiveKey();
  document.querySelectorAll('.run-btn').forEach(b=>{
    b.disabled=state.isRunning||!hasKey;
    if(!b.dataset.label)b.dataset.label=b.textContent;
    b.textContent=!hasKey?'🔑 Ajoutez au moins une clé API':state.isRunning?(state.runningMode&&b.id.startsWith(({jt:'jt',film:'film',photostyle:'ps',photovideo:'pv',manga:'mg'})[state.runningMode])?'⏳ Production en cours…':'⏳ Une autre production est en cours'):b.dataset.label;
  });
  const stop=$('stop-btn');if(stop)stop.classList.toggle('visible',state.isRunning);
  document.querySelectorAll('.play-btn').forEach(b=>b.disabled=state.isPlayingFilm);
}
window.__afterRun=()=>{[JT.imgGrid,JT.vidGrid,FILM.imgGrid,FILM.vidGrid,PS.grid,PV.grid,MG.vidGrid].forEach(g=>g&&g.render())};

(function init(){
  // Reprise unique des clés déjà saisies dans les autres outils (même navigateur)
  try{
    if(!localStorage.getItem(API_KEYS_STORAGE)){
      for(const k of LEGACY_KEY_STORAGES){const v=localStorage.getItem(k);if(v){localStorage.setItem(API_KEYS_STORAGE,v);break}}
      if(!localStorage.getItem(API_KEYS_STORAGE)){const one=localStorage.getItem(LEGACY_SINGLE_KEY);if(one&&one.startsWith('sk-'))localStorage.setItem(API_KEYS_STORAGE,JSON.stringify([one]))}
    }
  }catch(e){}
  loadTimings();

  document.querySelectorAll('#tabs button').forEach(b=>b.addEventListener('click',()=>{$('item-banner').classList.add('hidden');switchMode(b.dataset.mode)}));
  document.querySelectorAll('[data-toggle]').forEach(h=>h.addEventListener('click',()=>{const el=$(h.dataset.toggle);if(el)el.classList.toggle('open')}));
  $('api-save-btn').addEventListener('click',saveKeysFromUI);
  $('api-keys-input').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();saveKeysFromUI()}});
  $('stop-btn').addEventListener('click',requestStop);
  $('player-overlay').addEventListener('click',stopFilmPlayback);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&state.isPlayingFilm)stopFilmPlayback()});
  $('voice-toggle').addEventListener('change',e=>{state.voiceEnabled=e.target.checked;if(!state.voiceEnabled)stopTTS()});
  window.addEventListener('beforeunload',e=>{if(state.isRunning){e.preventDefault();e.returnValue=''}});
  $('tab-journal').addEventListener('click',()=>switchTab('journal'));
  $('tab-tech').addEventListener('click',()=>switchTab('tech'));
  $('debug-clear-btn').addEventListener('click',e=>{e.stopPropagation();clearDebug()});
  $('debug-copy-btn').addEventListener('click',e=>{e.stopPropagation();copyDebug()});
  $('debug-collapse-btn').addEventListener('click',e=>{e.stopPropagation();toggleDebugCollapse()});

  catalogInitUI();jtInitUI();filmInitUI();psInitUI();pvInitUI();mgInitUI();laboInitUI();inventoryInitUI();
  refreshKeyPool();updateApiPanel();updateButtons();initTTS();
  setInterval(renderKeysStatus,1000);

  debugLog('success','INIT','Studio Agnes Intégral '+STUDIO_VERSION);
  debugLog('info','INIT','Modèles : texte '+TEXT_MODELS.join(' → ')+' · image '+IMAGE_MODELS.join(' → ')+' · vidéo '+MODEL_VIDEO);
  debugLog('info','INIT',LIB.styles.length+' styles · '+LIB.palettes.length+' palettes · '+CATALOG.length+' idées · '+INVENTORY.tools.length+' outils inventoriés');
  journalLog('Prêt. Ajoutez vos clés, puis choisissez une idée dans le Catalogue ou un mode dans les onglets.','highlight');
})();
