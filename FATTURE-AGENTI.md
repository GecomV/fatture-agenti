# FATTURE AGENTI – scheda (aggiornata 23/12/2026, v0.11.1)

Progetto indipendente di Vincenzo Muià, per uso personale.
Ispirazione funzionale: agentissimo.it (solo le funzioni; nome, aspetto e testi sono nostri).
Copyright Vincenzo Muià – file LICENSE.

## Dove sta
- Repository pubblico: GitHub GecomV/fatture-agenti (solo il programma). Questa scheda è qui.
- Indirizzo dell'app (GitHub Pages, ramo main, cartella root): https://gecomv.github.io/fatture-agenti/
- ATTENZIONE: il repository è pubblico. Qui niente dati personali, email, clienti o note riservate.
- Copie di sicurezza dei dati: nel Google Drive personale di Vincenzo (mai nel repository).

## Decisioni
- Uso personale. Deve funzionare su PC, tablet e telefono.
- App in un solo file (index.html), dati nel browser del dispositivo; passaggio tra dispositivi con la copia .json.
- 21/12: dati sincronizzati da soli su Google Drive personale (scelta di Vincenzo, no APK).
- Invio SdI: 21/12 scelto il portale gratuito con SPID (v0.8); intermediario a pagamento più avanti.
- Provvigioni: accordi per mandante (percentuali con nome e note) + sempre possibile l'importo a mano.
- Diciture di legge automatiche e modificabili; esenzioni per mandante (UE/extra UE 7-ter, altra esenzione).
- 21/12: repository PUBBLICO + GitHub Pages ATTIVO gratuito per installare l'app su telefono/tablet (solo programma, dati mai).

## Stato – versione 0.11.0 (21/12/2026)
- v0.11: NUOVO LOGO Ge.Co.M. "Vincenzo Muià" (PNG trasparente; icone 192/512/favicon trasparenti, maskable e
  apple-touch su bianco). Colori dell'app dal logo: marrone #4a3418, oro #a68a55, fondo #f7f4ee; colore PDF
  predefinito #5c4019 (i vecchi predefiniti vengono convertiti). Pulsante "Usa il logo Ge.Co.M." in Aspetto.
  Tolte dal repository vecchie schermate di prova (solo dati di esempio).
- v0.11.1: l'importazione legge anche le fatture SEMPLIFICATE (FSM10: TD07 = fattura, TD08 = nota di credito)
  e le date con la "Z" finale. La data di incasso proposta resta quella della fattura: va corretta a mano.
- v0.10: IMPORTA FATTURE GIÀ INVIATE (Fatture → Importa): file del portale .xml, .xml.p7m (anche a blocchi), .zip.
  Salta doppie e fatture di altre P.IVA; crea mandanti mancanti (rapporto dedotto: RT04 = mandato, estera =
  mandato senza Enasarco, altrimenti occasionale), una provvigione già fatturata per fattura, NC collegate,
  stato SdI "consegnata", XML originale conservato. TIPO DI RAPPORTO nella mandante: "occasionale, senza
  mandato" = niente Enasarco, FIRR, minimale, massimale. Prova: tests/importa.js (da prova.js, usa openssl/zip).
- v0.9: GOOGLE DRIVE AUTOMATICO (solo web app, niente APK, niente Supabase). Accesso Google (Google Identity
  Services, permesso drive.file); file "fatture-agenti-dati.json" nella cartella "Fatture Agenti" + copia al
  giorno (ultime 30). Salva 3 s dopo ogni modifica, legge all'apertura/al ritorno nell'app/al ritorno della linea.
  Conflitto tra dispositivi: chiede quale tenere e salva l'altra come copia "conflitto". Dati di esempio /
  cancella tutto scollegano Drive. Icona stato in alto. Senza tocco Google non apre la finestra: dopo 1 ora
  di inattività l'allineamento riparte al primo tocco. Prova con Drive finto: tests/drive.js (da prova.js).
  v0.9.1: ID client Google inserito (progetto Google Cloud "fatture-agenti", app pubblicata, origine gecomv.github.io).
  v0.9.2: pagina privacy.html (richiesta da Google). App Google "In produzione" (21/12), Branding compilato senza logo.
- v0.8: INVIO SdI tramite portale gratuito "Fatture e Corrispettivi" (SPID): guida passo passo (scarica XML,
  apri portale, segna inviata), stati per documento (da inviare / inviata / consegnata / messa a disposizione /
  scartata), lettura ricevute .xml (RC, MC, AT, NS), scarto -> "Prepara nuovo invio" (aggiorna anagrafiche,
  nome file nuovo, stesso numero e data, entro 5 giorni). Avvisi in pagina iniziale; ritardo oltre 12 giorni.
  Documenti creati prima della 0.8: stato "non indicato", da segnare a mano. Filtro per stato SdI.
- v0.7.2: l'app installata (apre index.html) restava alla versione vecchia per la memoria del browser:
  il service worker ora chiede sempre al server (cache no-cache) e si aggiorna a ogni apertura.
- v0.7.1: CORRETTO errore all'apertura con dati salvati ("Cannot access 'num' before initialization", nato in
  v0.6.0). Ora, se i dati non si leggono, l'app NON salva sopra (copia in "...-copia-errore"). Nuova prova:
  riapertura dell'app con dati salvati nel formato vecchio.
- v0.7: MINIMALE ENASARCO per mandante (contributo totale annuo; 2025 mono 1.011 / pluri 507, 2026 mono 1.026 /
  pluri 515; anni nuovi in "I miei dati"). Dovuto solo se nell'anno ci sono provvigioni; ridotto per trimestri
  con le nuove date "inizio/fine mandato" della mandante. Integrazione = minimale - contributi (anno di
  competenza), scadenza 20/2 anno dopo, tua quota = metà. In Scadenze e Riepiloghi; non cambia le fatture.
  Corretto: tabella Riepiloghi che sporgeva su PC.
