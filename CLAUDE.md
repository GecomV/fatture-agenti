# Istruzioni per Claude – Fatture Agenti

- Proprietario: Vincenzo Muià (account GitHub GecomV). Rispondi in italiano semplice: non è un tecnico.
- Progetto indipendente: non usare codice, dati, marchi o loghi di altri progetti o aziende.
- IL REPOSITORY È PUBBLICO: mai email, dati personali, dati di clienti/mandanti, note riservate o chiavi.
- Scheda del progetto: `FATTURE-AGENTI.md` in questo repository. Leggila all'inizio, aggiornala alla fine
  (stato, decisioni, da fare, data; massimo ~100 righe).
- L'app è tutta in `index.html` (HTML + CSS + JavaScript, nessuna libreria). Non leggerla per intero: cerca con grep.
- Dati solo nel browser (localStorage, chiave `fatture-agenti-dati-v1`). Mai dati reali nel repository.
  Ogni modifica deve leggere anche i dati salvati dalle versioni precedenti (funzione `unisci`).
- Ad ogni novità: aggiorna l'Aiuto (funzione `aiuto()`), il numero `VERSIONE` e la cache in `sw.js`.
- Prova sempre: `node tests/prova.js` (Chromium/Playwright) e il controllo dei file XML con lo schema
  FatturaPA 1.2.2 (vedi commenti in tests/prova.js). Nel file XML solo caratteri latini di base.
- Le diciture fiscali sono proposte da far verificare al commercialista, non pareri.
- Copyright di Vincenzo Muià: mantieni l'avviso e il file LICENSE.
