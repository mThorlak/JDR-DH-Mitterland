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
$('montrer').onclick=()=>{const m=maps[cur],s=step;envoie(async()=>lien.petit&&lien.petit(m,s)||paquet(m,s,true,await charge(cle(m,s,true))))};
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

/* 2. Sur un site web, sans compte : plusieurs relais publics à la fois (MQTT et ntfy), le premier qui répond suffit. Tout est chiffré avec le code de la partie. */
const LETTRES='ABCDEFGHJKMNPQRSTUVWXYZ23456789',FORME=/^[A-Z2-9]{8}$/;
const RELAIS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const biblio=()=>window.mqtt?Promise.resolve():new Promise((o,n)=>{const s=h('script');s.src='https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js';s.onload=o;s.onerror=()=>n(Error('biblio'));document.head.append(s)});
const coffre=(mode,f)=>new Promise((o,n)=>{const q=indexedDB.open('table-mitterland',1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onerror=()=>n(q.error);q.onsuccess=()=>{const r=f(q.result.transaction('p',mode).objectStore('p'));r.onsuccess=()=>o(r.result);r.onerror=()=>n(r.error)}});
const codeMJ=()=>{let c;try{c=localStorage.getItem('table-code-8')}catch{}if(!FORME.test(c||'')){c=[...crypto.getRandomValues(new Uint8Array(8))].map(n=>LETTRES[n%LETTRES.length]).join('');try{localStorage.setItem('table-code-8',c)}catch{}}return c};
const b64=u=>{let t='';for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(t)},oct=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));

const ouvrePlan=async p=>{const u=new Uint8Array(await(async()=>{for(let i=0;;i++)try{const x=await fetch('plans/'+p.f+'.bin');if(!x.ok)throw Error('plan '+x.status);return await x.arrayBuffer()}catch(e){if(i>3)throw e;await new Promise(o=>setTimeout(o,1200))}})()),c=await crypto.subtle.importKey('raw',oct(p.k),'AES-GCM',false,['decrypt']);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},c,u.subarray(12))))};
let attendu=0;const recuJoueur=async p=>{const n=++attendu;if(!(p&&p.f))return recu(p);if(!/^[0-9a-f]{20}$/.test(p.f))return;try{const d=await ouvrePlan(p);if(n===attendu)recu(d)}catch{if(n===attendu&&!now)attente('Plan introuvable','Le plan n’a pas pu être chargé. Vérifie ta connexion, puis recharge la page.')}};

