/*!
 * termini-processuali: computo dei termini processuali civili italiani, senza dipendenze.
 * Regole: art. 155 c.p.c., art. 2963 c.c., art. 1 L. 742/1969 (sospensione 1-31 agosto).
 * Licenza MIT. https://calcolapro.com/
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TerminiProcessuali = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DAY = 86400000;
  var FISSE = [[1, 1, 'Capodanno'], [1, 6, 'Epifania'], [4, 25, 'Liberazione'], [5, 1, 'Festa del lavoro'], [6, 2, 'Festa della Repubblica'],
    [8, 15, 'Assunzione'], [11, 1, 'Ognissanti'], [12, 8, 'Immacolata'], [12, 25, 'Natale'], [12, 26, 'Santo Stefano']];

  function parse(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s));
    if (!m) throw new TypeError('Data non valida, usa AAAA-MM-GG: ' + s);
    var t = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    if (iso(t) !== m[0]) throw new RangeError('Data inesistente: ' + s);
    return t;
  }
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }

  /** Domenica di Pasqua (algoritmo di Meeus/Jones/Butcher). */
  function pasqua(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
  }

  /** Festività nazionali dell'anno: { 'AAAA-MM-GG': nome }. Con opt.roma aggiunge il 29 giugno. */
  function festivi(y, opt) {
    var r = {};
    FISSE.forEach(function (f) { r[iso(Date.UTC(y, f[0] - 1, f[1]))] = f[2]; });
    if (y >= 2026) r[y + '-10-04'] = 'San Francesco'; // L. 151/2025
    r[iso(pasqua(y))] = 'Pasqua';
    r[iso(pasqua(y) + DAY)] = 'Lunedì dell\'Angelo';
    if (opt && opt.roma) r[y + '-06-29'] = 'Santi Pietro e Paolo';
    return r;
  }
  function nonUtile(t, roma) {
    var d = new Date(t), g = d.getUTCDay();
    return festivi(d.getUTCFullYear(), { roma: roma })[iso(t)] || (g === 0 ? 'domenica' : g === 6 ? 'sabato' : '');
  }
  function agosto(t) { return new Date(t).getUTCMonth() === 7; }
  function piuMesi(t, m) {
    var d = new Date(t), y = d.getUTCFullYear(), mo = d.getUTCMonth() + m;
    return Date.UTC(y, mo, Math.min(d.getUTCDate(), new Date(Date.UTC(y, mo + 1, 0)).getUTCDate()));
  }

  /**
   * Calcola una scadenza.
   * @param {string} data  AAAA-MM-GG, giorno iniziale (o udienza, se a ritroso): non si conta
   * @param {object} o     { giorni | mesi | anni, ritroso, liberi, sospensione = true, roma }
   * @returns {{scadenza: string, calendario: string, giorniSospesi: number, saltati: Array}}
   */
  function scadenza(data, o) {
    o = o || {};
    var t = parse(data), sosp = o.sospensione !== false, dir = o.ritroso ? -1 : 1, sospesi = 0, saltati = [], n, f;
    var usati = ['giorni', 'mesi', 'anni'].filter(function (k) { return o[k] != null; });
    if (usati.length !== 1 || !(o[usati[0]] >= 1) || o[usati[0]] % 1) throw new RangeError('Indica un solo termine intero positivo: giorni, mesi o anni');
    if (usati[0] === 'giorni') {
      n = o.giorni + (o.liberi ? 1 : 0);
      while (n > 0) { t += dir * DAY; if (sosp && agosto(t)) sospesi++; else n--; }
    } else {
      if (o.ritroso || o.liberi) throw new RangeError('Termini a ritroso e liberi: solo a giorni');
      if (sosp && agosto(t)) t = Date.UTC(new Date(t).getUTCFullYear(), 8, 1); // Cass. 1333/2026
      var inizio = t;
      t = piuMesi(t, usati[0] === 'anni' ? o.anni * 12 : o.mesi);
      for (var y = new Date(inizio).getUTCFullYear(); sosp && Date.UTC(y, 7, 1) <= t; y++) {
        if (Date.UTC(y, 7, 1) > inizio) { t += 31 * DAY; sospesi += 31; }
      }
    }
    var calendario = iso(t);
    while ((f = nonUtile(t, o.roma)) || (sosp && agosto(t))) { saltati.push({ data: iso(t), motivo: f || 'sospensione feriale' }); t += dir * DAY; }
    return { scadenza: iso(t), calendario: calendario, giorniSospesi: sospesi, saltati: saltati };
  }

  /** Memorie integrative dell'art. 171-ter c.p.c.: 40, 20 e 10 giorni prima dell'udienza. */
  function memorie171ter(udienza, o) {
    return [40, 20, 10].map(function (g, i) {
      var r = scadenza(udienza, { giorni: g, ritroso: true, sospensione: !(o && o.sospensione === false), roma: o && o.roma });
      r.memoria = i + 1; r.giorniPrima = g; return r;
    });
  }
  return { scadenza: scadenza, memorie171ter: memorie171ter, festivi: festivi };
});
