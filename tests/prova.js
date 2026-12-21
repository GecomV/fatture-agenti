// Prova automatica di Fatture Agenti: node tests/prova.js
// Crea fatture di esempio (ordinario, mandante UE, forfettario) e salva i file XML in tests/out/.
// Controllo con lo schema ufficiale (Python + lxml), scaricando lo schema 1.2.2, ad es. da
// https://raw.githubusercontent.com/phax/ph-fatturapa/master/docs/1.2.2/Schema_del_file_xml_FatturaPA_v1.2.2.xsd
// e togliendo l'import di xmldsig e il riferimento a ds:Signature.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{
 const out=path.join(__dirname,'out'); fs.mkdirSync(out,{recursive:true});
 const U='file://'+path.resolve(__dirname,'..','index.html');
 const b=await chromium.launch(); const pg=await b.newPage({viewport:{width:1200,height:900}});
 const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('dialog',d=>d.accept(d.defaultValue()));
 await pg.goto(U+'#altro'); await pg.click('text=Carica dati di esempio');
 const ris=await pg.evaluate(()=>{
   const crea=(mid)=>{ location.hash='#fatture'; nuovaFattura(); document.querySelector('#modal [name=mandanteId]').value=mid; aggFattura(); salvaFattura(); chiudiModal(); };
   const [m1,m2]=S.mandanti;
   crea(m1.id);
   m2.iva='ue'; m2.nazione='DE'; m2.piva='DE123456789'; crea(m2.id);
   S.impostazioni.regime='forfettario'; m2.iva='normale'; m2.nazione='IT'; m2.piva='11223344556';
   S.provvigioni.push({id:'p-x',fatturaId:null,data:S.provvigioni[0].data,mandanteId:m2.id,provvigione:500,modo:'manuale'}); crea(m2.id);
   // note di credito: parziale sulla fattura 1, totale sulla fattura 3 (con provvigioni rimesse da fatturare)
   const nc=(fid,tipo,imp)=>{ formNC(fid); document.querySelector('#modal [name=tipoNC]').value=tipo; if(imp) document.querySelector('#modal [name=importo]').value=imp; document.querySelector('#modal [name=motivo]').value='Prova'; aggNC(fid); salvaNC(fid); chiudiModal(); };
   const [f1,,f3]=S.fatture; nc(f1.id,'parziale','100'); nc(f3.id,'totale');
   if(residuo(f1,'provv')!==r2(f1.calc.provv-100)) throw new Error('residuo parziale errato');
   if(!stornata(f3)) throw new Error('fattura 3 non stornata');
   if(S.provvigioni.find(p=>p.id==='p-x').fatturaId!==null) throw new Error('provvigione non liberata');
   const sc=elencoScadenze(new Date().getFullYear());
   if(!sc.some(x=>x.tipo==='Enasarco')||!sc.some(x=>x.tipo==='FIRR')) throw new Error('scadenze mancanti');
   const q=sc.filter(x=>x.tipo==='Enasarco'); if(q.some(x=>x.totale<0)) throw new Error('scadenza negativa');
   return S.fatture.map((f,k)=>{ f.progressivoXml='0000'+(k+1); return {n:f.numero,netto:f.calc.netto,xml:xmlFattura(f),dic:dicitureDi(f)}; });
 });
 ris.forEach((r,k)=>{ fs.writeFileSync(path.join(out,`fattura${k+1}.xml`),r.xml); console.log(r.n,'netto',r.netto,'|',r.dic.length,'diciture'); });
 for(const p of ['home','provvigioni','fatture','mandanti','clienti','riepiloghi','altro','impostazioni','aiuto','aspetto','diciture','scadenze']){ await pg.goto(U+'#'+p); }
 console.log(errs.length?'ERRORI: '+errs.join(' / '):'Nessun errore'); await b.close(); process.exit(errs.length?1:0);
})();
