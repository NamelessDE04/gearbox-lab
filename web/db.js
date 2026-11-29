/* Collegamento a Firebase di Gearbox Lab.
   Raccolte:
   - misure/{id}  { pezzo, marca, modello, grandezza, valore (mm), lotto, note, uid, autore, t }   leggibili da chi ha fatto l'accesso
   - build/{id}   { uid, nome, cfg, t }                                                         visibili solo al proprietario */
(function () {
  'use strict';
  var C = window.GBL_CONFIG || {};
  var api = { attivo: false, user: null, admin: false };
  window.GBL_DB = api;
  var fb = window.firebase, auth = null, db = null, asc = [];

  function emetti() { asc.forEach(function (f) { try { f(api); } catch (e) { console.error(e); } }); }
  api.ascolta = function (f) { asc.push(f); f(api); };

  var cfg = C.firebase || {};
  if (fb && cfg.apiKey && cfg.projectId) {
    var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var conf = Object.assign({}, cfg);
    // su iPhone il login deve passare dallo stesso indirizzo dell'app
    if (location.hostname === cfg.projectId + '.web.app' && ios) conf.authDomain = location.hostname;
    else if (!conf.authDomain) conf.authDomain = cfg.projectId + '.firebaseapp.com';
    try {
      fb.initializeApp(conf);
      auth = fb.auth(); db = fb.firestore();
      try { db.enablePersistence({ synchronizeTabs: true }).catch(function () {}); } catch (e) {}
      api.attivo = true;
      auth.getRedirectResult().catch(function (e) { console.warn(e); });
      auth.onAuthStateChanged(function (u) {
        api.user = u || null;
        api.admin = !!(u && C.adminEmail && u.email && u.email.toLowerCase() === C.adminEmail.toLowerCase());
        emetti();
      });
    } catch (e) { console.error(e); api.attivo = false; api.errore = String(e && e.message || e); }
  }

  api.login = function () {
    var p = new fb.auth.GoogleAuthProvider();
    return auth.signInWithPopup(p).catch(function (e) {
      if (e && (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment')) return auth.signInWithRedirect(p);
      throw e;
    });
  };
  api.logout = function () { return auth.signOut(); };
  function nomeUtente() { var u = api.user; return u ? (u.displayName || (u.email || '').split('@')[0]) : ''; }

  // ---------- misure
  api.misure = function (cb, errCb) {
    return db.collection('misure').orderBy('t', 'desc').limit(2000).onSnapshot(function (s) {
      cb(s.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; }));
    }, errCb || function (e) { console.error(e); });
  };
  api.aggiungiMisura = function (m) {
    m.uid = api.user.uid; m.autore = nomeUtente(); m.t = fb.firestore.FieldValue.serverTimestamp();
    return db.collection('misure').add(m);
  };
  api.cancellaMisura = function (id) { return db.collection('misure').doc(id).delete(); };

  // ---------- configurazioni salvate
  api.build = function (cb) {
    return db.collection('build').where('uid', '==', api.user.uid).onSnapshot(function (s) {
      var l = s.docs.map(function (d) { var x = d.data(); x.id = d.id; return x; });
      l.sort(function (a, b) { return ((b.t && b.t.seconds) || 0) - ((a.t && a.t.seconds) || 0); });
      cb(l);
    }, function (e) { console.error(e); });
  };
  api.salvaBuild = function (nome, cfg) {
    return db.collection('build').add({ uid: api.user.uid, nome: nome, cfg: cfg, t: fb.firestore.FieldValue.serverTimestamp() });
  };
  api.cancellaBuild = function (id) { return db.collection('build').doc(id).delete(); };
})();
