const assert = require('assert');
const T = require('./termini-processuali.js');
const s = (d, o) => T.scadenza(d, o).scadenza;
// termini a giorni
assert.strictEqual(s('2027-07-12', { giorni: 30 }), '2027-09-13');           // agosto, poi sabato
assert.strictEqual(s('2026-08-10', { giorni: 30 }), '2026-09-30');           // inizio in agosto
assert.strictEqual(s('2026-07-15', { giorni: 30, sospensione: false }), '2026-08-14');
assert.strictEqual(s('2027-01-11', { giorni: 120, liberi: true }), '2027-05-12');
// termini a mesi
assert.strictEqual(s('2022-05-23', { mesi: 6 }), '2022-12-27');              // Cass. 16870/2026
assert.strictEqual(s('2018-08-28', { mesi: 6 }), '2019-03-01');              // Cass. 1333/2026
assert.strictEqual(s('2016-12-29', { mesi: 6, roma: true }), '2017-06-30');  // Cass. 26262/2021
assert.strictEqual(s('2026-05-10', { mesi: 18 }), '2028-01-11');             // due sospensioni
// a ritroso
assert.deepStrictEqual(T.memorie171ter('2027-09-15').map(x => x.scadenza), ['2027-07-06', '2027-07-26', '2027-09-03']);
assert.deepStrictEqual(T.memorie171ter('2026-10-20').map(x => x.scadenza), ['2026-09-10', '2026-09-30', '2026-10-09']);
assert.throws(() => T.scadenza('2027-02-30', { giorni: 1 }));
assert.throws(() => T.scadenza('2027-02-03', { mesi: 1, ritroso: true }));
console.log('ok');
