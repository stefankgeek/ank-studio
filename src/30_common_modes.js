// ══════════════════════════════════════════════════════════════════
// PERSONNAGES — chatons casqués rétro (codes JT), Egon Schiele, animaux, humains inventés
// ══════════════════════════════════════════════════════════════════
const CAST_OPTIONS=[
  {id:'kittens',n:'Chatons kung-fu casqués rétro (style JT)'},
  {id:'schiele',n:'Chatons silhouette Egon Schiele'},
  {id:'animals',n:'Animaux anthropomorphes (espèce ci-contre)'},
  {id:'humans',n:'Humains inventés (photoréalistes)'},
  {id:'free',n:'Libre (l\'IA décide selon le sujet)'}
];
const BREEDS=['siamois','persan','écossais','chartreux','maine coon','angora','bengal','sacré de birmanie','norvégien','abyssin','tigré roux','calico'];
const HELMETS=['chrome retro motorcycle helmet with raised visor','sky-blue transparent bubble helmet','mustard full-face helmet with cream stripes','retro pilot helmet with chrome antennae','powder-pink visor helmet with gold trim','vintage sage bowl helmet with biker goggles'];
const OUTFITS_FUN=['lavender pinstripe suit with giant coral lapels and polka-dot tie','sage tweed jacket with round shoulder pads, huge powder-pink bow tie, chrome monocle','cream suit with mint checks, palm-tree pocket square, giant gold buttons','sky-blue oversized-collar coat, multicolor striped shirt, mustard lavalier, tilted pastel beret','coral frock coat with sage lining, enormous cream bow tie, bowler hat','ochre tartan waistcoat, ruffled jabot shirt, pink suspenders, striped knee socks'];
function speciesLabel(sp){return (sp||'kittens').trim()||'kittens'}
function castBase(castId,species){
  const sp=speciesLabel(species);
  switch(castId){
    case 'kittens':return 'cute kawaii humanoid '+sp+' (animal head on a human body), big round eyes, soft fur, each wearing a retro motorcycle helmet and a funny old-fashioned whimsical outfit, deadpan acting, fully clothed';
    case 'schiele':return 'humanoid '+sp+' drawn with an elongated Egon Schiele angular silhouette — gaunt spindly limbs, sharp contours, expressive oversized hands — fully clothed in whimsical retro outfits';
    case 'animals':return 'anthropomorphic '+sp+' characters standing upright, expressive faces, fully clothed';
    case 'humans':return 'invented photorealistic people (never a real or famous person), natural faces, fully clothed';
    default:return 'characters chosen to fit the story, fully clothed';
  }
}
function makeCharacter(castId,species,i,role){
  const breed=BREEDS[i%BREEDS.length],helmet=HELMETS[i%HELMETS.length],outfit=OUTFITS_FUN[i%OUTFITS_FUN.length];
  const sp=speciesLabel(species);
  if(castId==='kittens')return 'cute kawaii humanoid '+(sp==='chatons'||sp==='kittens'?breed+' kitten':sp)+' '+role+', '+helmet+', '+outfit+', deadpan expression, fully clothed';
  if(castId==='schiele')return 'Egon Schiele-style angular humanoid '+(sp==='chatons'||sp==='kittens'?breed+' kitten':sp)+' '+role+', gaunt spindly limbs, expressive oversized hands, '+outfit+', fully clothed';
  if(castId==='animals')return 'anthropomorphic '+sp+' '+role+', distinctive face and fur pattern #'+(i+1)+', '+outfit;
  if(castId==='humans')return 'invented '+role+' (not a real person), '+['short grey hair, round glasses','curly dark hair, freckles','long braided hair, warm smile','shaved head, trimmed beard','bob haircut, red scarf','wavy auburn hair, tweed jacket'][i%6];
  return role;
}
function fillCastSelect(id){$(id).innerHTML=CAST_OPTIONS.map(c=>'<option value="'+c.id+'">'+esc(c.n)+'</option>').join('')}

function styleBlockFromSelect(selId,sel2Id,comboId){
  const parts=[];
  const combo=comboId&&$(comboId)&&$(comboId).value;
  if(combo){const c=LIB.combos[+combo];if(c){parts.push('FUSION « '+c.n+' » : '+c.a+' × '+c.b);const a=LIB.styles.find(s=>s.n===c.a),b=LIB.styles.find(s=>s.n===c.b);if(a)parts.push(a.n+' — '+a.p);if(b)parts.push(b.n+' — '+b.p)}}
  else{
    const a=$(selId)&&libStyleById($(selId).value),b=sel2Id&&$(sel2Id)&&libStyleById($(sel2Id).value);
    if(a&&b)parts.push('FUSION OF TWO STYLES — '+a.n+' × '+b.n);
    if(a)parts.push('STYLE '+a.n+' — '+a.p);
    if(b)parts.push('STYLE '+b.n+' — '+b.p);
  }
  return parts.join('\n');
}
function styleNameFromSelect(selId){const s=$(selId)&&libStyleById($(selId).value);return s?s.n:''}

// Petites listes de choix (chips) multi-sélection
function makeChips(containerId,items,selected){
  const el=$(containerId);const sel=new Set(selected||[]);
  const render=()=>{el.innerHTML=items.map(x=>'<button type="button" class="chip'+(sel.has(x)?' on':'')+'" data-v="'+esc(x)+'">'+esc(x)+'</button>').join('');
    el.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{const v=b.dataset.v;sel.has(v)?sel.delete(v):sel.add(v);render()})};
  render();return {get:()=>[...sel],set:(arr)=>{sel.clear();arr.forEach(x=>sel.add(x));render()}};
}
function showSection(id){const el=$(id);if(el){el.classList.remove('hidden');el.classList.add('open')}}
function hideSections(prefix){document.querySelectorAll('[id^="'+prefix+'-sec-"]').forEach(e=>e.classList.add('hidden'))}
function scriptHtml(title,logline,metaLines,scenes){
  let h='<div class="script-title">📖 '+esc(title||'Sans titre')+'</div><div class="script-logline">'+esc(logline||'')+'</div>';
  if(metaLines&&metaLines.length)h+='<div class="script-meta">'+metaLines.map(esc).join('<br>')+'</div>';
  scenes.forEach(sc=>{h+='<div class="script-scene"><div class="sc-head">'+esc(sc.head)+'</div>'+(sc.lines||[]).map(l=>'<div class="sc-line'+(l.cls?' '+l.cls:'')+'"><span class="sc-label">'+esc(l.k)+'</span>'+esc(l.v)+'</div>').join('')+'</div>'});
  return h;
}
function promptsExport(name,items){
  const txt=items.map((x,i)=>'### '+(i+1)+' — '+x.title+'\n'+(x.imagePrompt?'[IMAGE]\n'+x.imagePrompt+'\n':'')+(x.videoPrompt?'[VIDÉO]\n'+x.videoPrompt+'\n':'')).join('\n');
  downloadText(name+'-prompts.txt',txt);
}