async function canal(code,{plan,etat,joueur}){
  const te=new TextEncoder(),td=new TextDecoder(),sel=te.encode('table-mitterland');
  const base=await crypto.subtle.importKey('raw',te.encode(code),'PBKDF2',false,['deriveBits','deriveKey']),pb=i=>({name:'PBKDF2',hash:'SHA-256',salt:new Uint8Array([...sel,i]),iterations:150000});
  const cleAes=await crypto.subtle.deriveKey(pb(1),base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  const nom='table-mitterland/'+[...new Uint8Array(await crypto.subtle.deriveBits(pb(2),base,128))].map(x=>x.toString(16).padStart(2,'0')).join('');
  const moi=Math.random().toString(36).slice(2,12),NT='https://ntfy.sh/'+nom.replace('table-mitterland/','tm-');let dernier=0,dernierM=null,ntOK=false;const echos=new Map();
  const recoit=async t=>{try{const u=oct(t),d=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.subarray(0,12)},cleAes,u.subarray(12))));if(!(d.q>dernier))return;dernier=d.q;plan(d.p)}catch{}};
  const vus=new Map();let cbN=()=>{};const compte=()=>{const t=Date.now();for(const[k,v]of vus)if(t>v)vus.delete(k);cbN(vus.size)};
  const presence=(id,la,ms=50000)=>{la?vus.set(id,Math.max(vus.get(id)||0,Date.now()+ms)):vus.delete(id);compte()};
  let cs=[];const dit=()=>etat(cs.filter(c=>c.connected).length+(ntOK?1:0),RELAIS.length+1);
  // relais ntfy, sur le port web ordinaire
  let att=null,neuf=0;const flux=(suite,f)=>{const es=new EventSource(NT+suite+'/sse?since=12h');es.onopen=()=>{ntOK=true;dit()};es.onerror=()=>{ntOK=false;dit()};es.onmessage=e=>{try{f(JSON.parse(e.data))}catch{}}};
  flux('',m=>{const q=+m.title;const eo=echos.get(q);if(eo){echos.delete(q);eo()}if(!(q>dernier&&q>neuf))return;neuf=q;clearTimeout(att);att=setTimeout(async()=>{if(q<=dernier)return;if(!m.attachment)return recoit(m.message);for(let i=0;i<3;i++)try{const x=await fetch(m.attachment.url);if(x.ok){recoit(await x.text());return}}catch{await new Promise(o=>setTimeout(o,1500))}},400)});
  // petit message : requête simple, puis balise image si elle est filtrée ; l’écho du relais fait foi
  const poste=(suite,titre,corps)=>{if(corps.length>=3000)return fetch(NT+suite+'?filename=plan.txt&title='+titre,{method:'POST',body:corps}).then(x=>{if(!x.ok)throw Error('ntfy '+x.status)});
    const u=NT+suite+'/publish?title='+titre+'&message='+encodeURIComponent(corps),e=new Promise(o=>echos.set(titre,o));
    return Promise.race([e,fetch(u).then(x=>{if(!x.ok)throw Error('ntfy '+x.status)}).catch(()=>{new Image().src=u;return e})])};
  if(joueur){const la=()=>cs.some(c=>c.connected)||poste('-j','j',moi).catch(()=>{});setTimeout(la,3500);setInterval(la,600000)}
  else flux('-j',m=>{const reste=m.time*1000+660000-Date.now();if(reste>0&&/^[a-z0-9]{5,12}$/.test(m.message||''))presence(m.message,true,reste)});
  // relais MQTT
  biblio().then(()=>{cs=RELAIS.map(u=>{const o={clientId:'tm-'+moi+Math.random().toString(36).slice(2,6),reconnectPeriod:4000,connectTimeout:10000,keepalive:30,clean:true,queueQoSZero:false};
    if(joueur)o.will={topic:nom+'/j/'+moi,payload:'0',qos:0,retain:false};const c=mqtt.connect(u,o);
    c.on('connect',()=>{c.subscribe(joueur?nom+'/plan':[nom+'/plan',nom+'/j/+'],{qos:1});if(joueur)c.publish(nom+'/j/'+moi,'1');else if(dernierM)c.publish(nom+'/plan',dernierM,{qos:1,retain:true});dit()});
    c.on('close',dit);c.on('error',()=>{});
    c.on('message',(t,m)=>{const x=td.decode(m);if(t.startsWith(nom+'/j/'))presence(t.slice(nom.length+3),x==='1');else recoit(x)});return c})}).catch(()=>{});
  const bat=()=>{if(joueur)cs.forEach(c=>c.connected&&c.publish(nom+'/j/'+moi,'1'));else compte()};setInterval(bat,15000);
  addEventListener('visibilitychange',()=>{if(!document.hidden){cs.forEach(c=>c.connected||c.reconnect());bat()}});
  return{nombre:f=>{cbN=f;compte()},envoie:async p=>{const iv=crypto.getRandomValues(new Uint8Array(12)),q=Math.max(Date.now(),dernier+1),x=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},cleAes,te.encode(JSON.stringify({q,p})))),t=new Uint8Array(12+x.length);t.set(iv);t.set(x,12);dernier=q;const m=dernierM=b64(t);
    await Promise.any([new Promise((o,n)=>setTimeout(()=>n(Error('delai')),15000)),poste('',q,m),...cs.filter(c=>c.connected).map(c=>new Promise((o,n)=>c.publish(nom+'/plan',m,{qos:1,retain:true},e=>e?n(e):o())))])}};
}
const accueil=()=>location.replace(location.pathname);

