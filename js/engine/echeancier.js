'use strict';
/* Échéancier prévisionnel des cotisations Urssaf (MSA) : année N+1 et premier semestre N+2
   ---------------------------------------------------------------------
   Méthode (cotisations des travailleurs indépendants recouvrées par l'Urssaf) :
   • Janvier N+1 : provisionnel N+1 calculé sur le dernier revenu connu, celui de N-1
     (même revenu que le provisionnel N du courrier), barème N+1, en 12 mensualités
     (ou 4 trimestrialités) égales.
   • Après la déclaration des revenus N (printemps N+1) — second semestre de N+1 :
       – régularisation N = cotisations définitives N (revenu N, barème N) − provisionnel N appelé ;
       – provisionnel N+1 recalculé sur le revenu N (barème N+1) ; le reste à payer
         (recalculé − échéances du premier semestre) est réparti sur les échéances restantes ;
       – complément de régularisation réparti sur les échéances restantes ; un crédit est imputé
         sur ces échéances, le surplus étant remboursé (compte à jour).
   • Janvier N+2 : provisionnel N+2 calculé sur le revenu N (dernier revenu connu), barème N+2,
     premières échéances indiquées « à titre d'information » dans l'échéancier Urssaf.
   Sources : Urssaf, « L'Urssaf et vous — artisan, commerçant ou profession libérale non réglementée »
   (nouvel échéancier : régularisation N-1, recalcul du provisionnel N, montant provisoire des
   premières échéances N+1) ; impots.gouv.fr « Paiement des cotisations sociales » (ajustement des
   provisionnelles et régularisation des définitives à réception de la déclaration) ; LFSS 2014 art. 22
   (généralisation de la régularisation anticipée, ajustement sur le revenu N-1).
   Le découpage en semestres est conventionnel : la date réelle du recalcul dépend de la transmission
   de la déclaration de revenus par l'administration fiscale. */

const ECH_MOIS_TRIM = [1, 4, 7, 10];
const ECH_EXCLUS = ['autre', 'pamc', 'conj'];

