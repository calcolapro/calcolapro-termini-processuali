# Termini processuali civili in JavaScript

Libreria senza dipendenze per calcolare le scadenze del processo civile italiano. Funziona in Node.js e nel browser.

- Termini a giorni, mesi e anni (art. 155 c.p.c. e art. 2963 c.c.)
- Sospensione feriale dal 1° al 31 agosto (L. 742/1969), anche se il termine inizia in agosto
- Termini a ritroso, con anticipo se la scadenza cade di sabato o in un giorno festivo
- Giorni liberi
- Festività nazionali, compresi il 4 ottobre dal 2026 e, per Roma, il 29 giugno
- Memorie integrative dell'art. 171-ter c.p.c.

Demo: [scadenzario per più udienze, con CSV e calendario](https://calcolapro.github.io/calcolapro-termini-processuali/). Per una sola scadenza, con spiegazione di ogni passaggio, c'è la versione online su [CalcolaPro](https://calcolapro.com/calcolo-termini-processuali/).

## Installazione

```bash
npm install github:calcolapro/calcolapro-termini-processuali
```

Nel browser basta includere `termini-processuali.js`: la libreria è in `window.TerminiProcessuali`.

## Uso

```js
const { scadenza, memorie171ter } = require('calcolapro-termini-processuali');

// Appello entro 30 giorni dalla notifica
scadenza('2027-07-12', { giorni: 30 });
// { scadenza: '2027-09-13', calendario: '2027-09-11', giorniSospesi: 31, saltati: [sabato, domenica] }

// Termine lungo di sei mesi dalla pubblicazione
scadenza('2027-03-10', { mesi: 6 }).scadenza; // '2027-10-11'

// Causa di lavoro: niente sospensione feriale
scadenza('2027-07-12', { giorni: 30, sospensione: false }).scadenza; // '2027-08-11'

// 40, 20 e 10 giorni prima dell'udienza
memorie171ter('2027-09-15').map(m => m.scadenza);
// ['2027-07-06', '2027-07-26', '2027-09-03']
```

| Opzione | Significato |
|---|---|
| `giorni`, `mesi`, `anni` | durata del termine, una sola |
| `ritroso` | conta all'indietro dalla data (solo a giorni) |
| `liberi` | esclude anche l'ultimo giorno (solo a giorni) |
| `sospensione` | `false` per lavoro, previdenza, cautelari, sfratti e le altre cause che non si fermano ad agosto |
| `roma` | `true` se l'ufficio è a Roma: il 29 giugno è festivo |

## Test

```bash
npm test
```

I casi di prova riprendono anche le date decise dalla Cassazione nelle ordinanze 1333/2026 e 16870/2026 e nella sentenza 26262/2021.

## Limiti

Vale per il processo civile. Non decide se una causa è soggetta alla sospensione feriale e non sostituisce la verifica di un avvocato.

Licenza MIT.
