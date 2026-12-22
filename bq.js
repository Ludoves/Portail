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
};})();