function echeancierOf(d, e0) {
  const N = e0.annee, W = [];
  const eN = yearView(d, N) || e0;                    // année civile N (exercice décalé : vue civile)
  const rN = compute(d, eN);
  const act = eN.activite, A = actDef(act), mode = A.mode, isPL = mode === 'pl' || mode === 'cipav';
  const dv = d.divers || {}, co = Object.assign({}, eN.caisse || defaultCaisseOpts(), { convPct: convPctOf(eN, act) });   // part conventionnée effective (saisie, sinon ratio SNIR)
  const cjOn = !!(eN.conjoint && eN.conjoint.actif) && mode === 'ssi';
  const ech = (baseE() && baseE().annee === N ? baseE().ech : e0.ech) || {};
  const trim = ech.periodicite === 'trimestriel';
  const months = trim ? ECH_MOIS_TRIM : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const jour = Math.min(28, Math.max(1, n(ech.jour) || 5));
  const s1 = months.filter(m => m < 6), s2 = months.filter(m => m >= 6);

  const par = y => { const o = paramsFor(y); if (o.fallback) W.push({ t: 'warn', m: `Barème ${y} absent : barème ${o.year} utilisé pour les cotisations ${y} (à actualiser dans l'onglet Millésime).` }); return o; };
  const optOf = y => ({ prorata: prorataOf(d, y).k, noCFP: dv.cfp === false, noIJ: isPL ? dv.ijPL === false : dv.ijAC === false, zfu: !!dv.zfu, convPct: co.convPct, pamcPart: 0, atexa: (eN.msa || {}).atexa, conjoint: cjOn });
  const LS = rN.LS.urssaf.filter(L => !ECH_EXCLUS.includes(L.k));
  const calcLines = (R, Rcsg, y, pp) => {
    const U = calcUrssaf(R, Rcsg, act, pp, optOf(y)), c = {};
    LS.forEach(L => { c[L.k] = n(U.c[L.k]); });
    c._csgD = n(U.c.csgD); c._csgND = n(U.c.csgND);
    c._tot = r2(sum(LS.map(L => c[L.k])));
    return c;
  };

  /* Revenus de référence (historique) */
  const rv = rN.rvp || {};
  const revN1 = filledV(rv.assiette) ? { R: n(rv.assiette), csg: filledV(rv.assietteCsg) ? n(rv.assietteCsg) : n(rv.assiette), brut: filledV(rv.brut) ? n(rv.brut) : undefined, src: 'revenus pris en compte pour le provisionnel ' + N + ' (courrier / historique ' + (N - 1) + ')' } : null;
  const revN = { R: rN.b.R, csg: rN.b.baseCSG, brut: rN.b.brut, src: (eN._civ ? 'année civile ' : 'exercice ') + N + ' (onglet Rémunération)' };
  if (!rN.b.brut && !rN.b.R) W.push({ t: 'warn', m: `Revenu ${N} nul ou non saisi : régularisation ${N} et provisionnels recalculés sur une assiette nulle (cotisations minimales).` });
  if (mode === 'msa') W.push({ t: 'warn', m: 'MSA : calendrier d\'appel et option d\'assiette (annuelle ou triennale) propres à la MSA — échéancier indicatif selon la méthode Urssaf, à vérifier.' });
  if (cjOn) W.push({ t: 'warn', m: 'Conjoint collaborateur : cotisations du conjoint non reprises dans l\'échéancier prévisionnel.' });
  if (eN.acre && eN.acre.actif) W.push({ t: 'warn', m: `ACRE ${N} : la régularisation ${N} en tient compte ; un reliquat d'ACRE en ${N + 1} n'est pas modélisé.` });
  if (rN.pro && rN.pro.partiel) W.push({ t: 'info', m: `Année ${N} incomplète : provisionnels ${N + 1} et ${N + 2} calculés sur le revenu annuel, sans prorata (activité supposée sur l'année entière).` });
  if (LS.some(L => L.k === 'curps') || rN.LS.urssaf.some(L => L.k === 'autre')) W.push({ t: 'info', m: 'Taxe consulaire / CURPS / participation PAMC : hors échéancier prévisionnel (appels propres).' });

  const p1 = par(N + 1), p2 = par(N + 2);
  let provA = revN1 ? calcLines(revN1.R, revN1.csg, N + 1, p1.p) : null;      // provisionnel N+1 sur revenu N-1
  const provB = calcLines(revN.R, revN.csg, N + 1, p1.p);                       // provisionnel N+1 recalculé sur revenu N
  const provC = calcLines(revN.R, revN.csg, N + 2, p2.p);                       // provisionnel N+2 sur revenu N

  /* Régularisation N (Urssaf) : définitif N recalculé − provisionnel N appelé, ligne par ligne */
  const defN = {}, prvN = {};
  rN.cmp.forEach(c => { if (!ECH_EXCLUS.includes(c.k)) { defN[c.k] = n(c.calc); prvN[c.k] = n(c.prov); } });
  const totDef = r2(sum(Object.values(defN))), totPrv = r2(sum(Object.values(prvN)));
  /* Revenu N-1 inconnu : le provisionnel N appelé (calculé sur ce même revenu) sert d'estimation */
  let provAsrc = 'calcul';
  if (!provA && totPrv) {
    provA = {}; LS.forEach(L => { provA[L.k] = prvN[L.k] || 0; }); provA._tot = r2(sum(LS.map(L => provA[L.k]))); provAsrc = 'courrier';
    W.push({ t: 'warn', m: `Revenu ${N - 1} inconnu (assiette du courrier ${N} et historique non renseignés) : 1er semestre ${N + 1} estimé à partir du provisionnel ${N} appelé (même revenu de référence, barème ${N}). Renseignez l'assiette du courrier pour appliquer le barème ${N + 1}.` });
  } else if (!provA) W.push({ t: 'warn', m: `Revenu ${N - 1} inconnu (ni courrier, ni historique) et aucun provisionnel ${N} saisi : échéances du 1er semestre ${N + 1} non calculées.` });
  const regul = r2(totDef - totPrv);

  /* Échéances N+1 */
  const date = (m, y) => `${y}-${String(m + 1).padStart(2, '0')}-${String(jour).padStart(2, '0')}`;
  const split = (tot, k) => { const u = Math.trunc(tot / k * 100) / 100; return Array.from({ length: k }, (_, i) => i < k - 1 ? u : r2(tot - u * (k - 1))); };
  const rows1 = [];
  const instA = provA ? split(provA._tot, months.length) : months.map(() => 0);
  const paidS1 = r2(sum(instA.slice(0, s1.length)));
  const resteProv = r2(provB._tot - paidS1);
  const net = r2(resteProv + regul);
  const credit = net < 0 ? -net : 0;
  const provS2 = split(resteProv, s2.length), regS2 = split(regul, s2.length);
  s1.forEach((m, i) => rows1.push({ date: date(m, N + 1), sem: 1, prov: instA[i], reg: 0, tot: instA[i] }));
  s2.forEach((m, i) => rows1.push({ date: date(m, N + 1), sem: 2, prov: provS2[i], reg: regS2[i], tot: net < 0 ? 0 : r2(provS2[i] + regS2[i]) }));
  const instC = split(provC._tot, months.length);
  const rows2 = s1.map((m, i) => ({ date: date(m, N + 2), sem: 1, prov: instC[i], reg: 0, tot: instC[i] }));

  /* Caisse de retraite des professions libérales (hors Urssaf) : montants annuels */
  let caisse = null;
  if (rN.LS.cnbf.length) {
    caisse = { nom: A.caisse, def: r2(rN.totCalcC), prov: r2(rN.totProvC) };
    caisse.regul = r2(caisse.def - caisse.prov);
    if (act === 'cnbf') caisse.note = 'CNBF : appel annuel (début avril) sur le revenu de l\'avant-dernière année, ajusté puis régularisé l\'année suivante — provisionnel ' + (N + 1) + ' non modélisé.';
    else {
      const RN1 = revN1 ? revN1.R : 0;
      const K = calcCaisse(act, p1.p, { N: revN.R, 'N-1': revN.R, 'N-2': RN1 }, co, []);
      caisse.provN1 = K ? r2(sum(Object.values(K.c).map(n))) : null;
      caisse.note = `Calendrier d'appel propre à la ${A.caisse} : montants annuels indicatifs, à rapprocher des appels de la caisse.`;
    }
  }

  const totS = rs => r2(sum(rs.map(x => x.tot)));
  return { N, W, mode, trim, jour, months, LS, revN1, revN, p1, p2, provA, provAsrc, provB, provC, defN, prvN, totDef, totPrv, regul,
    paidS1, resteProv, net, credit, rows1, rows2, caisse,
    totS1: totS(rows1.filter(x => x.sem === 1)), totS2: totS(rows1.filter(x => x.sem === 2)), totN1: totS(rows1), totN2S1: totS(rows2), cj: cjOn };
}
