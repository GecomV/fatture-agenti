// Prova dell'importazione delle fatture già inviate: file .xml, .xml.p7m (firmato, anche "a blocchi") e .zip.
// Usa i file XML creati da prova.js in tests/out/ e openssl/zip per preparare le varianti.
const path=require('path'), fs=require('fs'), {execSync}=require('child_process');
module.exports=async function(chromium){
 const out=path.join(__dirname,'out'), U='file://'+path.resolve(__dirname,'..','index.html');
 const sh=c=>execSync(c,{cwd:out,stdio:'pipe'});
 sh('openssl req -x509 -newkey rsa:2048 -nodes -keyout k.pem -out c.pem -days 2 -subj "/CN=Prova"');
 sh('openssl cms -sign -binary -nodetach -outform DER -in fattura2.xml -signer c.pem -inkey k.pem -out fattura2.xml.p7m');
 sh('openssl cms -sign -binary -nodetach -stream -outform DER -in fattura3.xml -signer c.pem -inkey k.pem -out fattura3.xml.p7m');
 sh('rm -f pacco.zip && zip -q pacco.zip fattura4.xml fattura5.xml');
 const b=await chromium.launch(), pg=await b.newPage(), errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('dialog',d=>d.accept());
 await pg.goto(U+'#altro'); await pg.click('text=Carica dati di esempio');
 await pg.evaluate(()=>{ S.fatture=[]; S.provvigioni=[]; S.mandanti=[]; salva(); location.hash='#fatture'; });
 const imp=async files=>{ await pg.setInputFiles('#fileImp',files.map(f=>path.join(out,f))); await pg.waitForSelector('#modal h2'); await pg.waitForTimeout(100);
   const t=await pg.evaluate(()=>document.querySelector('#modal').textContent); await pg.evaluate(()=>chiudiModal()); return t; };
 const t1=await imp(['fattura1.xml','fattura2.xml.p7m','fattura3.xml.p7m','pacco.zip']);
 const r=await pg.evaluate(()=>({n:S.fatture.length, nc:S.fatture.filter(isNC).map(f=>!!f.rif), m:S.mandanti.map(m=>[m.nome,m.rapporto]), p:S.provvigioni.length,
   ena:S.fatture.map(f=>f.calc.enasarco), pag:S.fatture.filter(f=>!isNC(f)).every(f=>f.pagata), sdi:S.fatture.every(f=>f.sdi.stato==='consegnata'),
   xml:S.fatture.every(f=>f.xmlOriginale&&f.xmlOriginale.includes('FatturaElettronica'))}));
 const t2=await imp(['fattura1.xml','pacco.zip']);
 const n2=await pg.evaluate(()=>S.fatture.length);
 for(const p of ['fatture','riepiloghi','scadenze','mandanti','home']) await pg.goto(U+'#'+p);
 await b.close(); ['k.pem','c.pem'].forEach(f=>fs.rmSync(path.join(out,f),{force:true}));
 return {r, t1:t1.includes('5 documenti importati'), t2:t2.includes('già presenti'), n2, errs};
};
