{
const $=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg';
const sv=(t,a={},txt)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(txt!=null)e.textContent=txt;return e};
const h=(t,txt,cl)=>{const e=document.createElement(t);if(txt!=null)e.textContent=txt;if(cl)e.className=cl;return e};
const DEG=[0,-4,-7,0],ATT=['La neige tombe','Le meneur affichera ici le prochain lieu. La page change toute seule.'];
// Deux façons de relier la table : la base de l’artefact Claude, ou une liaison directe entre navigateurs.
let lien=null,maps=null,cur=0,step=0,now=null,mj=false,apercu=false,busy=false,tour=0,vu=null;
const imgs={},ok=(l,s)=>s>=(l.min??0)&&s<=(l.max??9),cle=(m,s,j)=>m.id+'-'+s+(s===0?(j?'-j':'-m'):'');
const charge=k=>imgs[k]??=lien.charge(k).catch(e=>{delete imgs[k];throw e});
const attente=(t,p,portes)=>{vu=null;$('attente').hidden=false;$('table').hidden=true;$('portes').hidden=!portes;$('att-t').textContent=t;$('att-p').textContent=p};
const image=src=>{const i=new Image();i.alt='';if(/^data:image\/webp;base64,/.test(src))i.src=src;return i};

function dessine(d,pins){
  const cl=d.id+'/'+d.step,suite=vu&&vu.d.id===d.id&&d.step===vu.d.step+1&&!Effets.calme,avant=vu;
  const pl=h('div',null,'plan');pl.style.aspectRatio=(+d.w||400)+'/'+(+d.h||500);pl.style.setProperty('--r',(+d.w||400)/(+d.h||500));
  const cv=h('canvas'),s=sv('svg',{viewBox:`0 0 ${+d.w} ${+d.h}`,role:'img','aria-label':d.titre});if(d.style==='encre')s.classList.add('encre');
  const tr=l=>l.rot?{transform:`rotate(${DEG[d.step]||0} 126 500)`}:{},g=sv('g',{class:'lab'});
  (d.labels||[]).forEach(l=>{const t=sv('text',{x:+l.x,y:+l.y,...tr(l)},l.t);t.style.fontSize=(+l.s||14)+'px';g.append(t)});s.append(g);
  (pins||[]).forEach(p=>{const q=sv('g',{class:'pin',...tr(p)});q.append(sv('circle',{cx:p.x,cy:p.y,r:12}),sv('text',{x:p.x,y:p.y+5},p.n));q.onclick=()=>[...$('notes').querySelectorAll('li')].forEach((li,i)=>{li.classList.toggle('on',i===p.n-1);if(i===p.n-1)li.scrollIntoView({block:'nearest'})});s.append(q)});
  pl.append(image(d.img));
  if(suite){const o=image(avant.d.img);o.className='sort';pl.append(o);setTimeout(()=>o.remove(),800);
    const b=d.bascule,po=b&&b.polys&&b.polys[avant.d.step];
    if(po){const q=image(avant.d.img);q.className=d.step===3?'coule':'bascule';q.style.clipPath='polygon('+po.map(([x,y])=>(x/d.w*100).toFixed(1)+'% '+(y/d.h*100).toFixed(1)+'%').join()+')';q.style.transformOrigin=d.step===3?'50% 63%':(b.piv[0]/d.w*100)+'% '+(b.piv[1]/d.h*100)+'%';pl.append(q);setTimeout(()=>q.remove(),1800)}
    if(d.ecl&&d.ecl.choc)pl.classList.add('choc')}
  pl.append(cv,s);vu={d,cl};
  $('defile').replaceChildren(pl);$('attente').hidden=true;$('table').hidden=false;
  Effets.lance(cv,d,()=>cv.isConnected,suite?d.ecl:null);
}
const paquet=(m,s,j,img)=>({id:m.id,w:m.w,h:m.h,style:m.style||'',titre:j?m.nom:m.titre,step:s,img,bascule:m.bascule||null,ecl:(m.eclats||[])[s]||null,
  fx:(m.fx||[]).filter(f=>ok(f,s)&&!(j&&f.mj)),labels:m.labels.filter(l=>ok(l,s)&&!(j&&l.mj)).map(({x,y,t,s,rot})=>({x,y,t,s,rot:rot||0}))});

