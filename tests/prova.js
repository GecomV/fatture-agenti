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
 // Massimale Enasarco 2026 plurimandatario (30.478 €): 20.000 + 15.000 (parziale) + 5.000 (già raggiunto); provvigione 2025 a parte
 const mas=await pg.evaluate(()=>{
   S.impostazioni.regime='ordinario'; const m=S.mandanti[0]; const y=2026;
   const add=(id,d,v)=>S.provvigioni.push({id,fatturaId:null,data:d,mandanteId:m.id,provvigione:v,modo:'manuale'});
   const fat=(dal,al,data)=>{ location.hash='#fatture'; nuovaFattura(); const q=n=>document.querySelector('#modal [name='+n+']');
     q('mandanteId').value=m.id; q('dal').value=dal; q('al').value=al; q('data').value=data; aggFattura(); salvaFattura(); chiudiModal(); return S.fatture[S.fatture.length-1]; };
   add('m1',`${y}-06-01`,20000); add('m2',`${y}-07-01`,15000); add('m3',`${y}-08-01`,5000); add('m4','2025-12-15',1000);
   const a=fat(`${y}-06-01`,`${y}-06-01`,`${y}-06-30`), b=fat(`${y}-07-01`,`${y}-07-01`,`${y}-07-31`), c=fat(`${y}-08-01`,`${y}-08-01`,`${y}-08-31`), d=fat('2025-12-15','2025-12-15',`${y}-09-01`);
   return {usato:enasarcoGiaUsato(m.id,y,null),a:[a.calc.baseEnasarco,a.calc.enasarco],b:[b.calc.baseEnasarco,b.calc.enasarco],c:[c.calc.baseEnasarco,c.calc.enasarco,c.diciture.join(' ')],d:[d.calc.compEna,d.calc.massimale,d.calc.enasarco],xc:xmlFattura(Object.assign(c,{progressivoXml:'000MX'}))};
 });
 console.log('massimale', JSON.stringify([mas.a,mas.b,mas.c.slice(0,2),mas.d]));
 if(mas.a[0]!==20000||Math.abs(mas.usato-30478)>0.01||mas.b[0]>=15000||mas.c[0]!==0||mas.c[1]!==0||mas.d[0]!==2025||mas.d[1]!==30057) { console.log('ERRORE massimale'); process.exit(1); }
 if(mas.xc.includes('RT04')||!mas.c[2].includes('Massimale')) { console.log('ERRORE massimale XML/diciture'); process.exit(1); }
 fs.writeFileSync(path.join(out,'massimale.xml'),mas.xc);
 // Minimale Enasarco 2026 plurimandatario (515 €): mandante con 1.000 € di provvigioni (contributi 170 €) -> integrazione 345, tua quota 172,50;
 // mandato iniziato a settembre (2 trimestri) -> minimale 257,50; mandante senza provvigioni -> niente
 const mn=await pg.evaluate(()=>{
   S.impostazioni.tipoAgente='plurimandatario'; const y=2026;
   const nm=(nome,ini)=>{ const m={id:'mn-'+nome,nome,piva:'01234567890',indirizzo:'Via Prova 1',cap:'00100',comune:'Roma',provincia:'RM',nazione:'IT',iva:'normale',ritenuta:true,enasarco:true,accordi:[],inizioMandato:ini||''}; S.mandanti.push(m); return m; };
   const A=nm('Minimo A'), B=nm('Minimo B',`${y}-09-15`), C=nm('Minimo C');
   const fat=(m,d,v)=>{ S.provvigioni.push({id:'pv'+m.id,fatturaId:null,data:d,mandanteId:m.id,provvigione:v,modo:'manuale'}); location.hash='#fatture'; nuovaFattura(); const q=n=>document.querySelector('#modal [name='+n+']');
     q('mandanteId').value=m.id; q('dal').value=d; q('al').value=d; q('data').value=d; aggFattura(); salvaFattura(); chiudiModal(); };
   fat(A,`${y}-03-10`,1000); fat(B,`${y}-10-10`,1000);
   const sc=elencoScadenze(y).filter(x=>x.key.startsWith('min-')&&x.nome.startsWith('Minimo'));
   return {a:minimaleMandante(A.id,y), b:minimaleMandante(B.id,y), c:minimaleMandante(C.id,y), sc:sc.map(x=>[x.nome,x.scadenza,x.totale])};
 });
 console.log('minimale', JSON.stringify([[mn.a.minimo,mn.a.contributi,mn.a.integrazione,mn.a.quota],[mn.b.trim,mn.b.minimo,mn.b.integrazione],mn.c,mn.sc]));
 if(mn.a.integrazione!==345||mn.a.quota!==172.5||mn.b.trim!==2||mn.b.minimo!==257.5||mn.b.integrazione!==87.5||mn.c!==null||mn.sc.length!==2||mn.sc[0][1]!=='2027-02-20') { console.log('ERRORE minimale'); process.exit(1); }
 // Invio SdI tramite portale: da inviare -> inviata -> scartata (ricevuta NS) -> nuovo invio -> consegnata (ricevuta RC)
 const sdi=await pg.evaluate(()=>{
   const f=S.fatture.find(x=>!x.annullata&&x.sdi&&x.sdi.stato==='da inviare'&&!isNC(x)); const r=[f.sdi.stato];
   vediFattura(f.id); guidaSdi(f.id); const n1=scaricaXml(f.id); setSdi(f.id,'inviata',{id:'123'}); r.push(f.sdi.stato);
   const ric=(tipo,nome,extra)=>`<?xml version="1.0"?><ns3:${tipo} xmlns:ns3="http://www.fatturapa.gov.it/sdi/messaggi/v1.0" versione="1.0"><IdentificativoSdI>4567</IdentificativoSdI><NomeFile>${nome}</NomeFile><DataOraRicezione>2026-12-21T10:00:00.000+01:00</DataOraRicezione>${extra||''}</ns3:${tipo}>`;
   const x1=applicaRicevuta(ric('NotificaScarto',n1,'<ListaErrori><Errore><Codice>00305</Codice><Descrizione>IdFiscaleIVA del CessionarioCommittente non valido</Descrizione></Errore></ListaErrori>'));
   r.push(f.sdi.stato, f.sdi.errori);
   window.confirm=()=>true; preparaReinvio(f.id); r.push(f.sdi.stato);
   const n2=scaricaXml(f.id); r.push(n1!==n2);
   const x2=applicaRicevuta(ric('RicevutaConsegna',n2,'<DataOraConsegna>2026-12-21T11:00:00.000+01:00</DataOraConsegna>')); r.push(f.sdi.stato, f.sdi.id, x1.ok&&x2.ok);
   r.push(applicaRicevuta(ric('RicevutaConsegna','IT00000000000_ZZZZZ.xml')).ok, applicaRicevuta('non xml').ok);
   vediFattura(f.id); r.push(!!document.querySelector('#modal').textContent.includes('Consegnata alla mandante')); chiudiModal();
   return r;
 });
 console.log('sdi', JSON.stringify(sdi));
 if(JSON.stringify(sdi)!==JSON.stringify(['da inviare','inviata','scartata','00305 IdFiscaleIVA del CessionarioCommittente non valido','da inviare',true,'consegnata','4567',true,false,false,true])) { console.log('ERRORE sdi'); process.exit(1); }
 // Riapertura dell'app con dati salvati (anche nel formato delle versioni vecchie): devono essere letti senza errori
 const dialoghi=[]; pg.on('dialog',d=>dialoghi.push(d.message()));
 const nPrima=await pg.evaluate(()=>{ salva(); const d=JSON.parse(localStorage.getItem('fatture-agenti-dati-v1')); d.impostazioni.enasarcoMassimale=30000; delete d.impostazioni.enasarcoMassimali; delete d.impostazioni.enasarcoMinimali; localStorage.setItem('fatture-agenti-dati-v1',JSON.stringify(d)); return d.fatture.length; });
 await pg.reload(); await pg.waitForTimeout(300);
 const nDopo=await pg.evaluate(()=>S.fatture.length);
 console.log('riapertura', nPrima, nDopo, dialoghi.length?dialoghi:'');
 if(nPrima!==nDopo||!nDopo||dialoghi.length) { console.log('ERRORE riapertura con dati salvati'); process.exit(1); }
 for(const p of ['home','provvigioni','fatture','mandanti','clienti','riepiloghi','altro','impostazioni','aiuto','aspetto','diciture','scadenze']){ await pg.goto(U+'#'+p); }
 await b.close();
 const im=await require('./importa.js')(chromium); console.log('importa', JSON.stringify(im));
 if(im.r.n!==5||im.n2!==5||!im.t1||!im.t2||im.r.nc.join()!=='true,true'||!im.r.pag||!im.r.sdi||!im.r.xml||im.r.p!==3) errs.push('importazione');
 if(JSON.stringify(im.s)!==JSON.stringify([['S1','TD01','2026-02-10',1000,0,1000,'2026-02-10',false],['S2','TD01','2026-03-10',100,22,122,'2026-03-10',false],['S3','TD04','2026-04-10',100,0,100,null,true]])) errs.push('fatture semplificate: '+JSON.stringify(im.s)); errs.push(...im.errs);
 const dr=await require('./drive.js')(chromium); console.log('drive', JSON.stringify(dr.r));
 const atteso=['ok',true,true,'ok',true,true,true,true,true,true,true,true,true,'☁️'];
 if(JSON.stringify(dr.r)!==JSON.stringify(atteso)) errs.push('drive: atteso '+JSON.stringify(atteso)); errs.push(...dr.errs);
 console.log(errs.length?'ERRORI: '+errs.join(' / '):'Nessun errore'); process.exit(errs.length?1:0);
})();
