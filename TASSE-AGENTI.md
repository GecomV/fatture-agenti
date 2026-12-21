# TASSE AGENTI – scheda (aggiornata 21/12/2026, fase: decisioni)

Progetto indipendente di Vincenzo Muià, per uso personale (forse in futuro anche per altri).
Copyright Vincenzo Muià. Bozza della scheda: tenuta qui finché non c'è il repository nuovo, poi si sposta.
ATTENZIONE: repository pubblici. Mai dati personali, email, P.IVA, redditi o dati fiscali reali.

## Cosa deve fare (richiesta del 21/12/2026)
Gestire le tasse dell'agente: tasse da pagare, scadenze, acconti e saldi, agevolazioni/deduzioni,
riepilogo per la dichiarazione dei redditi; se possibile collegata a Fatture Agenti.

## Limiti già chiariti
- L'app calcola e prepara, ma NON invia la dichiarazione (si invia col commercialista o con la
  precompilata tramite SPID). Non paga gli F24 (li prepara come promemoria/riepilogo).
- Tutti i conti sono STIME da far verificare al commercialista.

## Domande aperte (da decidere con Vincenzo)
1. App separata ("tasse-agenti", consigliato) o sezione dentro Fatture Agenti?
2. Collegamento: lettura automatica del file di Fatture Agenti dal suo Google Drive (consigliato)
   o import manuale del file .json?
3. Regime fiscale (ordinario / forfettario / minimi) e anno di inizio attività.
4. Cosa vedere: tasse da pagare, scadenze F24, acconti/saldi, agevolazioni, riepilogo per il commercialista.
5. Spese da registrare (solo ordinario: auto, carburante, telefono, ecc.; nel forfettario non contano).
6. Solo per lui o anche per altri in futuro (vedi idea "versione per altri" in FATTURE-AGENTI.md).

## Valori 2026 trovati (da ricontrollare sulle fonti ufficiali)
- IRPEF 2026: 23% fino a 28.000 €, 33% da 28.000 a 50.000 € (prima 35%), 43% oltre 50.000 €
  (Legge di bilancio 2026, L. 199/2025). Fonte: Agenzia Entrate, scheda "Aliquote e calcolo dell'Irpef".
  Le istruzioni 730/2026 riportano ancora il 35% (riguardano i redditi 2025).
- Forfettario: imposta sostitutiva 15% (5% primi 5 anni con requisiti), limite ricavi 85.000 €
  (uscita immediata oltre 100.000 €); coefficiente di redditività agenti (ATECO 46.1) 62%.
  Fonte: Agenzia Entrate, schede regime forfetario e circolare 32/E del 5/12/2023.
- INPS commercianti 2026 (circolare INPS n. 14 del 9/2/2026): aliquota 24,48% fino a 56.224 €,
  25,48% oltre; minimale di reddito 18.808 €; massimale 122.295 € (93.707 € per iscritti prima del 1996).
  Minimale in 4 rate: 18/5, 20/8, 16/11/2026, 16/2/2027. Over 65 pensionati: -50%.
  Forfettari: riduzione 35% a domanda.
- Scadenze imposte: saldo + 1° acconto 30/6 (o +30 giorni con 0,40%), 2° acconto 30/11.
  Acconto dovuto se il rigo RN34 è almeno 52 €. Codici tributo IRPEF 4001 (saldo), 4033/4034 (acconti).
- Enasarco: già gestito in Fatture Agenti (contributi deducibili per la quota dell'agente).

## Link ufficiali
- https://www.agenziaentrate.gov.it/portale/imposta-sul-reddito-delle-persone-fisiche-irpef-/aliquote-e-calcolo-dell-irpef
- https://www.agenziaentrate.gov.it/portale/regime-forfetario-le-regole-2020-/infogen-regime-forfetario-le-regole-2020-
- https://www.agenziaentrate.gov.it/portale/documents/20143/5718712/Circolare_n_32_Regime+forfetario_05_12_2023.pdf/23d1370d-6bba-0eb7-70b8-d1d24d5a1c0f
- https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/02/Circolare_15162/Allegati/16561_Circolare-numero-14-del-09-02-2026.pdf
- https://www.inps.it/it/it/dettaglio-approfondimento.schede-informative.49849.aliquote-e-contributi-commercianti.html

## Decisioni
- (nessuna ancora)

## Da fare – Vincenzo
1. Rispondere alle domande aperte.
2. Dire se va bene creare il nuovo repository privato o pubblico "tasse-agenti".

## Da fare – Claude (dopo ok)
- Creare il repository, copiare regole (CLAUDE.md, LICENSE) e spostare questa scheda.
- Prima versione: stima tasse e contributi dell'anno + scadenze, leggendo i dati di Fatture Agenti.