async function vueMJ(){
  const m=maps[cur],t=++tour;
  document.body.classList.toggle('joueur',apercu);$('apercu').hidden=false;$('apercu').textContent=apercu?'Retour au meneur':'Écran joueurs';
  $('lieux').hidden=false;$('barre').hidden=false;
  [...$('lieux').children].forEach((b,i)=>{b.setAttribute('aria-selected',i===cur);if(i===cur)$('lieux').scrollLeft=b.offsetLeft-$('lieux').clientWidth/2+b.offsetWidth/2});
  $('steps').hidden=!m.etapes;$('steps').replaceChildren(...(m.etapes||[]).map((e,i)=>{const b=h('button',e);b.setAttribute('aria-pressed',i===step);b.onclick=()=>{step=i;vueMJ()};return b}));
  const ol=h('ol');m.notes.forEach((n,i)=>{const li=h('li'),d=h('div');d.append(h('b',n[0]),' '+n[1]);li.append(h('b',i+1),d);ol.append(li)});
  $('notes').replaceChildren(h('h2',m.titre),h('p',m.info[step]||m.info[0]),ol,...(m.pied?[h('p',m.pied)]:[]));
  barre();
  try{const img=await charge(cle(m,step,apercu));if(t!==tour)return;dessine(paquet(m,step,apercu,img),apercu?[]:m.pins.filter(p=>ok(p,step)));if(m.etapes&&step<3)charge(cle(m,step+1)).catch(()=>{})}
  catch{if(t===tour)attente('Plan introuvable','L’image n’a pas pu être chargée. Vérifie la connexion, puis choisis à nouveau le lieu.')}
}
function barre(msg){
  const m=maps[cur],v=now&&now.id&&maps.find(x=>x.id===now.id),meme=v&&now.id===m.id&&now.step===step;
  $('etat').textContent=msg||'Les joueurs voient : '+(v?v.nom+(v.etapes?' ('+v.etapes[now.step].toLowerCase()+')':''):'l’écran d’attente');
  $('montrer').disabled=busy||!!meme;$('montrer').textContent=meme?'Affiché':'Montrer ce plan';$('cacher').disabled=busy||!v;
}
async function envoie(f){if(busy)return;busy=true;barre('Envoi…');let err;try{const p=await f();await lien.envoie(p);now=p}catch{err='L’envoi a échoué. Réessaie.'}busy=false;barre(err)}
$('montrer').onclick=()=>{const m=maps[cur],s=step;envoie(async()=>paquet(m,s,true,await charge(cle(m,s,true))))};
$('cacher').onclick=()=>envoie(async()=>({id:''}));
$('apercu').onclick=()=>{apercu=!apercu;vu=null;vueMJ();scrollTo(0,0)};
$('zoom').onclick=()=>{const g=$('cadre').classList.toggle('grand');$('zoom').setAttribute('aria-pressed',g);$('zoom').textContent=g?'Réduire':'Agrandir';if(g){const d=$('defile');d.scrollLeft=(d.scrollWidth-d.clientWidth)/2;d.scrollTop=(d.scrollHeight-d.clientHeight)/4}};
function meneur(m){maps=m;mj=true;$('lieux').replaceChildren(...maps.map((m,i)=>{const b=h('button',m.nom);b.setAttribute('role','tab');b.onclick=()=>{cur=i;step=now&&now.id===m.id?now.step:0;vueMJ()};return b}));vueMJ()}
function recu(d){now=d;if(mj)barre();else if(d&&d.id)dessine(d);else attente(...ATT)}

/* 1. Dans Claude */
async function parClaude(){
  let pret=false;const lent=setTimeout(()=>{if(!pret)attente('La table est fermée','Connecte-toi à Claude, puis recharge cette page. Si rien ne change, demande au meneur de t’inviter.')},10000);
  const db=await window.claude.use('db');
  if(!db){pret=true;clearTimeout(lent);attente('La table est fermée','Connecte-toi à Claude, puis recharge cette page pour rejoindre la partie.');return}
  lien={charge:k=>db.doc('mj/img-'+k).get().then(s=>{if(!s.exists)throw Error('absent');return s.data().d}),envoie:p=>db.doc('table/now').set(p)};
  try{const s=await db.doc('mj/index').get();if(s.exists){pret=true;meneur(s.data().maps)}}catch{}
  db.doc('table/now').onSnapshot(s=>{pret=true;clearTimeout(lent);recu(s.exists?s.data():null)},()=>{pret=true;if(!mj)attente('Connexion perdue','Recharge la page pour rejoindre la table.')});
}