- v0.6: MASSIMALE ENASARCO per anno di competenza (anno in cui maturano le provvigioni, non data fattura),
  per mandante, non ridotto per frazioni d'anno. Valori ufficiali 2025 (mono 45.085 / pluri 30.057) e
  2026 (mono 45.717 / pluri 30.478); anni nuovi da inserire in "I miei dati". Oltre il massimale niente
  Enasarco: dicitura in fattura (parziale/raggiunto), XML senza RT04 se 0. Avanzamento nei Riepiloghi.
  Note di credito tengono l'anno della fattura. RICERCA (🔍 in alto): fatture, note, provvigioni, mandanti,
  clienti; più parole, importi e date.
- v0.5: SCADENZE Enasarco (trimestrali: 20/5, 20/8, 20/11, 20/2) e FIRR (31/3 anno dopo) per mandante, importi
  stimati dalle fatture (meno note di credito; FIRR sulle provvigioni maturate), spunta "Verificato" su inEnasarco,
  scadenze vicine/scadute nella pagina iniziale, file calendario .ics (promemoria 5 giorni dopo la scadenza).
  Nuova impostazione: aliquota Enasarco totale (17%). Non gestiti: minimale contributivo, proroghe.
- v0.4: NOTA DI CREDITO (TD04) da una fattura: storno totale (anche del residuo, con opzione di rimettere le
  provvigioni "da fatturare") o parziale (imponibile a scelta; IVA, ritenuta, Enasarco con le percentuali della
  fattura). Numerazione propria NC1/2026…; PDF e XML con DatiFattureCollegate (XML valido per lo schema).
  Fatture con residuo da incassare / "Stornata"; riepiloghi, Enasarco massimale e CSV sottraggono le note.
- v0.3.1: elenchi di provvigioni e fatture leggibili anche su telefoni piccoli (stato sotto l'importo, data sotto il nome).
  Provato a 320 e 412 pixel di larghezza: niente sporge.
- Mandanti con accordi provvigionali, note contratto, trattamento IVA, ritenuta sì/no, Enasarco sì/no.
- Clienti. Provvigioni: accordo / % libera / importo a mano; controllo estratto conto; import CSV.
- Regime agente: ordinario, forfettario, minimi; ritenuta sì/no.
- Fatture: numerazione annuale, diciture salvate con la fattura, PDF in 3 modelli (colore, logo, dettaglio
  provvigioni, IBAN, scadenza, contatti, piè di pagina) con anteprima; XML FatturaPA; pagata/scaduta; annullamento.
- XML valido per lo schema ufficiale FatturaPA 1.2.2 in tutti i casi provati.
- Riepiloghi annui (Enasarco, FIRR stimato, ritenute, incassato) + CSV. Copia/ripristino, dati di esempio, Aiuto.
- Prova automatica: tests/prova.js.

## Da verificare col commercialista
- Testi delle diciture; bollo ed Enasarco con mandanti estere; causale ritenuta (Q mono / R pluri).
- Note di credito: numerazione separata NC (ok?), bollo sulle note senza IVA.
- Rapporti occasionali senza mandato: ritenuta (causale) e diciture.
- SdI: nome file (IT+P.IVA), reinvio dopo scarto con stesso numero/data.
- Minimale: integrazione divisa a metà agente/mandante e calcolo per trimestri.

## Da fare – Vincenzo
- 21/12: app installata e in uso con i dati reali (dati di esempio cancellati).
1. 21/12: Drive collegato sul primo dispositivo. Collegare anche gli altri dispositivi.
   Importare le fatture 2026 scaricate dal portale e controllare il tipo di rapporto delle mandanti.
2. Far controllare al commercialista la prima fattura vera (PDF + XML) e le diciture, prima di inviarla.
3. Da gennaio 2027: inserire massimale e minimale Enasarco 2027 in "I miei dati" quando pubblicato.
4. Dire a Claude cosa cambiare o aggiungere dopo i primi giorni d'uso.

## Da fare – Claude (dopo ok)
- Invio automatico SdI tramite intermediario (account + chiave solo sul dispositivo) – più avanti.

## Idea (21/12): versione per altri – da fare in una NUOVA CHAT
Richiesta di Vincenzo: rendere l'app disponibile ad altri, con nuovo nome e nuovo logo/icona (non Ge.Co.M.).
Oltre agli agenti con mandato: AGENZIE DI RAPPRESENTANZA con o senza DEPOSITO, con o senza SUBAGENTI;
anche loro devono poter inviare le fatture allo SdI.
Proposta di Claude: progetto separato (nuovo repository copiato da questo), così l'app personale resta stabile.
Da decidere all'inizio della nuova chat:
- gratuita o a pagamento; per chi (agenti singoli, società di persone, srl); nome e logo;
- società: Enasarco diverso (società di capitali: contributo a scaglioni, minimale non previsto), FIRR;
- deposito: fatture di vendita/compensi di deposito, magazzino?;
- subagenti: l'agenzia diventa preponente (provvigioni da pagare, fatture ricevute dai subagenti,
  Enasarco e FIRR da versare per loro, ritenute da certificare);
- invio SdI: portale con lo SPID di ciascuno (gratis) o intermediario per tutti (contratto e costi);
- dati: restano sul dispositivo e sul Google Drive di ciascuno (niente server); verifica Google
  dell'app (nome/logo) e informativa privacy/termini nuovi; responsabilità e avvertenze fiscali.