async function ouvre(partie){
  const code=codeMJ();let k=null,relie=false;
  lien={charge:async c=>{if(!partie.img[c])throw Error('absent');return partie.img[c]},petit:(m,s)=>{const x=partie.packs&&partie.packs[m.id+'-'+s];return x&&{id:m.id,step:s,f:x.f,k:x.k}},envoie:p=>{if(!k)throw Error('ferme');return k.envoie(p)}};
  meneur(partie.maps);$('invite').hidden=false;$('invite-code').textContent=code;const nb=m=>$('nb').textContent=m;nb('Connexion…');
  let sorti=false;const sort=async()=>{if(sorti)return;sorti=true;$('retour').disabled=true;$('retour').textContent='Fermeture…';if(k&&now&&now.id)try{await Promise.race([k.envoie({id:''}),new Promise(o=>setTimeout(o,2500))])}catch{}accueil()};
  $('retour').hidden=false;$('retour').onclick=sort;history.pushState({mj:1},'');addEventListener('popstate',sort);
  $('copier').onclick=async()=>{const u=location.href.split('#')[0]+'#'+code;try{await navigator.clipboard.writeText(u);$('copier').textContent='Lien copié'}catch{$('copier').textContent=u}setTimeout(()=>$('copier').textContent='Copier le lien des joueurs',2500)};
  try{let n=0,det='';const dit=()=>nb(relie?(n?n+(n>1?' joueurs connectés':' joueur connecté'):'Aucun joueur connecté')+det:'Connexion en cours…');
    k=await canal(code,{plan:d=>{if(d&&d.id&&!maps.some(m=>m.id===d.id)){envoie(async()=>({id:''}));return}now=d;barre()},etat:(v,t)=>{relie=v>0;det=' ('+v+' relais sur '+t+')';dit()}});k.nombre(v=>{n=v;if(relie)dit()});
    setTimeout(()=>{if(!relie)nb('Le relais ne répond pas. Vérifie ta connexion internet.')},15000)}
  catch{nb('Pas de connexion internet. Reviens à l’accueil pour réessayer.')}
}
async function rejoint(code){
  attente('En route vers la table','Connexion à la partie '+code+'…');$('retour').hidden=false;$('retour').onclick=accueil;
  try{let relie=false,deja=false;const dit=()=>{if(!now)relie?attente(...ATT):deja&&attente('Connexion perdue','Nouvel essai en cours. Vérifie ta connexion internet.')};
    await canal(code,{joueur:true,plan:recuJoueur,etat:n=>{const v=n>0;if(v!==relie){relie=v;dit();deja=true}}});
    setTimeout(()=>{if(!relie)attente('Le relais ne répond pas','La page réessaie toute seule. Vérifie ta connexion internet.')},15000)}
  catch{attente('Pas de connexion','Vérifie ta connexion internet, puis recharge la page.')}
}
async function parSite(){
  const code=()=>decodeURIComponent(location.hash.slice(1)).toUpperCase();
  addEventListener('hashchange',()=>location.reload());
  if(FORME.test(code()))return rejoint(code());
  attente('Autour de la table','Entre le code donné par le meneur, ou ouvre ta partie.',true);
  $('f-code').onsubmit=e=>{e.preventDefault();const c=$('code').value.trim().toUpperCase();if(FORME.test(c))location.hash=c;else $('att-p').textContent='Le code compte huit lettres ou chiffres.'};
  $('fichier').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const p=JSON.parse(await f.text());if(p.jeu!=='mitterland')throw 0;coffre('readwrite',s=>s.put(p,'partie')).catch(()=>{});ouvre(p)}catch{$('att-p').textContent='Ce fichier n’est pas un fichier de partie. Choisis « partie-mitterland.json ».'}};
  $('essai').onclick=async()=>{$('essai').disabled=true;$('att-p').textContent='Chargement de la carte test…';try{const q=await fetch('essai.json');if(!q.ok)throw 0;ouvre(await q.json())}catch{$('att-p').textContent='La carte test n’a pas pu être chargée. Vérifie la connexion et réessaie.';$('essai').disabled=false}};
  try{const p=await coffre('readonly',s=>s.get('partie'));if(p){$('reprendre').hidden=false;$('reprendre').onclick=()=>ouvre(p)}}catch{}
}
document.body.classList.add('joueur');
window.claude&&window.claude.use?parClaude():parSite();
}
