/* Gearbox Lab — scheda Guida: tempi dell'asta, AOE, spessori, liste di controllo.
   Fonti: guida GR122 (R. Giovenzana), chat AIRSOFT TECH CENTER. Il calcolo dei gradi per dente è geometrico:
   la parte dentata del settoriale occupa mezza circonferenza con 16 denti → circa 11,25° per dente. */
(function () {
  'use strict';
  var GRADI_DENTE = 180 / 16;
  var CHIAVE = 'gbl-guida-v1';
  var G = { dentiS: 3, dentiA: 0, margine: 3, giocoMis: 0.5, giocoVoluto: 0.1, spessori: [0.1, 0.15, 0.2, 0.3, 0.5], check: {} };
  try { Object.assign(G, JSON.parse(localStorage.getItem(CHIAVE) || '{}')); } catch (e) {}
  function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(G)); } catch (e) {} }
  function n(x) { var v = parseFloat(String(x).replace(',', '.')); return isFinite(v) ? v : null; }
  function f(x, d) { return x == null || !isFinite(x) ? '–' : x.toLocaleString('it-IT', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var LISTE = [
    ['ordine', 'Ordine di lavoro', [
      'Altezza motore e allineamento grip',
      'Spessoramento: conico, poi centrale, poi settoriale',
      'AOE (angolo d\'ingaggio settoriale–pistone)',
      'Corsa corta (denti da togliere)',
      'Tempi dell\'asta: pinna e delayer',
      'Prova a gearbox chiuso, poi al cronografo']],
    ['motore', 'Motore e conico', [
      'Grip montata sul solo guscio sinistro, motore inserito',
      'Pignone che ingrana su tutta la faccia del dente del conico',
      'Asse motore dritto sul conico (strumento angolo grip)',
      'Motore fermo nella grip (spugna o spessori se balla)',
      'Taratura vite d\'altezza a ¼ di giro sotto carico: suono più basso e pulito']],
    ['spessori', 'Spessoramento', [
      'Conico: ingrana col pignone su tutto il dente',
      'Centrale: vicino al guscio senza toccarlo',
      'Settoriale: gira libero, altezza in base al conico',
      'Gioco tra gli accoppiamenti 0,1–0,2 mm',
      'Meno spessori possibile (uno da 0,2 meglio di due da 0,1)',
      'Gearbox chiuso con le viti: ingranaggi liberi, gioco minimo su e giù',
      'Elicoidali: ogni albero spessorato per conto suo']],
    ['aoe', 'AOE', [
      'Pistone tutto avanti, in battuta sulla testa cilindro',
      'Primo contatto settoriale–pistone sulla faccia piena del dente',
      'Correzione: cuscino testa cilindro, spessore dietro la testa pistone o secondo dente tolto',
      'Settoriale che non sfrega sui lati del pistone (smusso a 45° se serve)']],
    ['traccia', 'Taglio pinna: metodo della traccia', [
      'Spessoramento e AOE già fatti (cambiano l\'altezza del settoriale)',
      'Settoriale già tagliato, pistone, asta e molla dell\'asta montati; molla principale tolta',
      'Settoriale girato a mano fino a 2,5–3 denti ancora agganciati al pistone',
      'Traccia col pennarello fine dove il perno tocca la pinna',
      'Materiale tolto fino a 0,2–0,3 mm dalla traccia',
      'Rifinitura a passate di circa 0,1 mm, ricontrollando ogni volta',
      'Asta che arretra del tutto (il pallino ha tempo di salire)',
      'Asta che non sbatte sul cilindro',
      'Prova a gearbox chiuso col motore a bassa tensione, poi crono in singolo e raffica']],
    ['delayer', 'Delayer', [
      'Serve davvero? Oltre 27 bb/s o se l\'asta torna ancora tardi dopo il taglio',
      'Mai col DSG',
      'Faccia di lavoro speculare alla pinna (contatto pieno, non sullo spigolo)',
      'Profilo d\'uscita scelto in base al gommino (rampa dolce o spigolo)',
      'Provato nelle due posizioni (dritto e capovolto) girando a mano',
      'Spigoli arrotondati, nessun gioco sul perno del settoriale']],
    ['asta', 'Corsa corta e asta', [
      'Ultimo dente del pistone che lavora in metallo',
      'Asta che si sgancia con 2,5–3 denti ancora agganciati al pistone',
      'Pinna accorciata poco per volta (circa 0,5 mm), ricontrollando',
      'Delayer solo oltre 27 bb/s e mai col DSG',
      'Spingipallino chiuso nel gommino prima del rilascio del pistone',
      'Asta che non sbatte sul cilindro e scorre libera a gearbox chiuso']]
  ];

  // disegno del ciclo: cerchio = un giro del settoriale
  function disegnoCiclo(dS, dA, margine) {
    var cx = 150, cy = 150, R = 110, r2 = 88;
    function p(a, rr) { var t = (a - 90) * Math.PI / 180; return [cx + rr * Math.cos(t), cy + rr * Math.sin(t)]; }
    function arco(a0, a1, rr, col, w, op) {
      if (a1 <= a0) return '';
      var s = p(a0, rr), e = p(a1, rr), large = a1 - a0 > 180 ? 1 : 0;
      return '<path d="M' + s[0].toFixed(1) + ' ' + s[1].toFixed(1) + ' A' + rr + ' ' + rr + ' 0 ' + large + ' 1 ' + e[0].toFixed(1) + ' ' + e[1].toFixed(1) + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="butt"' + (op ? ' opacity="' + op + '"' : '') + '/>';
    }
    function tacca(a, col, testo, rr, dx) {
      var a1 = p(a, R - 18), a2 = p(a, R + 14), t = p(a, R + (rr || 30));
      return '<line x1="' + a1[0].toFixed(1) + '" y1="' + a1[1].toFixed(1) + '" x2="' + a2[0].toFixed(1) + '" y2="' + a2[1].toFixed(1) + '" stroke="' + col + '" stroke-width="2.5"/>' +
        '<text x="' + (t[0] + (dx || 0)).toFixed(1) + '" y="' + (t[1] + 4).toFixed(1) + '" fill="' + col + '" font-size="11" font-weight="600" text-anchor="middle">' + testo + '</text>';
    }
    var g = GRADI_DENTE, inizio = 0, fine = 180;
    var aggancio = inizio + dA * g, rilascio = fine - dS * g, ritorno = rilascio - margine * g;
    var out = '<svg viewBox="0 0 300 300" width="100%" style="max-width:320px;display:block;margin:0 auto" role="img" aria-label="Schema del ciclo del settoriale">';
    out += '<circle cx="150" cy="150" r="' + R + '" fill="none" stroke="#323a42" stroke-width="16"/>';
    // denti originali e tolti
    for (var i = 0; i < 16; i++) {
      var a0 = i * g + 0.8, a1 = (i + 1) * g - 0.8, tolto = i < dA || i >= 16 - dS;
      out += arco(a0, a1, R, tolto ? '#4a535c' : '#E58A32', 16, tolto ? 0.6 : 1);
    }
    // asta: ritorno spingipallino
    out += arco(Math.max(0, ritorno - 70), ritorno, r2, '#7fb2e8', 6, 0.35);
    out += tacca(aggancio, '#D5D9D9', 'aggancio', 34);
    out += tacca(rilascio, '#E58A32', 'rilascio', 34);
    out += tacca(ritorno, '#7fb2e8', 'asta', 30, -6);
    out += '<text x="150" y="140" fill="#D5D9D9" font-size="13" font-weight="600" text-anchor="middle">' + (16 - dA - dS) + ' denti lavorano</text>';
    out += '<text x="150" y="158" fill="#8c959d" font-size="11" text-anchor="middle">compressione ' + f((16 - dA - dS) * g, 0) + '°</text>';
    out += '<text x="150" y="174" fill="#8c959d" font-size="11" text-anchor="middle">asta prima del rilascio: ' + f(margine * g, 0) + '°</text>';
    out += '</svg>';
    return out;
  }

  function disegnoAoe() {
    // due riquadri: corretto (faccia piena) e sbagliato (punta contro punta)
    function pannello(x, ok) {
      var col = ok ? '#7cc79a' : '#f0705f', s = '';
      s += '<rect x="' + x + '" y="8" width="140" height="150" rx="12" fill="#15191D" stroke="#323a42"/>';
      // cremagliera del pistone (in basso)
      s += '<rect x="' + (x + 12) + '" y="118" width="116" height="14" rx="3" fill="#8c959d"/>';
      for (var i = 0; i < 4; i++) { var tx = x + 22 + i * 28; s += '<path d="M' + tx + ' 118 l6 -14 h8 l6 14z" fill="#8c959d"/>'; }
      // dente del settoriale: nel vano tra due denti (giusto) o appoggiato sulla punta di un dente (sbagliato)
      var cxd = ok ? x + 46 : x + 60, fondo = ok ? 114 : 103;
      s += '<path d="M' + (cxd - 12) + ' 44 L' + (cxd - 7) + ' ' + fondo + ' H' + (cxd + 7) + ' L' + (cxd + 12) + ' 44z" fill="#E58A32"/>';
      s += '<circle cx="' + cxd + '" cy="32" r="16" fill="#252C32" stroke="#E58A32" stroke-width="2"/>';
      if (!ok) s += '<circle cx="' + cxd + '" cy="104" r="5" fill="none" stroke="#f0705f" stroke-width="2"/>';
      s += '<text x="' + (x + 70) + '" y="150" fill="' + col + '" font-size="11" font-weight="600" text-anchor="middle">' + (ok ? 'faccia contro faccia' : 'punta contro punta') + '</text>';
      s += '<text x="' + (x + 130) + '" y="28" fill="' + col + '" font-size="18" font-weight="700" text-anchor="end">' + (ok ? '✓' : '✗') + '</text>';
      return s;
    }
    return '<svg viewBox="0 0 300 166" width="100%" style="max-width:420px;display:block;margin:0 auto" role="img" aria-label="AOE corretto e sbagliato">' + pannello(6, true) + pannello(154, false) + '</svg>';
  }


  function disegnoPinna() {
    var s = '<svg viewBox="0 0 340 250" width="100%" style="max-width:440px;display:block;margin:0 auto" role="img" aria-label="Metodo della traccia sulla pinna dell\'asta">';
    s += '<defs><pattern id="tratteggio" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#f0705f" stroke-width="2"/></pattern></defs>';
    // settoriale: percorso del perno
    s += '<path d="M35 215 A85 85 0 0 1 205 215" fill="none" stroke="#E58A32" stroke-width="8" opacity="0.3"/>';
    s += '<circle cx="120" cy="215" r="9" fill="#252C32" stroke="#E58A32" stroke-width="2"/>';
    s += '<text x="120" y="244" fill="#8c959d" font-size="10" text-anchor="middle">settoriale (percorso del perno)</text>';
    // asta e spingipallino
    s += '<rect x="40" y="30" width="196" height="16" rx="4" fill="#8c959d"/>';
    s += '<rect x="236" y="24" width="34" height="28" rx="5" fill="#252C32" stroke="#8c959d" stroke-width="2"/>';
    s += '<text x="140" y="20" fill="#8c959d" font-size="10" text-anchor="middle">asta spingipallino</text>';
    s += '<text x="253" y="66" fill="#8c959d" font-size="10" text-anchor="middle">spingipallino</text>';
    // pinna, zona da togliere e traccia
    s += '<path d="M70 46 H96 V156 Q96 166 86 166 H80 Q70 166 70 156 Z" fill="#8c959d"/>';
    s += '<path d="M70 132 H96 V156 Q96 166 86 166 H80 Q70 166 70 156 Z" fill="url(#tratteggio)"/>';
    s += '<line x1="58" y1="132" x2="100" y2="132" stroke="#f0705f" stroke-width="2.5" stroke-dasharray="4 3"/>';
    // perno nella posizione di sgancio voluta
    s += '<circle cx="102" cy="132" r="6" fill="#E58A32"/>';
    // etichette a destra con linee di richiamo
    function etichetta(y, righe, col, px, py) {
      var t = '<line x1="' + px + '" y1="' + py + '" x2="212" y2="' + (y - 4) + '" stroke="' + col + '" stroke-width="1" opacity="0.7"/>';
      righe.forEach(function (r, i) { t += '<text x="216" y="' + (y + i * 12) + '" fill="' + col + '" font-size="10.5"' + (i ? '' : ' font-weight="600"') + '>' + r + '</text>'; });
      return t;
    }
    s += etichetta(84, ['traccia', 'qui finisce la pinna'], '#f0705f', 62, 130);
    s += etichetta(122, ['perno del settoriale', 'con 2,5–3 denti', 'agganciati al pistone'], '#D5D9D9', 108, 130);
    s += etichetta(170, ['da togliere', 'fermati a 0,2–0,3 mm', 'poi passate da 0,1'], '#f0705f', 90, 152);
    return s + '</svg>';
  }

  function disegnoDelayer() {
    function pezzo(x, dolce) {
      var t = '<rect x="' + x + '" y="8" width="140" height="122" rx="12" fill="#15191D" stroke="#323a42"/>';
      // corpo del delayer attorno al perno
      t += '<circle cx="' + (x + 50) + '" cy="78" r="8" fill="#252C32" stroke="#8c959d" stroke-width="2"/>';
      if (dolce) t += '<path d="M' + (x + 30) + ' 98 Q' + (x + 30) + ' 58 ' + (x + 60) + ' 50 Q' + (x + 95) + ' 44 ' + (x + 118) + ' 70 L' + (x + 70) + ' 98 Z" fill="#E58A32" opacity="0.9"/>';
      else t += '<path d="M' + (x + 30) + ' 98 L' + (x + 30) + ' 52 L' + (x + 112) + ' 52 L' + (x + 112) + ' 74 L' + (x + 70) + ' 98 Z" fill="#E58A32" opacity="0.9"/>';
      t += '<circle cx="' + (x + 50) + '" cy="78" r="5" fill="#15191D"/>';
      t += '<text x="' + (x + 70) + '" y="28" fill="#D5D9D9" font-size="11" font-weight="600" text-anchor="middle">' + (dolce ? 'rampa dolce' : 'spigolo netto') + '</text>';
      t += '<text x="' + (x + 70) + '" y="116" fill="#8c959d" font-size="10" text-anchor="middle">' + (dolce ? 'chiusura progressiva' : 'chiusura brusca') + '</text>';
      return t;
    }
    return '<svg viewBox="0 0 300 138" width="100%" style="max-width:420px;display:block;margin:0 auto" role="img" aria-label="Profili del delayer">' + pezzo(6, true) + pezzo(154, false) + '</svg>';
  }

  // migliore combinazione di spessori (al massimo 4) che arriva più vicino al valore senza superarlo
  function combinaSpessori(serve, lista) {
    var best = null;
    lista = lista.slice().sort(function (a, b) { return b - a; });
    function rec(start, scelti, somma) {
      var rest = serve - somma;
      if (rest < -0.001) return;
      var punteggio = rest * 100 + scelti.length * 0.6; // prima la precisione, poi meno pezzi
      if (!best || punteggio < best.p) best = { p: punteggio, scelti: scelti.slice(), somma: somma };
      if (scelti.length >= 4) return;
      for (var i = start; i < lista.length; i++) { scelti.push(lista[i]); rec(i, scelti, somma + lista[i]); scelti.pop(); }
    }
    rec(0, [], 0);
    return best;
  }

  window.GBL_GUIDA = function (app) {
    var opzS = [0, 1, 2, 3, 4, 5].map(function (i) { return '<option value="' + i + '"' + (+G.dentiS === i ? ' selected' : '') + '>' + (i ? '–' + i : 'nessuno') + '</option>'; }).join('');
    var opzA = [0, 1, 2].map(function (i) { return '<option value="' + i + '"' + (+G.dentiA === i ? ' selected' : '') + '>' + (i ? '–' + i : 'nessuno') + '</option>'; }).join('');
    var tutti = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.5];
    app.innerHTML =
      '<section class="card"><h2>Tempi dell\'asta e corsa corta</h2>' +
      '<div class="griglia">' +
      '<label>Denti tolti lato sgancio<select data-g="dentiS">' + opzS + '</select></label>' +
      '<label>Denti tolti lato aggancio<select data-g="dentiA">' + opzA + '</select></label>' +
      '<label>Denti ancora agganciati quando l\'asta si sgancia<input data-g="margine" type="number" inputmode="decimal" step="0.5" value="' + esc(G.margine) + '"></label>' +
      '</div><div id="ciclo" style="margin-top:14px"></div><div class="risultati" id="kpiCiclo" style="margin-top:12px"></div><p class="hint" id="notaCiclo"></p>' +
      '<p class="hint">Come misurare: gearbox aperto, senza molla principale. Gira il settoriale a mano e conta quanti denti del settoriale tengono ancora il pistone nel momento in cui l\'asta si sgancia e torna avanti. Misuralo col settoriale già tagliato. Ogni dente vale circa 11° di rotazione (geometria del settoriale, 16 denti su mezzo giro).</p></section>' +

      '<section class="card"><h2>AOE: angolo d\'ingaggio</h2>' + disegnoAoe() +
      '<p class="hint">Con il pistone in battuta sulla testa cilindro, il primo dente del settoriale deve prendere il primo dente del pistone sulla faccia piena. Se colpisce di punta: cuscino più spesso sulla testa cilindro (il metodo migliore secondo la guida GR122), spessore dietro la testa pistone, oppure secondo dente del pistone tolto. Se togli denti lato aggancio, il primo contatto cambia: ricontrolla l\'AOE.</p></section>' +

      '<section class="card"><h2>Taglio della pinna: metodo della traccia</h2>' + disegnoPinna() +
      '<p class="hint">Non esiste una tabella in millimetri per dente: dipende da quanto dista il perno dal centro del settoriale e dalla forma della pinna. Con questo metodo il punto di taglio lo trovi sul tuo pezzo: la pinna deve finire dove sta il perno quando restano 2,5–3 denti agganciati al pistone. Più denti togli lato sgancio, più indietro cade la traccia (circa 11° per dente). Se tagli troppo, recuperi col delayer o con un\'asta nuova (una regolabile è comoda per le prove).</p></section>' +

      '<section class="card"><h2>Delayer: forma</h2>' + disegnoDelayer() +
      '<p class="hint">Non c\'è una forma ideale unica. Regole: faccia di lavoro speculare alla pinna; profilo d\'uscita in base al gommino (se trattiene poco il pallino meglio la rampa dolce, una chiusura brusca può spingerlo oltre la gobba; se trattiene molto una chiusura più decisa aiuta). Dritto o capovolto cambia anticipo e ritardo: prova le due posizioni girando a mano. Polimero più leggero ma si consuma; ottone e zama durano ma pesano. Oltre 27 bb/s, mai col DSG (guida GR122).</p></section>' +

      '<section class="card"><h2>Calcolo spessori</h2><div class="griglia">' +
      '<label>Gioco misurato sull\'asse, senza spessori (mm)<input data-g="giocoMis" type="number" inputmode="decimal" step="0.05" value="' + esc(G.giocoMis) + '"></label>' +
      '<label>Gioco da lasciare (mm)<input data-g="giocoVoluto" type="number" inputmode="decimal" step="0.05" value="' + esc(G.giocoVoluto) + '"></label>' +
      '</div><h3>Spessori che hai</h3><div class="legenda">' +
      tutti.map(function (v) { return '<label class="riga" style="font-size:15px"><input type="checkbox" data-sp="' + v + '"' + (G.spessori.indexOf(v) >= 0 ? ' checked' : '') + '> ' + f(v, 2) + '</label>'; }).join('') +
      '</div><div class="risultati" id="kpiSp"></div><p class="hint">Misura il gioco su e giù dell\'ingranaggio a gearbox chiuso con le viti. Poi decidi tu come dividere gli spessori sopra e sotto in base all\'altezza (il conico la decide il pignone). Gioco consigliato 0,1–0,2 mm; con cuscinetti a sfera un po\' di più.</p></section>' +

      LISTE.map(function (l) {
        return '<section class="card"><h2>' + esc(l[1]) + '</h2><ul class="avvisi">' + l[2].map(function (t, i) {
          var k = l[0] + i;
          return '<li class="' + (G.check[k] ? 'ok' : '') + '" style="padding:8px 12px"><label class="riga" style="font-size:15px"><input type="checkbox" data-c="' + k + '"' + (G.check[k] ? ' checked' : '') + '> ' + esc(t) + '</label></li>';
        }).join('') + '</ul></section>';
      }).join('') +
      '<section class="card"><div class="azioni" style="margin-top:0"><button class="btn" id="azzera">Azzera le spunte</button></div><p class="hint">Fonti: guida GR122 di Ruben Giovenzana, chat AIRSOFT TECH CENTER. Le spunte restano salvate su questo telefono.</p></section>';

    function ciclo() {
      var dS = +G.dentiS || 0, dA = +G.dentiA || 0, m = n(G.margine);
      if (m == null || m < 0) m = 0;
      document.getElementById('ciclo').innerHTML = disegnoCiclo(dS, dA, Math.min(m, 16 - dS - dA));
      var stato, cls, testo;
      if (m >= 4) { stato = 'Troppo presto'; cls = 'no'; testo = 'L\'asta si sgancia con ' + f(m, 1) + ' denti ancora agganciati: apre troppo in anticipo (chat). Serve un delayer o una pinna più lunga, poi ricontrolla.'; }
      else if (m >= 2.5) { stato = 'Giusto'; cls = 'acc'; testo = 'Tra 2,5 e 3,5 denti: il riferimento del gruppo è 2,5–3.'; }
      else if (m >= 1.5) { stato = 'Al limite'; cls = ''; testo = 'Poco margine: lo spingipallino rischia di non essere chiuso quando parte il pistone. Accorcia un poco la pinna (circa ' + f((2.75 - m) * GRADI_DENTE, 0) + '° di anticipo da recuperare).'; }
      else { stato = 'Troppo tardi'; cls = 'no'; testo = 'L\'asta torna dopo o quasi insieme al pistone: perdi aria e potenza. Recupera circa ' + f((2.75 - m) * GRADI_DENTE, 0) + '° accorciando la pinna, poco per volta.'; }
      var pc = (+G.dentiS || 0) * GRADI_DENTE;
      document.getElementById('kpiCiclo').innerHTML =
        '<div class="kpi ' + cls + '"><b>' + stato + '</b><span>Tempo dell\'asta</span></div>' +
        '<div class="kpi"><b>' + f(pc, 0) + '<small>°</small></b><span>Anticipo rilascio pistone</span></div>' +
        '<div class="kpi"><b>' + (16 - dS - dA) + '</b><span>Denti che comprimono</span></div>';
      var note = [testo];
      if (dS) {
        var dopo = m - dS;
        note.push('Togliendo ' + dS + ' denti lato sgancio il pistone parte circa ' + f(pc, 0) + '° prima.');
        if (dopo < 2.5) note.push('Se il margine l\'hai misurato col settoriale ancora intero, dopo il taglio ' + (dopo <= 0 ? 'l\'asta tornerebbe dopo il rilascio del pistone' : 'scende a circa ' + f(dopo, 1) + ' denti') + ': dovrai anticipare l\'asta di circa ' + f((2.75 - dopo) * GRADI_DENTE, 0) + '° (pinna o delayer).');
      }
      if (dA) note.push('Denti tolti lato aggancio: il rilascio non cambia, ma cambia il primo dente che ingrana. Ricontrolla l\'AOE.');
      if (dS + dA >= 3) note.push('Con canne lunghe o DMR meglio non oltre –2: serve tutto il volume.');
      note.push('L\'ultimo dente del pistone che lavora deve essere in metallo.');
      document.getElementById('notaCiclo').innerHTML = esc(note.join(' '));
    }
    function sp() {
      var mis = n(G.giocoMis), vol = n(G.giocoVoluto), box = document.getElementById('kpiSp');
      if (mis == null || vol == null) { box.innerHTML = ''; return; }
      var serve = Math.round((mis - vol) * 100) / 100;
      if (serve <= 0) { box.innerHTML = '<div class="kpi"><b>Nessuno</b><span>Il gioco è già entro il valore voluto</span></div>'; return; }
      if (!G.spessori.length) { box.innerHTML = '<div class="kpi"><b>–</b><span>Seleziona gli spessori che hai</span></div>'; return; }
      var b = combinaSpessori(serve, G.spessori);
      var resto = Math.round((mis - b.somma) * 100) / 100;
      box.innerHTML =
        '<div class="kpi acc"><b>' + (b.scelti.length ? b.scelti.map(function (x) { return f(x, 2); }).join(' + ') : '–') + '</b><span>Spessori da mettere</span></div>' +
        '<div class="kpi"><b>' + f(b.somma, 2) + ' <small>mm</small></b><span>Totale</span></div>' +
        '<div class="kpi' + (resto > 0.25 ? ' no' : '') + '"><b>' + f(resto, 2) + ' <small>mm</small></b><span>Gioco che resta</span></div>';
    }
    app.addEventListener('input', function (e) {
      var el = e.target;
      if (el.dataset.g) { G[el.dataset.g] = el.value; salva(); ciclo(); sp(); }
      else if (el.dataset.sp) {
        var v = +el.dataset.sp; G.spessori = G.spessori.filter(function (x) { return x !== v; });
        if (el.checked) G.spessori.push(v); salva(); sp();
      } else if (el.dataset.c) {
        if (el.checked) G.check[el.dataset.c] = 1; else delete G.check[el.dataset.c];
        el.closest('li').className = el.checked ? 'ok' : ''; salva();
      }
    });
    document.getElementById('azzera').onclick = function () {
      if (!confirm('Togliere tutte le spunte?')) return;
      G.check = {}; salva();
      Array.prototype.forEach.call(app.querySelectorAll('input[data-c]'), function (c) { c.checked = false; c.closest('li').className = ''; });
    };
    ciclo(); sp();
  };
})();
