/* Gearbox Lab — interfaccia */
(function () {
  'use strict';
  var D = window.GBL_DATI, DB = window.GBL_DB, MOT = window.MOTORI || [];
  var app = document.getElementById('app');
  var CHIAVE = 'gbl-stato-v1';

  // ---------- stato (salvato sul telefono)
  var BASE = {
    tab: 'calcolo',
    v: '11.1', k: '675', motore: '', tpaMan: 17, ternaModo: 'nom', terna: '13:1',
    dt: [30, 10, 39, 10, 32, 20], dsg: false, denti: 0, jCrono: '', mah: 1450, amp: '', rofTarget: 30,
    piattaforma: 'm4', canna: 300, mollaMs: 100,
    corpo: '', gearbox: '', centralina: '', motoreTipo: 'spazzole', pignone: '', terna2: '', boccole: '', gruppoAria: '', asta: '', camera: '', gommino: '', molla: '', caricatori: ''
  };
  var S = Object.assign({}, BASE);
  try { Object.assign(S, JSON.parse(localStorage.getItem(CHIAVE) || '{}')); } catch (e) {}
  function salva() { try { localStorage.setItem(CHIAVE, JSON.stringify(S)); } catch (e) {} }

  // ---------- utilità
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(x) { var v = parseFloat(String(x).replace(',', '.')); return isFinite(v) ? v : null; }
  function f(x, d) { return x == null || !isFinite(x) ? '–' : x.toLocaleString('it-IT', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 }); }
  function opzioni(lista, sel) { return lista.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(sel) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function fonte(c) { return c.split('+').map(function (x) { return D.FONTI[x] || x; }).join(' · '); }

  // ---------- calcoli
  function rapporto() {
    if (S.ternaModo === 'denti') {
      var t = S.dt.map(n);
      if (t.some(function (x) { return !x; })) return null;
      return (t[0] / t[1]) * (t[2] / t[3]) * (t[4] / t[5]);
    }
    var r = D.TERNE.filter(function (x) { return x[0] === S.terna; })[0];
    return r ? r[1] : null;
  }
  function motoreSel() { return S.motore === '' ? null : MOT[+S.motore] || null; }
  function tpa() { var m = motoreSel(); return m && m[2] ? m[2] : n(S.tpaMan); }
  function calcola() {
    var V = n(S.v), K = n(S.k), T = tpa(), R = rapporto(), out = { V: V, K: K, T: T, R: R };
    if (V && K && T && R) { out.rof = K * V / (T * R) * (S.dsg ? 2 : 1); }
    out.dentiConsigliati = out.rof != null && !S.dsg ? D.dentiPerRof(out.rof) : null;
    var denti = +S.denti || 0;
    var j0 = n(S.jCrono);
    out.jStimata = !j0;
    if (!j0 && n(S.mollaMs)) j0 = 0.0001 * Math.pow(n(S.mollaMs), 2); // E = ½·0,0002 kg·v² (molla dichiarata con pallini 0,20 g)
    out.j0 = j0;
    out.jFin = j0 ? j0 - (j0 / 16) * denti : null;
    var mah = n(S.mah);
    if (mah && V && out.jFin) { out.palliniS = (mah - 300) * 0.36 * V / out.jFin; out.palliniR = (mah - 300) * 0.648 * V / out.jFin; }
    var A = n(S.amp);
    if (A && V && out.jFin && out.rof) out.eff = out.jFin * out.rof / (V * A) * 100;
    var tgt = n(S.rofTarget);
    if (tgt && V && K && R) out.tpaPerTarget = K * V / ((S.dsg ? tgt / 2 : tgt) * R);
    var minTpa = V >= 14 ? 25 : V >= 11 ? 15 : 10;
    out.tpaBasso = T && T < minTpa ? minTpa : null;
    return out;
  }

  // ---------- schede
  var TABS = { calcolo: vistaCalcolo, configura: vistaConfigura, guida: function () { window.GBL_GUIDA(app); }, misure: vistaMisure, rif: vistaRif };
  var stacca = null;
  function vai(t) {
    if (stacca) { try { stacca(); } catch (e) {} stacca = null; }
    S.tab = TABS[t] ? t : 'calcolo'; salva();
    // contenitore nuovo: così gli ascoltatori della scheda precedente spariscono
    var nuovo = app.cloneNode(false); app.parentNode.replaceChild(nuovo, app); app = nuovo;
    Array.prototype.forEach.call(document.querySelectorAll('#tabs button'), function (b) { b.classList.toggle('on', b.dataset.tab === S.tab); });
    TABS[S.tab]();
    window.scrollTo(0, 0);
  }
  document.getElementById('tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) vai(b.dataset.tab); });

  // aggiorna lo stato da un campo e ricalcola senza ridisegnare il form
  function lega(radice, ricalcola) {
    radice.addEventListener('input', function (e) {
      var el = e.target, k = el.dataset.k; if (!k) return;
      if (k.indexOf('dt') === 0) S.dt[+k.slice(2)] = el.value;
      else S[k] = el.type === 'checkbox' ? el.checked : el.value;
      salva(); ricalcola(k);
    });
  }

  // ===== CALCOLO
  function opzioniMotori() {
    var gruppi = {}, ordine = [];
    MOT.forEach(function (m, i) { if (!m[2]) return; if (!gruppi[m[0]]) { gruppi[m[0]] = []; ordine.push(m[0]); } gruppi[m[0]].push([i, m[1] + ' · ' + m[2] + ' TPA']); });
    ordine.sort(function (a, b) { return a.localeCompare(b); });
    return '<option value="">TPA inserito a mano</option>' + ordine.map(function (g) {
      return '<optgroup label="' + esc(g) + '">' + opzioni(gruppi[g], S.motore) + '</optgroup>';
    }).join('');
  }
  function vistaCalcolo() {
    app.innerHTML =
      '<section class="card" id="formCalc"><h2>Motore, batteria, terna</h2><div class="griglia">' +
      '<label>Batteria<select data-k="v">' + opzioni(D.BATTERIE, S.v) + '</select></label>' +
      '<label>Motore (lista 2021)<select data-k="motore">' + opzioniMotori() + '</select></label>' +
      '<label id="lTpa">TPA del motore<input data-k="tpaMan" type="number" inputmode="decimal" step="0.5" value="' + esc(S.tpaMan) + '"></label>' +
      '<label>Costante K<select data-k="k">' + opzioni(D.K, S.k) + '</select></label>' +
      '<label>Terna<select data-k="ternaModo">' + opzioni([['nom', 'Scegli il rapporto'], ['denti', 'Calcola dai denti']], S.ternaModo) + '</select></label>' +
      '<label id="lTerna">Rapporto<select data-k="terna">' + opzioni(D.TERNE.map(function (t) { return [t[0], t[0] + ' (reale ' + f(t[1], 2) + ')']; }), S.terna) + '</select></label>' +
      '</div>' +
      '<div id="bDenti" class="card" style="margin:12px 0 0;background:var(--pan2)"><div class="denti">' +
      ['Conico esterno', 'Pignone', 'Centrale esterno', 'Conico interno', 'Settoriale', 'Centrale interno'].map(function (l, i) {
        return '<label>' + l + '<input data-k="dt' + i + '" type="number" inputmode="numeric" value="' + esc(S.dt[i]) + '"></label>';
      }).join('') + '</div><p class="hint">R = (conico est. / pignone) · (centrale est. / conico int.) · (settoriale / centrale int.)</p></div>' +
      '<div class="griglia" style="margin-top:12px">' +
      '<label class="riga"><input type="checkbox" data-k="dsg"' + (S.dsg ? ' checked' : '') + '> DSG (doppio settoriale)</label>' +
      '<label>Denti tolti al settoriale<select data-k="denti">' + opzioni([[0, 'Nessuno'], [1, '–1'], [2, '–2'], [3, '–3'], [4, '–4'], [5, '–5']], S.denti) + '</select></label>' +
      '</div></section>' +
      '<section class="card"><h2>Risultato</h2><div class="risultati" id="kpi"></div><p class="hint" id="notaCalc"></p></section>' +
      '<section class="card"><h2>Energia e batteria</h2><div class="griglia">' +
      '<label>Joule al crono (corsa piena)<input data-k="jCrono" type="number" inputmode="decimal" step="0.01" placeholder="se vuoto: stima dalla molla" value="' + esc(S.jCrono) + '"></label>' +
      '<label>Molla dichiarata (m/s)<input data-k="mollaMs" type="number" inputmode="numeric" value="' + esc(S.mollaMs) + '"></label>' +
      '<label>Batteria (mAh)<input data-k="mah" type="number" inputmode="numeric" value="' + esc(S.mah) + '"></label>' +
      '<label>Assorbimento misurato (A)<input data-k="amp" type="number" inputmode="decimal" step="0.1" placeholder="facoltativo" value="' + esc(S.amp) + '"></label>' +
      '<label>ROF che vuoi ottenere<input data-k="rofTarget" type="number" inputmode="numeric" value="' + esc(S.rofTarget) + '"></label>' +
      '</div><div class="risultati" id="kpi2" style="margin-top:12px"></div><p class="hint" id="notaE"></p></section>';
    var form = app;
    function aggiorna(k) {
      if (k === 'motore' || k === 'ternaModo' || !k) {
        document.getElementById('lTpa').style.display = S.motore === '' ? '' : 'none';
        document.getElementById('lTerna').style.display = S.ternaModo === 'nom' ? '' : 'none';
        document.getElementById('bDenti').style.display = S.ternaModo === 'denti' ? '' : 'none';
      }
      var c = calcola(), m = motoreSel();
      document.getElementById('kpi').innerHTML =
        '<div class="kpi acc"><b>' + f(c.rof, 1) + ' <small>bb/s</small></b><span>ROF stimato</span></div>' +
        '<div class="kpi"><b>' + f(c.R, 2) + '</b><span>Rapporto reale</span></div>' +
        '<div class="kpi"><b>' + f(c.T, 1) + '</b><span>TPA</span></div>' +
        '<div class="kpi"><b>' + (c.dentiConsigliati ? '–' + c.dentiConsigliati : (S.dsg ? 'DSG' : '–')) + '</b><span>Corsa corta consigliata</span></div>';
      var nota = [];
      if (m) nota.push(esc(m[0] + ' ' + m[1]) + ': ' + (m[3] ? esc(m[3]) + ' giri' : 'giri non indicati') + (m[4] === 'neo' ? ', magneti al neodimio (con K neodimio la stima sale del 20%)' : m[4] === 'fer' ? ', magneti in ferrite' : '') + (m[8] ? ', assorbimento a vuoto ' + esc(m[8]) : '') + '.');
      if (c.tpaBasso) nota.push('<b style="color:var(--no)">Con questa batteria servono almeno ' + c.tpaBasso + ' TPA</b> (guida GR122).');
      nota.push('Formula: ROF = K · V / (TPA · R)' + (S.dsg ? ' × 2 per il DSG' : '') + '. Regola dei denti dal foglio del gruppo: fino a 25 bb/s –1, 25–28 –2, 28–30 –3, oltre –4.');
      document.getElementById('notaCalc').innerHTML = nota.join(' ');
      document.getElementById('kpi2').innerHTML =
        '<div class="kpi' + (c.jFin > 1 ? ' no' : '') + '"><b>' + f(c.jFin, 2) + ' <small>J</small></b><span>Energia ' + (c.jStimata ? 'stimata' : 'finale') + (S.denti > 0 ? ' con –' + S.denti : '') + '</span></div>' +
        '<div class="kpi"><b>' + f(c.palliniS) + '</b><span>Pallini per carica, singolo</span></div>' +
        '<div class="kpi"><b>' + f(c.palliniR) + '</b><span>Pallini per carica, raffica</span></div>' +
        '<div class="kpi"><b>' + (c.eff != null ? f(c.eff, 1) + ' <small>%</small>' : '–') + '</b><span>Efficienza</span></div>' +
        '<div class="kpi"><b>' + f(c.tpaPerTarget, 1) + '</b><span>TPA per ' + esc(S.rofTarget) + ' bb/s</span></div>';
      var ne = ['Ogni dente tolto costa circa 1/16 dell\'energia (foglio del gruppo).'];
      if (c.jStimata) ne.push('Senza crono l\'energia è stimata dalla molla con pallini 0,20 g: è solo un\'indicazione, la tenuta del gruppo aria cambia molto.');
      if (c.jFin > 1) ne.push('<b style="color:var(--no)">Sopra 1 J: oltre il limite italiano.</b>');
      if (c.eff != null) ne.push('Efficienza intorno al 15% buona, sotto il 10% qualcosa frena (spessoramento, assorbimento).');
      document.getElementById('notaE').innerHTML = ne.join(' ');
    }
    lega(form, aggiorna); aggiorna();
  }

  // ===== CONFIGURA
  function cfgPerRegole() {
    var c = calcola();
    return {
      corpo: S.corpo, gearbox: S.gearbox, centralina: S.centralina, motoreTipo: S.motoreTipo, pignone: S.pignone, terna: S.terna2, boccole: S.boccole,
      gruppoAria: S.gruppoAria, asta: S.asta, camera: S.camera, gommino: S.gommino, molla: S.molla, caricatori: S.caricatori,
      dsg: S.dsg, denti: +S.denti || 0, rof: c.rof || 0, joule: c.jFin || 0, canna: n(S.canna) || 0, molla_ms: n(S.mollaMs) || 0, piattaforma: S.piattaforma
    };
  }
  var ETICHETTE = { no: 'Da evitare', lav: 'Con lavoro', att: 'Attenzione', ok: 'Confermato' };
  function vistaConfigura() {
    var campi = ['corpo', 'gearbox', 'centralina', 'motoreTipo', 'pignone', 'terna', 'boccole', 'gruppoAria', 'asta', 'camera', 'gommino', 'molla', 'caricatori'];
    app.innerHTML =
      '<section class="card"><h2>Base</h2><div class="griglia">' +
      '<label>Piattaforma<select data-k="piattaforma">' + opzioni(D.PIATTAFORME.map(function (p) { return [p.id, p.nome]; }), S.piattaforma) + '</select></label>' +
      '<label>Canna interna (mm)<input data-k="canna" type="number" inputmode="numeric" value="' + esc(S.canna) + '"></label>' +
      '<label>Molla dichiarata (m/s)<input data-k="mollaMs" type="number" inputmode="numeric" value="' + esc(S.mollaMs) + '"></label>' +
      '</div><p class="hint">DSG, denti tolti e ROF vengono dalla scheda Calcolo.</p></section>' +
      '<section class="card"><h2>Pezzi</h2><div class="griglia">' +
      campi.map(function (k) {
        var sc = D.SCELTE[k], chiave = k === 'terna' ? 'terna2' : k;
        return '<label>' + esc(sc.nome) + '<select data-k="' + chiave + '">' + opzioni(sc.voci, S[chiave]) + '</select></label>';
      }).join('') + '</div></section>' +
      '<section class="card"><h2>Gruppo aria e hop-up</h2><div class="risultati" id="kpiCfg"></div><p class="hint" id="notaCfg"></p></section>' +
      '<section class="card"><h2>Avvisi di compatibilità</h2><div class="legenda">' +
      ['no', 'lav', 'att', 'ok'].map(function (l) { return '<span class="tag ' + l + '">' + ETICHETTE[l] + '</span>'; }).join('') +
      '</div><ul class="avvisi" id="avvisi"></ul></section>' +
      '<section class="card" id="cardBuild"></section>';
    function aggiorna() {
      var p = D.PIATTAFORME.filter(function (x) { return x.id === S.piattaforma; })[0] || D.PIATTAFORME[0];
      var noz = p.nozzle ? (p.nozzle[0] === p.nozzle[1] ? f(p.nozzle[0], 2) : f(p.nozzle[0], 2) + '–' + f(p.nozzle[1], 2)) : '?';
      var nozNota = '';
      if (S.camera === 'retro' || S.camera === 'retropro') { noz = '21,30–21,40'; nozNota = 'per la T-hop Retroarms'; }
      else if (S.camera === 'umbrella') { noz = '21,30'; nozNota = 'consigliato per Umbrella Armory'; }
      else if (S.camera === 'evo' || (S.corpo === 'evo' && !S.camera)) { noz = 'SLIM'; nozNota = 'camera Evolution / Novritsch'; }
      else if (S.camera === 'specna' || (S.corpo === 'specna' && !S.camera)) { nozNota = 'tipo slim (camera Specna)'; }
      else if (S.corpo === 'vfc' && (S.camera === '' || S.camera === 'vfcrot' || S.camera === 'vfcold') && p.id === 'm4') { noz = '21,15'; nozNota = 'originale VFC'; }
      var canna = n(S.canna), cil = D.cilindroPer(canna), cilTxt, cilNota = '';
      if (S.dsg) { cilTxt = 'Pieno'; cilNota = 'Col DSG si usa il cilindro pieno.'; }
      else if (!cil) cilTxt = '–';
      else if (cil.esatto) { cilTxt = 'Tipo ' + cil.c.tipo; cilNota = 'Foro ' + cil.c.foro + ' (canne ' + cil.c.min + '–' + (cil.c.max > 9000 ? 'oltre' : cil.c.max) + ' mm).'; }
      else { cilTxt = (cil.sotto ? cil.sotto.tipo : '') + (cil.sotto && cil.sopra ? ' / ' : '') + (cil.sopra ? cil.sopra.tipo : ''); cilNota = 'Lunghezza tra due tipi: scegli in base al volume o fora un cilindro pieno (rapporto cilindro/canna 1,5:1–2:1).'; }
      var ms = n(S.mollaMs), dur = D.durezzaPer(ms);
      document.getElementById('kpiCfg').innerHTML =
        '<div class="kpi acc"><b>' + noz + ' <small>mm</small></b><span>Spingipallino' + (nozNota ? ' · ' + esc(nozNota) : '') + '</span></div>' +
        '<div class="kpi"><b>' + esc(cilTxt) + '</b><span>Cilindro</span></div>' +
        '<div class="kpi"><b>' + esc(dur || '–') + '</b><span>Durezza gommino</span></div>' +
        '<div class="kpi"><b>' + esc(p.gb) + '</b><span>Gearbox</span></div>';
      document.getElementById('notaCfg').innerHTML = [esc(p.n || ''), esc(cilNota), dur ? 'Durezza per ' + ms + ' m/s: col freddo il gommino indurisce, col caldo si ammorbidisce.' : '', 'Misure riportate da utenti: confermale col calibro.'].filter(Boolean).join(' ');
      var c = cfgPerRegole(), ordine = { no: 0, lav: 1, att: 2, ok: 3 };
      var lista = D.REGOLE.filter(function (r) { try { return r.se(c); } catch (e) { return false; } });
      lista.sort(function (a, b) { return ordine[a.liv] - ordine[b.liv]; });
      document.getElementById('avvisi').innerHTML = lista.length ? lista.map(function (r) {
        return '<li class="' + r.liv + '"><span class="tag ' + r.liv + '">' + ETICHETTE[r.liv] + '</span><div>' + esc(r.t) + '<span class="fonte">' + esc(fonte(r.f)) + '</span></div></li>';
      }).join('') : '<li><span class="vuoto">Nessun avviso per questa combinazione. Le fonti non coprono tutto: assenza di avvisi non vuol dire compatibile.</span></li>';
    }
    lega(app, aggiorna); aggiorna(); disegnaBuild();
  }
  var staccaBuild = null;
  function disegnaBuild() {
    var box = document.getElementById('cardBuild'); if (!box) return;
    if (staccaBuild) { staccaBuild(); staccaBuild = null; }
    if (!DB.attivo) { box.innerHTML = '<h2>Configurazioni salvate</h2><p class="hint">Il salvataggio online si attiva quando l\'app è collegata a Firebase. La configurazione attuale resta comunque salvata su questo telefono.</p>'; return; }
    if (!DB.user) { box.innerHTML = '<h2>Configurazioni salvate</h2><p class="hint">Accedi per salvare le tue configurazioni.</p><div class="azioni"><button class="btn acc" id="bLogin">Accedi con Google</button></div>'; document.getElementById('bLogin').onclick = login; return; }
    box.innerHTML = '<h2>Configurazioni salvate</h2><div class="azioni" style="margin-top:0"><input id="nomeBuild" placeholder="Nome (es. M4 DMR Tauri)" style="flex:1;min-width:180px"><button class="btn acc" id="bSalva">Salva</button></div><ul class="build" id="listaBuild"></ul>';
    document.getElementById('bSalva').onclick = function () {
      var nome = document.getElementById('nomeBuild').value.trim() || 'Senza nome';
      var cfg = {}; Object.keys(BASE).forEach(function (k) { if (k !== 'tab') cfg[k] = S[k]; });
      DB.salvaBuild(nome, cfg).then(function () { document.getElementById('nomeBuild').value = ''; }).catch(function (e) { alert('Non salvata: ' + e.message); });
    };
    staccaBuild = DB.build(function (l) {
      var ul = document.getElementById('listaBuild'); if (!ul) return;
      ul.innerHTML = l.length ? l.map(function (b) { return '<li><span>' + esc(b.nome) + '</span><button class="btn picc" data-apri="' + b.id + '">Apri</button><button class="btn picc" data-canc="' + b.id + '">Elimina</button></li>'; }).join('') : '<li class="vuoto">Ancora nessuna.</li>';
      ul.onclick = function (e) {
        var a = e.target.dataset.apri, c = e.target.dataset.canc;
        if (a) { var b = l.filter(function (x) { return x.id === a; })[0]; if (b) { Object.assign(S, b.cfg); salva(); vistaConfigura(); } }
        if (c && confirm('Eliminare questa configurazione?')) DB.cancellaBuild(c);
      };
    });
  }

  // ===== MISURE
  var PEZZI = ['Spingipallino (lunghezza)', 'Testa cilindro (beccuccio)', 'Cilindro', 'Pistone', 'Testa pistone', 'Conico (altezza)', 'Centrale', 'Settoriale', 'Pignone', 'Boccola', 'Asta spingipallino', 'Canna (diametro interno)', 'Canna (lunghezza)', 'Gommino', 'Camera hop-up', 'Molla (lunghezza)', 'Guidamolla', 'Altro'];
  function login() { DB.login().catch(function (e) { alert('Accesso non riuscito: ' + e.message); }); }
  function vistaMisure() {
    if (!DB.attivo) {
      app.innerHTML = '<section class="card"><h2>Archivio misure</h2><p>L\'archivio condiviso si attiva quando l\'app è collegata al suo progetto Firebase.</p><p class="hint">Qui tu (e chi inviti) registrerete le misure prese col calibro su ogni pezzo, con marca e lotto. Dopo qualche esemplare l\'app calcola minimo, massimo e media: le tolleranze reali di ogni marca.</p></section>';
      return;
    }
    if (!DB.user) {
      app.innerHTML = '<section class="card"><h2>Archivio misure</h2><p>Accedi con Google per vedere e aggiungere le misure.</p><div class="azioni"><button class="btn acc" id="bLogin">Accedi con Google</button></div></section>';
      document.getElementById('bLogin').onclick = login; return;
    }
    app.innerHTML =
      '<section class="card"><h2>Nuova misura</h2><form id="fMis"><div class="griglia">' +
      '<label>Pezzo<select name="pezzo">' + opzioni(PEZZI.map(function (p) { return [p, p]; }), '') + '</select></label>' +
      '<label>Marca<input name="marca" required list="dlMarche" autocomplete="off"></label>' +
      '<label>Modello<input name="modello" placeholder="es. 13:1, Type B, 21.20"></label>' +
      '<label>Cosa misuri<input name="grandezza" placeholder="es. lunghezza totale" list="dlGrand"></label>' +
      '<label>Valore (mm)<input name="valore" required type="number" inputmode="decimal" step="0.01"></label>' +
      '<label>Lotto / acquisto<input name="lotto" placeholder="es. Taiwangun 11/2026"></label>' +
      '</div><label style="margin-top:10px">Note<textarea name="note" rows="2"></textarea></label>' +
      '<div class="azioni"><button class="btn acc" type="submit">Aggiungi</button></div></form>' +
      '<datalist id="dlMarche"></datalist><datalist id="dlGrand"><option value="lunghezza totale"><option value="diametro interno"><option value="diametro esterno"><option value="altezza"><option value="spessore"></datalist></section>' +
      '<section class="card"><h2>Tolleranze per marca</h2><input class="cerca" id="cercaMis" placeholder="Cerca pezzo, marca o modello"><div class="scroll"><table><thead><tr><th>Pezzo</th><th>Marca / modello</th><th>Misura</th><th>N</th><th>Min</th><th>Max</th><th>Media</th><th>Scarto</th></tr></thead><tbody id="tAgg"></tbody></table></div></section>' +
      '<section class="card"><h2>Ultime misure</h2><div class="scroll"><table><thead><tr><th>Pezzo</th><th>Marca / modello</th><th>Valore</th><th>Chi</th><th></th></tr></thead><tbody id="tMis"></tbody></table></div></section>';
    var dati = [];
    document.getElementById('fMis').onsubmit = function (e) {
      e.preventDefault();
      var fd = new FormData(e.target), m = {};
      fd.forEach(function (v, k) { m[k] = String(v).trim(); });
      m.valore = n(m.valore); if (m.valore == null) return;
      DB.aggiungiMisura(m).then(function () { e.target.valore.value = ''; e.target.note.value = ''; }).catch(function (er) { alert('Non salvata: ' + er.message); });
    };
    function disegna() {
      var q = (document.getElementById('cercaMis').value || '').toLowerCase();
      var gr = {};
      dati.forEach(function (m) {
        var k = [m.pezzo, m.marca, m.modello || '', m.grandezza || ''].join('|');
        (gr[k] = gr[k] || { m: m, v: [] }).v.push(m.valore);
      });
      var righe = Object.keys(gr).map(function (k) { return gr[k]; }).filter(function (g) {
        return !q || [g.m.pezzo, g.m.marca, g.m.modello, g.m.grandezza].join(' ').toLowerCase().indexOf(q) >= 0;
      }).sort(function (a, b) { return (a.m.pezzo + a.m.marca).localeCompare(b.m.pezzo + b.m.marca); });
      document.getElementById('tAgg').innerHTML = righe.length ? righe.map(function (g) {
        var v = g.v, mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), md = v.reduce(function (a, b) { return a + b; }, 0) / v.length;
        return '<tr><td>' + esc(g.m.pezzo) + '</td><td>' + esc(g.m.marca) + (g.m.modello ? ' ' + esc(g.m.modello) : '') + '</td><td>' + esc(g.m.grandezza || '') + '</td><td class="num">' + v.length +
          '</td><td class="num">' + f(mn, 2) + '</td><td class="num">' + f(mx, 2) + '</td><td class="num">' + f(md, 2) + '</td><td class="num">' + (v.length > 1 ? '±' + f((mx - mn) / 2, 2) : '–') + '</td></tr>';
      }).join('') : '<tr><td colspan="8" class="vuoto">Nessuna misura ancora.</td></tr>';
      document.getElementById('tMis').innerHTML = dati.slice(0, 60).map(function (m) {
        var mia = DB.user && (m.uid === DB.user.uid || DB.admin);
        return '<tr><td>' + esc(m.pezzo) + (m.note ? '<span class="fonte">' + esc(m.note) + '</span>' : '') + '</td><td>' + esc(m.marca) + (m.modello ? ' ' + esc(m.modello) : '') + (m.lotto ? '<span class="fonte">' + esc(m.lotto) + '</span>' : '') +
          '</td><td class="num">' + f(m.valore, 2) + '</td><td>' + esc(m.autore || '') + '</td><td>' + (mia ? '<button class="btn picc" data-canc="' + m.id + '">×</button>' : '') + '</td></tr>';
      }).join('');
      var marche = {}; dati.forEach(function (m) { marche[m.marca] = 1; });
      document.getElementById('dlMarche').innerHTML = Object.keys(marche).sort().map(function (x) { return '<option value="' + esc(x) + '">'; }).join('');
    }
    document.getElementById('cercaMis').oninput = disegna;
    document.getElementById('tMis').onclick = function (e) { var id = e.target.dataset.canc; if (id && confirm('Eliminare questa misura?')) DB.cancellaMisura(id); };
    stacca = DB.misure(function (l) { dati = l; disegna(); }, function (e) { app.insertAdjacentHTML('afterbegin', '<p class="card" style="color:var(--no)">Errore archivio: ' + esc(e.message) + '</p>'); });
    disegna();
  }

  // ===== RIFERIMENTI
  function tabella(intest, righe, fonteCol) {
    return '<div class="scroll"><table><thead><tr>' + intest.map(function (h) { return '<th>' + esc(h) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      righe.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i === 1 ? ' class="num"' : '') + '>' + esc(fonteCol && i === r.length - 1 ? fonte(c) : c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function vistaRif() {
    app.innerHTML =
      '<section class="card"><h2>Spingipallino (mm)</h2>' + tabella(['Piattaforma / camera', 'Lunghezza', 'Fonte'], D.RIF.nozzle, true) +
      '<p class="hint">Test rapido: se non senti il gommino spingere, è corto; se spinge ma resta più di 0,5 mm di luce tra gearbox e camera, è lungo.</p></section>' +
      '<section class="card"><h2>Cilindro per canna</h2>' + tabella(['Tipo', 'Foro', 'Canna consigliata (mm)'], D.CILINDRI.map(function (c) { return [c.tipo, c.foro, c.max > 9000 ? 'oltre ' + c.min : c.min + '–' + c.max]; })) + '</section>' +
      '<section class="card"><h2>Terne: rapporto reale</h2>' + tabella(['Nominale', 'Reale'], D.TERNE.map(function (t) { return [t[0], f(t[1], 2)]; })) + '</section>' +
      '<section class="card"><h2>Giochi e tolleranze</h2>' + tabella(['Punto', 'Valore', 'Fonte'], D.RIF.gioco, true) + '</section>' +
      '<section class="card"><h2>Molle e canne</h2>' + tabella(['Molla', 'Velocità (0,20 g)'], D.RIF.molle) + '<h3>Diametro canna</h3>' + tabella(['Tipo', 'Diametro'], D.RIF.canne) + '</section>' +
      '<section class="card"><h2>Lista motori</h2><input class="cerca" id="cercaMot" placeholder="Cerca marca o modello"><div class="scroll"><table><thead><tr><th>Marca</th><th>Modello</th><th>TPA</th><th>Giri</th><th>Magneti</th><th>Albero</th><th>Assorb.</th></tr></thead><tbody id="tMot"></tbody></table></div><p class="hint">Fonte: "Lista motori aggiornata 15-01-21" (sezione STRUMENTI UTILI). I motori usciti dopo il 2021 non ci sono.</p></section>' +
      '<section class="card"><h2>Fonti</h2><p class="hint">' + Object.keys(D.FONTI).map(function (k) { return esc(D.FONTI[k]); }).join(' · ') + '. La guida GR122 è di Ruben Giovenzana: citala sempre e non smembrarla.</p></section>';
    function mot() {
      var q = (document.getElementById('cercaMot').value || '').toLowerCase();
      document.getElementById('tMot').innerHTML = MOT.filter(function (m) { return !q || (m[0] + ' ' + m[1]).toLowerCase().indexOf(q) >= 0; }).map(function (m) {
        return '<tr><td>' + esc(m[0]) + '</td><td>' + esc(m[1]) + '</td><td class="num">' + (m[2] || '') + '</td><td class="num">' + esc(m[3]) + '</td><td>' + (m[4] === 'neo' ? 'Neodimio' : m[4] === 'fer' ? 'Ferrite' : '') + '</td><td>' + esc(m[5]) + '</td><td class="num">' + esc(m[8]) + '</td></tr>';
      }).join('');
    }
    document.getElementById('cercaMot').oninput = mot; mot();
  }

  // ---------- utente in alto
  DB.ascolta(function () {
    var u = document.getElementById('utente');
    if (DB.attivo && DB.user) { u.innerHTML = esc(DB.user.displayName || DB.user.email) + ' · <a href="#" id="esci" style="color:var(--acc2)">esci</a>'; document.getElementById('esci').onclick = function (e) { e.preventDefault(); DB.logout(); }; }
    else u.textContent = '';
    if (S.tab === 'misure') vai('misure');
    else if (S.tab === 'configura') disegnaBuild();
  });

  vai(S.tab);
})();
