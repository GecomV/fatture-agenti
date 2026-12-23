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
 // fatture semplificate (dati inventati): forfettario con data "Z", con IVA 22% firmata .p7m, nota di credito
 const piva=await pg.evaluate(()=>S.impostazioni.piva);
 const sem=(n,tipo,data,beni,extra='')=>`<?xml version="1.0" encoding="UTF-8"?><ns2:FatturaElettronicaSemplificata versione="FSM10" xmlns:ns2="http://ivaservizi.agenziaentrate.gov.it/docs/xsd/fatture/v1.0"><FatturaElettronicaHeader><DatiTrasmissione><CodiceDestinatario>0000000</CodiceDestinatario></DatiTrasmissione><CedentePrestatore><IdFiscaleIVA><IdPaese>IT</IdPaese><IdCodice>${piva}</IdCodice></IdFiscaleIVA></CedentePrestatore><CessionarioCommittente><IdentificativiFiscali><IdFiscaleIVA><IdPaese>IT</IdPaese><IdCodice>99988877766</IdCodice></IdFiscaleIVA></IdentificativiFiscali><AltriDatiIdentificativi><Denominazione>Ditta Inventata S.r.l.</Denominazione><Sede><Indirizzo>Via Prova 1</Indirizzo><CAP>00100</CAP><Comune>ROMA</Comune><Nazione>IT</Nazione></Sede></AltriDatiIdentificativi></CessionarioCommittente></FatturaElettronicaHeader><FatturaElettronicaBody><DatiGenerali><DatiGeneraliDocumento><TipoDocumento>${tipo}</TipoDocumento><Divisa>EUR</Divisa><Data>${data}</Data><Numero>${n}</Numero></DatiGeneraliDocumento>${extra}</DatiGenerali><DatiBeniServizi>${beni}</DatiBeniServizi></FatturaElettronicaBody></ns2:FatturaElettronicaSemplificata>`;
 fs.writeFileSync(path.join(out,'sem1.xml'),sem('S1','TD07','2026-02-10Z','<Descrizione>Prova</Descrizione><Importo>1000.00</Importo><DatiIVA><Aliquota>0.00</Aliquota></DatiIVA><Natura>N2.2</Natura>'));
 fs.writeFileSync(path.join(out,'sem2.xml'),sem('S2','TD07','2026-03-10','<Descrizione>Prova</Descrizione><Importo>122.00</Importo><DatiIVA><Aliquota>22.00</Aliquota></DatiIVA>'));
 fs.writeFileSync(path.join(out,'sem3.xml'),sem('S3','TD08','2026-04-10','<Descrizione>Storno</Descrizione><Importo>100.00</Importo><DatiIVA><Imposta>0.00</Imposta></DatiIVA><Natura>N2.2</Natura>','<DatiFatturaRettificata><NumeroFR>S1</NumeroFR><DataFR>2026-02-10</DataFR><ElementiRettificati>importo</ElementiRettificati></DatiFatturaRettificata>'));
 sh('openssl cms -sign -binary -nodetach -outform DER -in sem2.xml -signer c.pem -inkey k.pem -out sem2.xml.p7m');
 await imp(['sem1.xml','sem2.xml.p7m','sem3.xml']); await imp(['sem1.xml']);
 const s=await pg.evaluate(()=>S.fatture.filter(f=>f.semplificata).map(f=>[f.numero,f.tipo,f.data,f.calc.provv,f.calc.iva,f.calc.totale,f.dataPagamento,!!f.rif]));
 for(const p of ['fatture','riepiloghi','scadenze','mandanti','home']) await pg.goto(U+'#'+p);
 await b.close(); ['k.pem','c.pem'].forEach(f=>fs.rmSync(path.join(out,f),{force:true}));
 return {r, s, t1:t1.includes('5 documenti importati'), t2:t2.includes('già presenti'), n2, errs};
};
