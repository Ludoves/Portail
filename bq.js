// Socle commun Boussiquet : connexion unique (même mémoire du navigateur pour toutes les applis du compte GitHub)
(function(){
const URL_SB='https://yuvjoeqbgskqdgfxfbzk.supabase.co',CLE='sb_publishable_7XlWngCIfTFvOS4mEwE2zA_gjZ9g2wJ',K='bq_session';
const bq=window.bq={
 PORTAIL:'/Portail/',
 get token(){try{return localStorage.getItem(K)}catch(e){return null}},
 async rpc(f,a={}){let r,t;try{r=await fetch(URL_SB+'/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:CLE,'Content-Type':'application/json'},body:JSON.stringify(a)});t=await r.text()}catch(e){throw Error('Réseau : base injoignable ('+e.message+')')}
  if(!r.ok){let m;try{m=JSON.parse(t).message||t}catch{m=t.slice(0,200)}throw Error(m)}return t?JSON.parse(t):null},
 async login(nom,mdp){const r=await bq.rpc('core_login',{p_nom:nom,p_mdp:mdp,p_appareil:navigator.userAgent});if(r.erreur)throw Error(r.erreur);localStorage.setItem(K,r.token);return r},
 moi:()=>bq.rpc('core_moi',{p_token:bq.token}),
 async logout(){try{await bq.rpc('core_logout',{p_token:bq.token})}catch(e){}try{localStorage.removeItem(K)}catch(e){}location.href=bq.PORTAIL},
 // À appeler au démarrage de chaque appli : renvoie {nom,droits} ou redirige vers le portail
 async garde(app){
  if(!bq.token){location.href=bq.PORTAIL+'?retour='+encodeURIComponent(location.pathname);return null}
  try{const m=await bq.moi();if(m.changer){location.href=bq.PORTAIL;return null}
   if(app&&!m.droits[app]){document.body.innerHTML='<p style="padding:24px;font:16px sans-serif">Accès non autorisé à cette application. <a href="'+bq.PORTAIL+'">Retour</a></p>';return null}
   return m}
  catch(e){if(/Session/.test(e.message)){try{localStorage.removeItem(K)}catch(x){}location.href=bq.PORTAIL;return null}throw e}}
};
// Recherche en tapant : transforme un champ texte en liste déroulante filtrée (sans accents ni majuscules)
const nz=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),es=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
bq.combo=function(inp,items,onPick){if(!inp||inp._bqc)return;inp._bqc=1;inp.autocomplete='off';const box=document.createElement('div');box.className='bqc';box.hidden=true;document.body.append(box);let cur=[];
 const show=()=>{const q=nz(inp.value).split(/\s+/).filter(Boolean);cur=items().filter(x=>{const k=nz(x.label+' '+(x.key||''));return q.every(w=>k.includes(w))}).slice(0,40);
  box.innerHTML=cur.map((x,i)=>'<div data-i="'+i+'">'+es(x.label)+(x.adresse?'<small>'+es(x.adresse)+'</small>':'')+'</div>').join('')||'<div class="none">Aucun résultat</div>';
  const r=inp.getBoundingClientRect();Object.assign(box.style,{left:r.left+'px',top:(r.bottom+2)+'px',width:r.width+'px',maxHeight:Math.max(140,innerHeight-r.bottom-14)+'px'});box.hidden=false};
 inp.addEventListener('input',show);inp.addEventListener('focus',show);inp.addEventListener('blur',()=>setTimeout(()=>{box.hidden=true},200));
 box.addEventListener('pointerdown',e=>{const d=e.target.closest('[data-i]');if(!d)return;e.preventDefault();const x=cur[+d.dataset.i];inp.value=x.label;box.hidden=true;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));onPick&&onPick(x)})};
// Charte commune et bouton Accueil sur toutes les applications
bq.accueil=function(){if(document.querySelector('.bqhome')||/\/Portail\/(index\.html)?$/.test(location.pathname))return;
 const a=document.createElement('a');a.className='bqhome';a.href=bq.PORTAIL;a.title='Accueil';a.setAttribute('aria-label','Accueil');a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/></svg>';
 const h=document.querySelector('header');if(h)h.append(a);else{a.classList.add('fl');document.body.append(a)}};
if(!document.querySelector('link[href$="theme.css"]')){const l=document.createElement('link');l.rel='stylesheet';l.href=bq.PORTAIL+'theme.css';document.head.append(l)}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',bq.accueil):bq.accueil();
})();
