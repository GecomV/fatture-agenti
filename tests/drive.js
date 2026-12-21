// Prova del salvataggio automatico su Google Drive, con un finto Google Drive (nessun accesso vero a Google).
// Due "dispositivi" (due browser separati) condividono lo stesso Drive finto.
const path=require('path');
module.exports=async function(chromium){
 const U='file://'+path.resolve(__dirname,'..','index.html');
 const F={}; let n=0; const nuovo=()=>'id'+(++n);
 const lista=q=>Object.values(F).filter(f=>!f.trashed).filter(f=>{
   let ok=true; const m1=q.match(/name='([^']*)'/), m2=q.match(/name contains '([^']*)'/), m3=q.match(/'([^']*)' in parents/);
   if(m1) ok=ok&&f.name===m1[1]; if(m2) ok=ok&&f.name.includes(m2[1]); if(m3) ok=ok&&f.parents.includes(m3[1]);
   if(q.includes("mimeType='application/vnd.google-apps.folder'")) ok=ok&&f.mimeType==='application/vnd.google-apps.folder';
   return ok; }).sort((a,b)=>b.t-a.t);
 const meta=f=>({id:f.id,name:f.name,version:String(f.version),modifiedTime:new Date(f.t).toISOString()});
 const H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'*','Content-Type':'application/json'};
 async function drive(route){
   const r=route.request(), u=new URL(r.url()), m=r.method(), p=u.pathname, j=o=>route.fulfill({status:200,headers:H,body:JSON.stringify(o)});
   if(m==='OPTIONS') return route.fulfill({status:204,headers:H});
   if((r.headers()['authorization']||'')!=='Bearer tok') return route.fulfill({status:401,headers:H,body:'{}'});
   let x;
   if(p==='/drive/v3/files' && m==='GET') return j({files:lista(u.searchParams.get('q')).map(meta)});
   if(p==='/drive/v3/files' && m==='POST'){ const b=JSON.parse(r.postData()); x={id:nuovo(),name:b.name,mimeType:b.mimeType,parents:[],version:1,t:Date.now()}; F[x.id]=x; return j({id:x.id}); }
   if((x=p.match(/^\/drive\/v3\/files\/(\w+)$/))){ const f=F[x[1]]; if(!f) return route.fulfill({status:404,headers:H,body:'{}'});
     if(m==='DELETE'){ delete F[f.id]; return route.fulfill({status:204,headers:H}); }
     return u.searchParams.get('alt')==='media' ? route.fulfill({status:200,headers:H,body:f.body}) : j(meta(f)); }
   if((x=p.match(/^\/upload\/drive\/v3\/files\/(\w+)$/)) && m==='PATCH'){ const f=F[x[1]]; f.body=r.postData(); f.version++; f.t=Date.now(); return j(meta(f)); }
   if(p==='/upload/drive/v3/files' && m==='POST'){ const parti=r.postData().split(/--fa\d+/); const md=JSON.parse(parti[1].split('\r\n\r\n')[1]); const corpo=parti[2].split('\r\n\r\n').slice(1).join('\r\n\r\n').replace(/\r\n$/,'');
     x={id:nuovo(),name:md.name,mimeType:md.mimeType,parents:md.parents,version:1,t:Date.now(),body:corpo}; F[x.id]=x; return j(meta(x)); }
   return route.fulfill({status:400,headers:H,body:'{"errore":"'+m+' '+p+'"}'});
 }
 const GIS="window.google={accounts:{oauth2:{initTokenClient:c=>({requestAccessToken:()=>setTimeout(()=>c.callback({access_token:'tok',expires_in:3600}),5)})}}};";
 const b=await chromium.launch(), errs=[];
 const disp=async()=>{ const ctx=await b.newContext(); const pg=await ctx.newPage(); pg.on('pageerror',e=>errs.push(e.message));
   const dlg=[]; pg.on('dialog',d=>{dlg.push(d.message()); d.accept();}); pg._dlg=dlg;
   await ctx.route('https://accounts.google.com/**',r=>r.fulfill({status:200,contentType:'text/javascript',body:GIS}));
   await ctx.route('https://www.googleapis.com/**',drive);
   await pg.goto(U); return pg; };
 const collega=pg=>pg.evaluate(async()=>{ location.hash='#altro'; await new Promise(r=>setTimeout(r,50)); const g=document.getElementById('gcid'); if(g) g.value='prova.apps.googleusercontent.com'; await driveCollega(); return {st:driveStato,err:driveErrore,n:S.fatture.length+S.mandanti.length}; });
 const A=await disp();
 await A.goto(U+'#altro'); await A.click('text=Carica dati di esempio');
 const nA=await A.evaluate(()=>S.mandanti.length);
 const ca=await collega(A);
 const datiDrive=()=>{ const f=Object.values(F).find(f=>f.name==='fatture-agenti-dati.json'); return f?JSON.parse(f.body).dati:null; };
 const r=[ca.st, !!datiDrive() && datiDrive().mandanti.length===nA, Object.values(F).some(f=>f.name.startsWith('fatture-agenti-copia-'))];
 const B=await disp(); const cb=await collega(B);
 r.push(cb.st, await B.evaluate(()=>S.mandanti.length)===nA);
 // modifica su B -> arriva su A
 await B.evaluate(()=>{ S.mandanti.push({id:'mB',nome:'Nuova da B',accordi:[]}); salva(); });
 await B.waitForTimeout(3600);
 r.push(datiDrive().mandanti.some(m=>m.id==='mB'));
 await A.evaluate(()=>sincronizza()); await A.waitForTimeout(200);
 r.push(await A.evaluate(()=>S.mandanti.some(m=>m.id==='mB')));
 // conflitto: modifiche su entrambi, A salva per primo, B sceglie i propri dati (OK)
 await A.evaluate(()=>{ S.mandanti.push({id:'mA2',nome:'Da A',accordi:[]}); salva(); clearTimeout(driveTimer); return sincronizza(); });
 await B.evaluate(()=>{ S.mandanti.push({id:'mB2',nome:'Da B',accordi:[]}); salva(); clearTimeout(driveTimer); return sincronizza(); });
 const d=datiDrive();
 r.push(B._dlg.some(t=>t.includes('Ci sono modifiche sia')), d.mandanti.some(m=>m.id==='mB2') && !d.mandanti.some(m=>m.id==='mA2'),
   Object.values(F).some(f=>f.name.startsWith('fatture-agenti-conflitto-drive-') && JSON.parse(f.body).dati.mandanti.some(m=>m.id==='mA2')));
 // dati di esempio su A: scollega Drive e non tocca i dati su Drive
 const prima=Object.values(F).find(f=>f.name==='fatture-agenti-dati.json').version;
 await A.evaluate(()=>{ window.confirm=()=>true; caricaDemo(); }); await A.waitForTimeout(3600);
 r.push(await A.evaluate(()=>SY.attivo===false), Object.values(F).find(f=>f.name==='fatture-agenti-dati.json').version===prima);
 // riapertura di B: legge e resta collegato
 await B.reload(); await B.waitForTimeout(500);
 r.push(await B.evaluate(()=>SY.attivo&&driveStato==='ok'&&S.mandanti.some(m=>m.id==='mB2')), await B.evaluate(()=>document.getElementById('hdrDrive').textContent));
 await b.close();
 return {r,errs};
};