/* 2. Sur un site web, sans compte : liaison directe (WebRTC, bibliothèque PeerJS) */
const PRE='table-mitterland-',LETTRES='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const biblio=()=>window.Peer?Promise.resolve():new Promise((o,n)=>{const s=h('script');s.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js';s.onload=o;s.onerror=()=>n(Error('biblio'));document.head.append(s)});
const coffre=(mode,f)=>new Promise((o,n)=>{const q=indexedDB.open('table-mitterland',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onerror=()=>n(q.error);q.onsuccess=()=>{const r=f(q.result.transaction('p',mode).objectStore('p'));r.onsuccess=()=>o(r.result);r.onerror=()=>n(r.error)}});
const codeMJ=()=>{let c;try{c=localStorage.getItem('table-code')}catch{}if(!/^[A-Z2-9]{5}$/.test(c||'')){c=[...crypto.getRandomValues(new Uint8Array(5))].map(n=>LETTRES[n%LETTRES.length]).join('');try{localStorage.setItem('table-code',c)}catch{}}return c};
async function ouvre(partie){
  const code=codeMJ(),cs=new Set();let peer;
  lien={charge:async k=>{if(!partie.img[k])throw Error('absent');return partie.img[k]},envoie:async p=>cs.forEach(c=>c.open&&c.send(p))};
  meneur(partie.maps);$('invite').hidden=false;$('invite-code').textContent=code;const nb=m=>$('nb').textContent=m||(cs.size?cs.size+(cs.size>1?' joueurs connectés':' joueur connecté'):'Aucun joueur connecté');nb('Connexion…');
  $('copier').onclick=async()=>{const u=location.href.split('#')[0]+'#'+code;try{await navigator.clipboard.writeText(u);$('copier').textContent='Lien copié'}catch{$('copier').textContent=u}setTimeout(()=>$('copier').textContent='Copier le lien des joueurs',2500)};
  try{await biblio()}catch{nb('Pas de connexion internet. Recharge la page pour réessayer.');return}
  const demarre=()=>{peer=new Peer(PRE+code);peer.on('open',()=>nb());
    peer.on('connection',c=>{c.on('open',()=>{cs.add(c);nb();c.send(now||{id:''})});const fin=()=>{cs.delete(c);nb()};c.on('close',fin);c.on('error',fin)});
    peer.on('disconnected',()=>setTimeout(()=>{if(!peer.destroyed&&peer.disconnected)peer.reconnect()},2000));
    peer.on('error',e=>{if(e.type==='unavailable-id'){nb('Cette partie est déjà ouverte dans un autre onglet.');peer.destroy();setTimeout(demarre,8000)}else if(peer.destroyed)setTimeout(demarre,4000)})};
  demarre();addEventListener('visibilitychange',()=>{if(!document.hidden&&peer&&!peer.destroyed&&peer.disconnected)peer.reconnect()});
}
async function rejoint(code){
  attente('En route vers la table','Connexion à la partie '+code+'…');
  try{await biblio()}catch{attente('Pas de connexion','Vérifie ta connexion internet, puis recharge la page.');return}
  let c,peer,essai;const relance=ms=>{clearTimeout(essai);essai=setTimeout(va,ms)};
  const va=()=>{if(c&&c.open)return;if(peer.disconnected&&!peer.destroyed)peer.reconnect();try{c&&c.close()}catch{}const k=c=peer.connect(PRE+code,{reliable:true});if(!k){relance(4000);return}
    k.on('open',()=>clearTimeout(essai));k.on('data',d=>{if(k===c&&d&&typeof d==='object')recu(d)});k.on('close',()=>{if(k===c)relance(2500)});relance(12000)};
  const cree=()=>{peer=new Peer();peer.on('open',va);peer.on('error',e=>{if(e.type==='peer-unavailable'){if(!now)attente('Le meneur n’est pas encore là','La page réessaie toute seule. Vérifie le code '+code+' si l’attente dure.');relance(4000)}else if(peer.destroyed)setTimeout(cree,4000);else relance(4000)})};
  cree();addEventListener('visibilitychange',()=>{if(!document.hidden&&!(c&&c.open)&&peer.open)va()});
}
async function parSite(){
  const code=()=>decodeURIComponent(location.hash.slice(1)).toUpperCase();
  addEventListener('hashchange',()=>location.reload());
  if(/^[A-Z2-9]{5}$/.test(code()))return rejoint(code());
  attente('Autour de la table','Entre le code donné par le meneur, ou ouvre ta partie.',true);
  $('f-code').onsubmit=e=>{e.preventDefault();const c=$('code').value.trim().toUpperCase();if(/^[A-Z2-9]{5}$/.test(c))location.hash=c;else $('att-p').textContent='Le code compte cinq lettres ou chiffres.'};
  $('fichier').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const p=JSON.parse(await f.text());if(p.jeu!=='mitterland')throw 0;coffre('readwrite',s=>s.put(p,'partie')).catch(()=>{});ouvre(p)}catch{$('att-p').textContent='Ce fichier n’est pas un fichier de partie. Choisis « partie-mitterland.json ».'}};
  $('essai').onclick=async()=>{$('essai').disabled=true;$('att-p').textContent='Chargement de la carte test…';try{const q=await fetch('essai.json');if(!q.ok)throw 0;ouvre(await q.json())}catch{$('att-p').textContent='La carte test n’a pas pu être chargée. Vérifie la connexion et réessaie.';$('essai').disabled=false}};
  try{const p=await coffre('readonly',s=>s.get('partie'));if(p){$('reprendre').hidden=false;$('reprendre').onclick=()=>ouvre(p)}}catch{}
}
document.body.classList.add('joueur');
window.claude&&window.claude.use?parClaude():parSite();
}
