/* Gearbox Lab — dati di riferimento e regole di compatibilità.
   Fonti:
   - CHAT  = chat Telegram "AIRSOFT TECH CENTER" (esperienze riportate dagli utenti, 2025-2026)
   - GUIDA = "Guida tecnica alla meccanica delle AEG" di Ruben Giovenzana (GR122 Airsoft Custom)
   - FOGLIO = fogli Excel "rof.xlsx" e "ROF guida aggiornato + tpa motore.xlsx" (sezione STRUMENTI UTILI)
   Le misure sono riportate da utenti: vanno sempre confermate col calibro. */
(function () {
  'use strict';
  var D = {};

  D.FONTI = {
    CHAT: 'Chat AIRSOFT TECH CENTER',
    GUIDA: 'Guida meccanica AEG – R. Giovenzana (GR122)',
    FOGLIO: 'Fogli ROF – STRUMENTI UTILI',
    LEGGE: 'Limite legale italiano',
    WEB: 'Schede tecniche VFC / negozi (Evike, PTS, Redwolf)'
  };

  // terne: rapporto nominale → reale (GUIDA / FOGLIO)
  D.TERNE = [
    ['10:1', 10.44], ['12:1', 12.65], ['13:1', 13.65], ['16:1', 17.28], ['18:1', 18.72],
    ['200:100', 23.79], ['300:100', 26.43], ['32:1', 31.91]
  ];

  D.BATTERIE = [
    ['7.4', '7,4 V LiPo 2S (nominale)'], ['8.4', '8,4 V LiPo 2S carica'], ['11.1', '11,1 V LiPo 3S (nominale)'],
    ['12.6', '12,6 V LiPo 3S carica'], ['9.9', '9,9 V LiFe 3S'], ['14.8', '14,8 V LiPo 4S']
  ];
  D.K = [['675', 'Conservativo (fogli del gruppo, ferrite o batterie normali)'], ['809.5', 'Neodimio (guida GR122)']];

  // regola denti da togliere in base al ROF (FOGLIO)
  D.dentiPerRof = function (rof) {
    if (rof <= 25) return 1; if (rof <= 28) return 2; if (rof <= 30) return 3; return 4;
  };

  // piattaforme: gearbox e spingipallino di serie (mm). n = note
  D.PIATTAFORME = [
    { id: 'm4', nome: 'M4 / M16 / AR (V2)', gb: 'V2', nozzle: [21.2, 21.22], f: 'GUIDA+CHAT', n: "L'80% degli spingipallino da M4 è 21,20." },
    { id: 'vfcvirgo', nome: 'VFC Virgo / Avalon (V2 ECS, cambio molla rapido)', gb: 'V2 VFC', nozzle: [21.15, 21.15], f: 'CHAT+WEB', n: 'Kit VFC BCM AIR Virgo: gearbox ECS con boccole a sfera da 8 mm, ingranaggi in acciaio, cambio molla rapido, centralina programmabile con doppio mosfet, camera rotativa VFC. Canna interna circa 275 mm con canna esterna da 11.5". Di serie 350–360 FPS dichiarati.' },
    { id: 'm4cymap', nome: 'M4 / Noveske Cyma Platinum (V2)', gb: 'V2', nozzle: [21.4, 21.5], f: 'CHAT', n: 'Originale 21,40–21,50; una parte interna può ostruire il condotto.' },
    { id: 'car15', nome: 'M16A1 / XM177 / CAR-15 (V2)', gb: 'V2', nozzle: [20.77, 20.77], f: 'GUIDA' },
    { id: 'mp5', nome: 'MP5 A4/A5/SD (V2)', gb: 'V2', nozzle: [20.4, 20.4], f: 'GUIDA' },
    { id: 'mp5k', nome: 'MP5K / PDW (V2)', gb: 'V2', nozzle: [21.05, 21.05], f: 'GUIDA' },
    { id: 'mp5cyma', nome: 'MP5 Cyma (V2)', gb: 'V2', nozzle: [21.6, 21.6], f: 'CHAT', n: 'Misura difficile da trovare aftermarket.' },
    { id: 'g3', nome: 'G3 / SG-1 / MC51 (V2)', gb: 'V2', nozzle: [21.2, 21.2], f: 'GUIDA' },
    { id: 'sr25', nome: 'SR25 (V2.5)', gb: 'V2.5', nozzle: [24.3, 24.3], f: 'CHAT', n: 'Pistone a 19 denti (GUIDA).' },
    { id: 'ak', nome: 'AK (V3) LCT / Cyma / G&G', gb: 'V3', nozzle: [19.63, 19.75], f: 'GUIDA+CHAT' },
    { id: 'akel', nome: 'AK E&L (V3)', gb: 'V3', nozzle: [20.7, 20.77], f: 'CHAT', n: 'Camera più avanzata rispetto agli altri AK.' },
    { id: 'g36', nome: 'G36 (V3)', gb: 'V3', nozzle: [24.27, 24.27], f: 'GUIDA' },
    { id: 'sig', nome: 'SIG 550/551/552 (V3)', gb: 'V3', nozzle: [22.26, 22.3], f: 'GUIDA+CHAT', n: 'Conviene la testa cilindro V2, che ha il beccuccio più lungo.' },
    { id: 'aug', nome: 'AUG (V3)', gb: 'V3', nozzle: [24.6, 24.6], f: 'GUIDA' },
    { id: 'p90', nome: 'P90 (V6)', gb: 'V6', nozzle: [20.73, 20.73], f: 'GUIDA' },
    { id: 'm14', nome: 'M14 (V7)', gb: 'V7', nozzle: null, f: 'GUIDA', n: 'Nessuna misura di spingipallino nelle fonti.' }
  ];

  // cilindro per lunghezza canna (GUIDA, riga "utilizzo consigliato")
  D.CILINDRI = [
    { tipo: '4 / E', foro: 'a 1/2', min: 106, max: 208 },
    { tipo: '3 / D', foro: 'a 3/4', min: 229, max: 301 },
    { tipo: '2 / C', foro: 'a 4/5', min: 357, max: 369 },
    { tipo: '1 / B', foro: 'sul labbro', min: 407, max: 455 },
    { tipo: '0 / A', foro: 'nessun foro (pieno)', min: 470, max: 9999 }
  ];
  D.cilindroPer = function (mm) {
    if (!mm) return null;
    for (var i = 0; i < D.CILINDRI.length; i++) { var c = D.CILINDRI[i]; if (mm >= c.min && mm <= c.max) return { esatto: true, c: c }; }
    var sotto = null, sopra = null;
    D.CILINDRI.forEach(function (c) { if (c.max < mm) sotto = c; if (c.min > mm && !sopra) sopra = c; });
    return { esatto: false, sotto: sotto, sopra: sopra };
  };

  // durezza gommino per velocità (GUIDA)
  D.durezzaPer = function (ms) {
    if (!ms) return null;
    if (ms < 90) return '50°';
    if (ms < 110) return '50–60°';
    if (ms <= 120) return '60–70°';
    if (ms < 130) return '70°';
    if (ms <= 140) return '70–75°';
    if (ms <= 150) return '75–80°';
    return '80°';
  };

  // ---------- scelte del configuratore
  D.SCELTE = {
    corpo: { nome: 'Gusci / replica', voci: [
      ['', 'Non indicato'], ['vfc', 'VFC'], ['specna', 'Specna Arms'], ['ka', 'King Arms'], ['ca', 'Classic Army'], ['cyma', 'Cyma'],
      ['cymap', 'Cyma Platinum'], ['ecwell', 'E&C / Well'], ['wekatana', 'WE Katana'], ['gg', 'G&G'], ['ics', 'ICS'], ['marui', 'Tokyo Marui'],
      ['evo', 'Evolution / Novritsch'], ['lct', 'LCT'], ['el', 'E&L'], ['altro', 'Altro']] },
    gearbox: { nome: 'Gearbox', voci: [
      ['', 'Originale della replica'], ['vfcecs', 'VFC ECS (Virgo/Avalon)'], ['ggrinf', 'G&G rinforzato'], ['ggmig', 'G&G MIG (pressofuso)'], ['retro', 'Retroarms'], ['retrovfc', 'Retroarms per VFC'],
      ['lonex', 'Lonex'], ['shs', 'SHS'], ['eon', 'Gate Eon'], ['icssplit', 'ICS split'], ['specna', 'Specna / Aether'], ['modify', 'Modify Torus'], ['altro', 'Altro']] },
    centralina: { nome: 'Centralina', voci: [
      ['', 'Contatti meccanici'], ['virgo', 'VFC Virgo di serie'], ['etugg', 'ETU G&G di serie'], ['etucyma', 'ETU Cyma di serie'], ['titan', 'Gate Titan / Titan 2'], ['aster', 'Gate Aster / Aster 2'],
      ['perun', 'Perun (Hybrid, V2, ETU++)'], ['leviathan', 'Jefftron Leviathan'], ['t238', 'T238'], ['altra', 'Altra']] },
    motoreTipo: { nome: 'Tipo motore', voci: [['spazzole', 'A spazzole'], ['brushless', 'Brushless']] },
    pignone: { nome: 'Pignone motore', voci: [
      ['', 'Non indicato'], ['gg', 'G&G / Ifrit'], ['potency', 'Potency / Brutal'], ['lonex', 'Lonex'], ['shs', 'SHS'], ['solink', 'Solink / Dark Matter'], ['altro', 'Altro']] },
    terna: { nome: 'Terna', voci: [
      ['', 'Originale'], ['shs', 'SHS'], ['solinkel', 'Solink elicoidale (anche Potency, Dark Matter)'], ['solinkdr', 'Solink denti dritti'],
      ['solinknew', 'Solink elicoidale nuova (conico con corona a denti dritti)'], ['lonexel', 'Lonex con conico elicoidale'], ['eon', 'Gate Eon'],
      ['jvan', 'JVAN elicoidale'], ['gg', 'G&G'], ['bigdragon', 'Big Dragon'], ['siegetek', 'Siegetek'], ['altra', 'Altra']] },
    boccole: { nome: 'Boccole', voci: [['', 'Originali'], ['piene', 'Piene / bronzine'], ['cusc', 'Cuscinettate']] },
    gruppoAria: { nome: 'Gruppo aria', voci: [
      ['', 'Originale'], ['nga', 'NGA'], ['fps', 'FPS'], ['dmac', 'DMAC'], ['shs', 'SHS'], ['topmax', 'Top Max (teste)'], ['lonex', 'Lonex'], ['altro', 'Altro']] },
    asta: { nome: 'Asta spingipallino', voci: [
      ['', 'Originale'], ['gate', 'Gate'], ['retrovec', 'Retroarms (vecchia)'], ['retronew', 'Retroarms (nuova)'], ['topmax', 'Top Max'], ['shs', 'SHS'],
      ['fps', 'FPS'], ['lonex', 'Lonex'], ['modify', 'Modify'], ['altra', 'Altra']] },
    camera: { nome: 'Camera hop-up', voci: [
      ['', 'Originale'], ['ggrot', 'G&G rotativa'], ['vfcrot', 'VFC rotativa (recente)'], ['vfcold', 'VFC rotativa vecchia gen'], ['lonexrot', 'Lonex rotativa'],
      ['delta', 'Delta Armory rotativa'], ['retro', 'Retroarms T-hop'], ['retropro', 'Retroarms Pro'], ['maxx', 'Maxx Model'], ['shs', 'SHS'],
      ['specna', 'Specna'], ['evo', 'Evolution / Novritsch'], ['sre', 'Tokyo Marui SRE'], ['umbrella', 'Umbrella Armory'], ['lctrot', 'LCT rotativa'], ['altra', 'Altra']] },
    gommino: { nome: 'Gommino', voci: [
      ['', 'Originale'], ['maple', 'Maple Leaf (Macaron, Super Macaron, MR Hop)'], ['macsil', 'Maple Leaf Super Macaron silicone'], ['thor', 'Psionic Thor'], ['psiflat', 'Psionic flat hop (kit canna + gommino + pressore flat)'],
      ['matrixx3', 'Psionic MatrixX gen3'], ['matrix2', 'Psionic Matrix gen2'], ['4uad', '4uad / 4uantum'], ['prom', 'Prometheus'], ['begadi', 'Begadi'],
      ['guarder', 'Guarder'], ['gg', 'G&G'], ['altro', 'Altro']] },
    molla: { nome: 'Marca molla', voci: [['', 'Non indicata'], ['pirani', 'Pirani'], ['fps', 'FPS'], ['shs', 'SHS'], ['prom', 'Prometheus'], ['guarder', 'Guarder'], ['madbull', 'Madbull'], ['potency', 'Potency'], ['topmax', 'Top Max'], ['altra', 'Altra']] },
    caricatori: { nome: 'Caricatori', voci: [['', 'Originali'], ['pts150', 'PTS EPM 150'], ['pts250', 'PTS 250 monofilari'], ['guarder140', 'Guarder 140'], ['altri', 'Altri']] }
  };

  // ---------- regole: c = configurazione; ritorna true se la regola si applica
  // liv: 'no' = non va / da evitare, 'lav' = va con lavoro, 'att' = attenzione, 'ok' = confermato
  function is(v, lista) { return lista.indexOf(v) >= 0; }
  var ELICOIDALI = ['solinkel', 'solinknew', 'jvan', 'lonexel'];
  function vfc(c) { return c.piattaforma === 'vfcvirgo' || c.corpo === 'vfc'; }
  D.REGOLE = [

    // VFC Virgo / gusci VFC
    { se: function (c) { return vfc(c) && is(c.gearbox, ['', 'vfcecs']); }, liv: 'att', f: 'CHAT+GUIDA', t: 'Gearbox VFC: punto debole davanti (zona testa cilindro e pistone), un utente ne ha rotti due in 9 anni. Arrotonda gli spigoli interni davanti (radiusing) e controlla la battuta del pistone. È considerato "molto largo" da spessorare.' },
    { se: function (c) { return c.piattaforma === 'vfcvirgo' && c.molla_ms >= 100; }, liv: 'att', f: 'WEB+LEGGE', t: 'VFC Virgo: di serie 350–360 FPS dichiarati (circa 1,1–1,2 J con 0,20 g), sopra il limite italiano. Con il cambio molla rapido metti una molla più morbida e verifica al cronografo.' },
    { se: function (c) { return c.piattaforma === 'vfcvirgo' && (!c.centralina || c.centralina === 'virgo'); }, liv: 'ok', f: 'WEB', t: 'Centralina Virgo di serie: programmabile (singolo, raffica, burst) con doppio mosfet.' },
    { se: function (c) { return c.piattaforma === 'vfcvirgo' && is(c.centralina, ['titan', 'perun', 'leviathan', 'aster']); }, liv: 'att', f: 'WEB', t: 'Sostituire la centralina Virgo con una drop-in V2: compatibilità col gearbox ECS non verificata nelle fonti. Controlla prima le quote della sede contatti.' },
    { se: function (c) { return vfc(c) && is(c.camera, ['', 'vfcrot', 'vfcold']); }, liv: 'ok', f: 'CHAT', t: 'Camera rotativa VFC originale: "funziona da Dio", nel gruppo consigliano di tenerla. Spingipallino VFC originale 21,15 mm (un utente: 0,91 J).' },
    { se: function (c) { return vfc(c) && c.camera === 'vfcold'; }, liv: 'att', f: 'CHAT', t: 'Rotativa VFC prima versione: il pressore spinge troppo anche al minimo, a volte va lavorato.' },
    { se: function (c) { return vfc(c) && is(c.camera, ['retro', 'retropro']); }, liv: 'no', f: 'CHAT', t: 'T-hop Retroarms su VFC: un utente passa da 0,91 J (camera VFC) a 0,5 J; un altro non riesce a farla pescare con 21,10–21,25. Meglio la camera VFC.' },
    { se: function (c) { return vfc(c) && c.gearbox === 'retrovfc'; }, liv: 'lav', f: 'CHAT', t: 'Retroarms per VFC: va spessorato dietro; un utente con cilindro FPS ha avuto problemi col bolt catch.' },
    { se: function (c) { return vfc(c); }, liv: 'att', f: 'CHAT', t: 'Grip motore VFC: pareri opposti sull\'angolo. Se il conico fischia, prova uno spessore sotto una delle due viti della grip. Su un 416 VFC è servita l\'asta SHS per far aprire del tutto lo spingipallino.' },
    // Psionic flat hop
    { se: function (c) { return c.gommino === 'psiflat'; }, liv: 'att', f: 'GUIDA+CHAT', t: 'Flat hop: gommino flat e pressore flat vanno sempre in coppia; il pressore va adattato alla finestra della canna (su M4 nessuna modifica). Sui Psionic le prime generazioni (colorate) tenevano meglio sul nozzle; la nuova gen perde il 10–15% secondo un utente.' },
    // Top Max
    { se: function (c) { return c.gruppoAria === 'topmax'; }, liv: 'att', f: 'CHAT', t: 'Teste Top Max: nessun problema segnalato nel gruppo. Attenzione solo all\'asta Top Max con spingipallino NGA (troppo stretta).' },
    // gusci e gearbox
    { se: function (c) { return c.gearbox === 'ggrinf' && c.corpo === 'vfc'; }, liv: 'lav', f: 'CHAT', t: 'Gearbox G&G rinforzato nei gusci VFC: entra, ma attenzione agli allineanti.' },
    { se: function (c) { return is(c.gearbox, ['ggrinf']) && c.corpo === 'specna'; }, liv: 'ok', f: 'CHAT', t: 'Gearbox G&G rinforzato nei gusci Specna (anche selettore ambidestro): compatibile. Il G2 non è verificato.' },
    { se: function (c) { return is(c.gearbox, ['ggrinf', 'ggmig']) && c.corpo === 'ka'; }, liv: 'lav', f: 'CHAT', t: 'G&G nei gusci King Arms: entra, va spessorato lateralmente in testa.' },
    { se: function (c) { return is(c.gearbox, ['modify', 'ggrinf']) && c.corpo === 'ca'; }, liv: 'ok', f: 'CHAT', t: 'Modify Torus o G&G nei gusci Classic Army: riportati come compatibili.' },
    { se: function (c) { return c.gearbox === 'lonex' && c.corpo === 'specna'; }, liv: 'ok', f: 'CHAT', t: 'Gearbox Lonex nei gusci Specna: perni e allineamenti compatibili.' },
    { se: function (c) { return c.gearbox === 'retro' && c.corpo === 'vfc'; }, liv: 'no', f: 'CHAT', t: 'Per i VFC serve il Retroarms dedicato (va su Avalon, Samurai Edge, Stoner), non quello standard.' },
    { se: function (c) { return c.corpo === 'ecwell' && is(c.gearbox, ['ggrinf', 'ggmig']); }, liv: 'lav', f: 'CHAT', t: 'G&G in lower E&C / Well: va fresato il retro del lower; sul Rattler si perde il bolt catch destro.' },
    { se: function (c) { return c.corpo === 'wekatana' && c.gearbox; }, liv: 'lav', f: 'CHAT', t: 'WE Katana: di un V2 standard si usa solo la metà inferiore, la zona pistone va tagliata.' },
    { se: function (c) { return c.gearbox === 'ggmig'; }, liv: 'att', f: 'CHAT', t: 'G&G MIG: sedi e tolleranze diverse dal V2 Marui; i pezzi aftermarket possono richiedere adattamenti.' },
    { se: function (c) { return c.gearbox === 'specna' || (c.corpo === 'specna' && !c.gearbox); }, liv: 'att', f: 'CHAT', t: 'Gearbox Specna: quote "dubbie" fuori dal V2 (es. testa cilindro FPS che non combacia sugli AK).' },
    { se: function (c) { return c.gearbox === 'retro' || c.gearbox === 'retrovfc'; }, liv: 'att', f: 'CHAT', t: 'Retroarms: non è plug and play, a volte serve trovare la quadra con asta e spingipallino.' },
    // centraline
    { se: function (c) { return c.centralina === 'titan' && c.gearbox === 'ggmig'; }, liv: 'lav', f: 'CHAT', t: 'Titan su G&G MIG: va fresata l\'isola quasi a zero per appoggiare bene la scheda.' },
    { se: function (c) { return is(c.centralina, ['titan', 'aster']) && (c.gearbox === 'icssplit' || (c.corpo === 'ics' && !c.gearbox)); }, liv: 'lav', f: 'CHAT', t: 'Titan / Aster su gearbox ICS split: servono due ritocchi col dremel.' },
    { se: function (c) { return c.centralina === 'leviathan' && is(c.gearbox, ['ggmig', ''] ) && c.corpo === 'gg'; }, liv: 'lav', f: 'CHAT', t: 'Leviathan su gearbox G&G datato: non entra di larghezza, va limato il gearbox (non la scheda).' },
    { se: function (c) { return c.centralina === 'aster'; }, liv: 'att', f: 'CHAT', t: 'Aster: giudizio prevalente negativo nel gruppo (sensori ottici che si impastano, partenze da sola). L\'Aster 2 va meglio.' },
    { se: function (c) { return c.centralina === 'titan'; }, liv: 'att', f: 'CHAT', t: 'Titan: difetti ricorrenti al sensore ottico (doppi/tripli colpi in singolo, errore sensore ingranaggio). Se succede: pulire o abbassare la schedina.' },
    { se: function (c) { return c.centralina === 'perun'; }, liv: 'ok', f: 'CHAT', t: 'Perun: la più lodata per affidabilità. Consigliato il clicker (senza, il magnete del grilletto può dare falsi contatti); cavi morbidi, c\'è chi li rifà in 18 AWG.' },
    { se: function (c) { return is(c.centralina, ['etugg', 'etucyma']) && c.dsg; }, liv: 'att', f: 'CHAT', t: 'ETU di serie su DSG: funziona, ma non è pensata per configurazioni spinte.' },
    { se: function (c) { return c.motoreTipo === 'brushless' && is(c.centralina, ['titan', 'aster', 'perun', 'leviathan']); }, liv: 'att', f: 'CHAT', t: 'Motore brushless: disattiva l\'active brake della centralina (va in conflitto con quello del motore). Per un singolo reattivo nel gruppo impostano circa 30k rpm.' },
    { se: function (c) { return c.motoreTipo === 'brushless' && !c.centralina; }, liv: 'att', f: 'CHAT', t: 'Brushless con contatti meccanici: nel gruppo si usano centraline Gate da Aster SX in su (meglio Titan 2 / Aster 2).' },
    { se: function (c) { return c.motoreTipo === 'brushless' && c.centralina === 'etucyma'; }, liv: 'att', f: 'CHAT', t: 'ETU Cyma con brushless: compatibilità non verificata nel gruppo.' },
    // terna, pignone, boccole
    { se: function (c) { return c.boccole === 'cusc' && is(c.terna, ELICOIDALI); }, liv: 'no', f: 'CHAT', t: 'Boccole cuscinettate con ingranaggi elicoidali: sconsigliate, la spinta non assiale ovalizza le sedi.' },
    { se: function (c) { return c.boccole === 'cusc' && c.molla_ms >= 120; }, liv: 'att', f: 'GUIDA', t: 'Cuscinettate con molle dure: reggono poco gli alti FPS.' },
    { se: function (c) { return is(c.terna, ['solinkel', 'jvan']); }, liv: 'att', f: 'CHAT', t: 'Solink/JVAN elicoidali: il conico fischia spesso. È circa 0,2 mm più basso del Potency e oltre 1 mm più basso del Lonex; il settoriale può toccare l\'asta (c\'è chi lo tornisce). Le prime serie hanno la camma del settoriale posticipata.' },
    { se: function (c) { return c.terna === 'solinknew'; }, liv: 'ok', f: 'CHAT', t: 'Conici Solink nuovi con corona a denti dritti: definiti "perfetti" nel gruppo.' },
    { se: function (c) { return c.terna === 'solinkel' && c.pignone === 'potency'; }, liv: 'ok', f: 'CHAT', t: 'Conico Solink elicoidale con pignone Potency: un utente risolve così il fischio.' },
    { se: function (c) { return is(c.terna, ELICOIDALI); }, liv: 'att', f: 'CHAT+GUIDA', t: 'Elicoidali: il conico spinge in su, il centrale in giù, il settoriale in su. Spessora ogni albero per conto suo, corone allineate, meno gioco possibile; pignone e conico vanno ingrassati con più cura.' },
    { se: function (c) { return c.terna === 'shs' && c.pignone === 'gg'; }, liv: 'att', f: 'CHAT', t: 'Pignone Ifrit / G&G su conico SHS: a volte fischia, può servire cambiare pignone.' },
    { se: function (c) { return c.terna === 'shs' && c.pignone === 'potency'; }, liv: 'att', f: 'CHAT', t: 'Pignone Brutal 26k con terna SHS: segnalato fischio (angoli di dentatura diversi).' },
    { se: function (c) { return c.terna === 'shs' && c.rof >= 40; }, liv: 'att', f: 'CHAT', t: 'Conico SHS ad alto ROF: può sgranare.' },
    { se: function (c) { return c.terna === 'eon'; }, liv: 'att', f: 'CHAT', t: 'Terna Gate Eon: fatta bene, ma il conico va spessorato molto lato corona piccola; in alcuni gearbox va assottigliata l\'asta.' },
    { se: function (c) { return c.terna === 'lonexel'; }, liv: 'ok', f: 'CHAT', t: 'Lonex con conico elicoidale (denti dritti al centrale): tra le coppie pignone-conico più silenziose.' },
    // gruppo aria, asta, spingipallino
    { se: function (c) { return c.gruppoAria === 'nga' && is(c.asta, ['gate', 'retrovec', 'topmax']); }, liv: 'no', f: 'CHAT', t: 'Asta Gate, Retroarms vecchia o Top Max con spingipallino NGA: non compatibili al 100%, le aste strette ovalizzano lo spingipallino che poi non scorre.' },
    { se: function (c) { return c.gruppoAria === 'nga'; }, liv: 'ok', f: 'CHAT', t: 'NGA: pad posteriore viola 50 shore fino a 30–35 bb/s, nero 70 shore da 40 bb/s in su; pad anteriore viola (sottile) per G&G.' },
    { se: function (c) { return c.gruppoAria === 'fps'; }, liv: 'att', f: 'CHAT', t: 'FPS: pad giallo per singolo e burst, arancio per raffiche leggere. Lo spingipallino FPS ha più gioco sulla testa cilindro (coi PTS può sputare i primi colpi).' },
    { se: function (c) { return c.gruppoAria === 'fps' && c.motoreTipo === 'brushless' && c.rof >= 45; }, liv: 'att', f: 'CHAT', t: 'Segnalata una cremagliera di pistone FPS esplosa con 16:1 e brushless 35k.' },
    { se: function (c) { return c.asta === 'shs'; }, liv: 'att', f: 'CHAT', t: 'Asta SHS: apre di più (aiuta il pescaggio) ma è delicata se montata male.' },
    // camera hop-up e gommino
    { se: function (c) { return is(c.camera, ['retro', 'retropro']); }, liv: 'att', f: 'CHAT', t: 'T-hop Retroarms: chiede spingipallino 21,30–21,40 (con 21,20 un utente scende a 0,5 J). Trova la misura con uno spingipallino regolabile.' },
    { se: function (c) { return c.camera === 'retropro'; }, liv: 'att', f: 'CHAT', t: 'Retroarms Pro: più stretta, serve uno spingipallino sottile.' },
    { se: function (c) { return is(c.camera, ['retro', 'retropro']) && is(c.corpo, ['vfc', 'specna', 'gg']); }, liv: 'lav', f: 'CHAT', t: 'Retroarms su VFC / Specna / G&G: molti la lasciano nel cassetto; va trovata la quadra con lo spingipallino.' },
    { se: function (c) { return c.camera === 'evo' || (c.corpo === 'evo' && !c.camera); }, liv: 'att', f: 'CHAT', t: 'Camera Evolution / Novritsch (stessa fabbrica): gola più bassa, quasi nessuno spingipallino aftermarket arriva a battuta. Usa la serie SLIM; 21,00 è corto.' },
    { se: function (c) { return c.camera === 'specna' || (c.corpo === 'specna' && !c.camera); }, liv: 'att', f: 'CHAT', t: 'Camera Specna: accetta solo spingipallino tipo slim; allarga l\'ansa del pressore.' },
    { se: function (c) { return c.camera === 'maxx'; }, liv: 'att', f: 'CHAT', t: 'Maxx Model: molto divisiva nel gruppo (cara, casi di midcap). "Una rotativa G&G è superiore a meno soldi."' },
    { se: function (c) { return is(c.camera, ['ggrot', 'vfcrot', 'lonexrot', 'delta']); }, liv: 'ok', f: 'CHAT', t: 'Camera rotativa G&G / VFC / Lonex / Delta Armory: le più consigliate, tolleranze facili.' },
    { se: function (c) { return c.camera === 'lctrot'; }, liv: 'att', f: 'CHAT', t: 'Rotativa LCT: nel gruppo molti riportano problemi.' },
    { se: function (c) { return c.gommino === 'maple' && is(c.camera, ['vfcrot', 'vfcold']); }, liv: 'ok', f: 'CHAT', t: 'Maple Leaf nella camera VFC: ottimo, la VFC lavora meglio con labbra lunghe.' },
    { se: function (c) { return c.gommino === 'maple' && (is(c.camera, ['sre', 'evo', 'retro', 'retropro']) || (c.corpo === 'evo' && !c.camera)); }, liv: 'no', f: 'CHAT', t: 'Maple Leaf in questa camera: labbra troppo lunghe, problemi di pescaggio e tenuta.' },
    { se: function (c) { return c.gommino === 'matrixx3' && c.camera === 'vfcold'; }, liv: 'no', f: 'CHAT', t: 'MatrixX gen3 nella rotativa VFC vecchia gen: non entra. Prova il Matrix gen2.' },
    { se: function (c) { return c.gommino === 'macsil' && c.camera === 'vfcold'; }, liv: 'no', f: 'CHAT', t: 'Super Macaron in silicone nella rotativa VFC vecchia gen: doppio incameramento.' },
    { se: function (c) { return c.gommino === 'thor'; }, liv: 'att', f: 'CHAT', t: 'Psionic Thor: "vanno quasi sempre bene", meno costanti nell\'effetto. Pareri opposti sulla nuova generazione (un utente misura –10/15% di velocità).' },
    { se: function (c) { return c.gommino === '4uad'; }, liv: 'att', f: 'CHAT', t: '4uad / 4uantum: ottima rosata da 0,25 a 0,40; con 0,25 può fare overhop già a regolazione zero.' },
    // caricatori
    { se: function (c) { return is(c.caricatori, ['pts150', 'pts250']); }, liv: 'att', f: 'CHAT', t: 'PTS: molla dura, favorisce la midcap syndrome. Rimedi: spingipallino con poco gioco (NGA), molla dell\'asta più dura, caricatori lasciati carichi una notte.' },
    { se: function (c) { return c.caricatori === 'pts150'; }, liv: 'ok', f: 'CHAT', t: 'PTS EPM 150: i più compatibili con repliche diverse.' },
    { se: function (c) { return c.caricatori === 'guarder140' && c.rof > 50; }, liv: 'no', f: 'CHAT', t: 'Guarder 140: faticano a stare dietro oltre i 50 bb/s.' },
    // molla
    { se: function (c) { return is(c.molla, ['guarder', 'madbull']); }, liv: 'att', f: 'CHAT+GUIDA', t: 'Molle Guarder e Madbull: spingono più del dichiarato. A parità di valore: Pirani la più morbida, poi FPS, poi Guarder.' },
    { se: function (c) { return c.molla === 'potency'; }, liv: 'att', f: 'CHAT', t: 'Potency: un caso di molla più stretta che si impunta sul guidamolla (da 0,95 a 0,5 J).' },
    // ciclo, canna, volumi
    { se: function (c) { return c.dsg; }, liv: 'att', f: 'GUIDA+CHAT', t: 'DSG: cilindro pieno, niente delayer, canna massimo 363 mm (meglio sotto 300). Molle più dure a passo costante.' },
    { se: function (c) { return !c.dsg && c.rof >= 27; }, liv: 'att', f: 'GUIDA', t: 'Oltre 27 bb/s è consigliato un delayer (rivedi il ciclo dell\'asta).' },
    { se: function (c) { return c.denti >= 3 && c.canna >= 350; }, liv: 'att', f: 'CHAT', t: 'Canna lunga e corsa corta: su DMR e canne lunghe toglierei al massimo 2 denti, serve tutto il volume.' },
    { se: function (c) { return c.canna && c.canna < 180; }, liv: 'att', f: 'GUIDA', t: 'Canna sotto 180 mm: sconsigliata per il rapporto tra i volumi.' },
    { se: function (c) { return c.dsg && c.canna > 363; }, liv: 'no', f: 'GUIDA', t: 'DSG con canna oltre 363 mm: volume insufficiente.' },
    { se: function (c) { return c.piattaforma === 'sr25'; }, liv: 'att', f: 'GUIDA', t: 'V2.5 (SR25): pistone a 19 denti, non quello da 15.' },
    { se: function (c) { return c.joule > 1; }, liv: 'no', f: 'LEGGE', t: 'Energia stimata sopra 1 J: oltre il limite italiano per le repliche softair.' }
  ];

  // tabelle per la scheda Riferimenti
  D.RIF = {
    nozzle: [
      ['AK', '19,63', 'GUIDA'], ['AK LCT / Cyma', '19,70–19,75', 'CHAT'], ['MP5 A4/A5/SD5/SD6', '20,40', 'GUIDA'], ['AK E&L', '20,70–20,77', 'CHAT'],
      ['P90', '20,73', 'GUIDA'], ['M16A1/VN, XM177E2, CAR-15', '20,77', 'GUIDA'], ['MP5K / PDW', '21,05', 'GUIDA'], ['VFC con T-hop VFC', '21,15', 'CHAT'],
      ['G3 A3/A4, SG-1, MC51', '21,20', 'GUIDA'], ['M4 / M16', '21,20–21,22', 'GUIDA+CHAT'], ['T-hop Umbrella Armory', '21,30', 'CHAT'],
      ['T-hop Retroarms (normale e Pro)', '21,30–21,40', 'CHAT'], ['Cyma Platinum (M4/Noveske)', '21,40–21,50', 'CHAT'], ['MP5 Cyma', '21,60', 'CHAT'],
      ['SIG 550/551/552', '22,26–22,30', 'GUIDA+CHAT'], ['SA58 Classic Army', 'sotto 22,35', 'CHAT'], ['G36', '24,27', 'GUIDA'], ['SR25 A&K', '24,30', 'CHAT'], ['AUG', '24,60', 'GUIDA'],
      ['Evolution / Novritsch', 'serie SLIM', 'CHAT']
    ],
    gioco: [
      ['Conico – pignone', '0,05–0,20 mm', 'CHAT'], ['Tra gli accoppiamenti della terna', '0,10–0,20 mm', 'GUIDA'], ['Gioco assiale ingranaggi', 'circa 0,10 mm', 'CHAT'],
      ['Spessori disponibili', '0,1 / 0,3 / 0,5 mm', 'GUIDA'], ['Boccole', '6 / 7 / 8 / 9 mm', 'GUIDA'],
      ['Albero – bronzina', 'H7/g6', 'GUIDA'], ['Boccola piena (interno / esterno)', 'H7/g6 · H7/f7', 'GUIDA'], ['Albero – cuscinetto', 'H7/k6', 'GUIDA'],
      ['Sgancio asta', '2,5–3 denti del settoriale ancora agganciati', 'CHAT'], ['Frenafiletti 648', 'giochi fino a 0,15 mm', 'CHAT']
    ],
    molle: [['M90', '90 m/s ≈ 295 fps'], ['M100', '100 m/s ≈ 328 fps'], ['M110', '110 m/s ≈ 360 fps'], ['M120', '120 m/s ≈ 393 fps'], ['M130', '130 m/s ≈ 426 fps'], ['M140', '140 m/s ≈ 459 fps'], ['M150', '150 m/s ≈ 492 fps']],
    canne: [['Tightbore', '6,00–6,03 mm'], ['Standard', '6,04–6,09 mm'], ['Widebore', '6,10–6,23 mm']]
  };

  window.GBL_DATI = D;
})();
