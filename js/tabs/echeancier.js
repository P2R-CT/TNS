'use strict';
/* Onglet Échéancier : échéances attendues en N+1 et au premier semestre N+2 */

/* Tableau des échéances (onglet et récapitulatif client) */
function echRowsTable(rows, opt = {}) {
  const reg = opt.reg !== false;
  const head = `<tr><th>Échéance</th><th class="n">Provisionnel ${opt.yProv}</th>${reg ? `<th class="n">Régularisation ${opt.yReg}</th>` : ''}<th class="n">Montant de l'échéance</th></tr>`;
  let h = '', last = 0;
  rows.forEach(x => {
    if (reg && x.sem !== last && opt.semLabels) h += `<tr class="sub"><td colspan="4">${opt.semLabels[x.sem]}</td></tr>`;
    last = x.sem;
    h += `<tr><td>${frDate(x.date)}</td>${money(x.prov)}${reg ? money(x.sem === 2 ? x.reg : 0) : ''}${money(x.tot, '')}</tr>`;
  });
  const T = k => sum(rows.map(x => x[k]));
  h += `<tr class="tot"><td>Total</td>${money(T('prov'))}${reg ? money(T('reg')) : ''}${money(T('tot'))}</tr>`;
  return `<div class="scroll"><table>${head}${h}</table></div>`;
}
function echSemLabels(x) {
  return { 1: `1er semestre ${x.N + 1} — provisionnel ${x.N + 1} sur le revenu ${x.N - 1}`, 2: `2nd semestre ${x.N + 1} — après déclaration des revenus ${x.N} : régularisation ${x.N} et provisionnel ${x.N + 1} recalculé sur le revenu ${x.N}` };
}

function tabEcheancier(d, e, r) {
  let x;
  try { x = echeancierOf(d, e); } catch (err) { console.error(err); return `<div class="alert err">Échéancier : erreur de calcul (${esc(err.message)}).</div>`; }
  const N = x.N, org = x.mode === 'msa' ? 'MSA' : 'Urssaf';
  const per = x.trim ? 'trimestrielles (février, mai, août, novembre)' : 'mensuelles';
  const revRow = (y, rv) => rv ? `<tr><td>${y}</td>${rv.brut !== undefined ? money(rv.brut) : '<td class="n">—</td>'}${money(rv.R)}${money(rv.csg)}<td class="note">${esc(rv.src)}</td></tr>` : `<tr><td>${y}</td><td colspan="4" class="note">Inconnu : renseignez le courrier ${N} (onglet Appel) ou les « Données historiques » (onglet Dossier).</td></tr>`;
  const lineRows = x.LS.map(L => `<tr><td>${esc(L.l)}</td>${x.provA ? money(x.provA[L.k]) : '<td class="n">—</td>'}${money(x.provB[L.k])}${money(x.defN[L.k] || 0)}${money(x.prvN[L.k] || 0)}${money((x.defN[L.k] || 0) - (x.prvN[L.k] || 0), sgnCls((x.defN[L.k] || 0) - (x.prvN[L.k] || 0)))}${money(x.provC[L.k])}</tr>`).join('');
  const acreRow = x.defN.acre ? `<tr><td>Exonération ACRE ${N}</td><td></td><td></td>${money(x.defN.acre)}${money(0)}${money(x.defN.acre)}<td></td></tr>` : '';
  const kpi = `<div class="kpi">
      <div><span>Échéances ${N + 1} — 1er semestre</span><b>${fmt(x.totS1)}</b></div>
      <div><span>Échéances ${N + 1} — 2nd semestre</span><b>${fmt(x.totS2)}</b></div>
      <div><span>Total ${N + 1}</span><b>${fmt(x.totN1)}</b></div>
      <div><span>Régularisation ${N} (${x.regul >= 0 ? 'complément' : 'crédit'})</span><b class="${sgnCls(x.regul)}">${fmt(x.regul)}</b></div>
      <div><span>Échéances ${N + 2} — 1er semestre</span><b>${fmt(x.totN2S1)}</b></div>
      ${x.credit ? `<div><span>Crédit à rembourser (après imputation)</span><b class="pos">${fmt(x.credit)}</b></div>` : ''}
    </div>`;
  return `<div class="card"><h2>Échéancier prévisionnel ${org} ${N + 1} et 1er semestre ${N + 2} ${milBadge(x.p1.year)}${x.p2.year !== x.p1.year ? milBadge(x.p2.year) : ''}</h2>
    ${warnList(x.W)}
    ${kpi}
    <p class="note">Échéances ${per}, le ${x.jour} du mois (périodicité et jour de prélèvement : onglet Impayés). Montants arrondis au centime ; la dernière échéance de chaque série absorbe l'écart d'arrondi.</p>
  </div>
  <div class="card"><h2>Revenus de référence (historique)</h2>
    <div class="scroll"><table><tr><th>Année</th><th class="n">Revenu brut social</th><th class="n">Base sociale (R)</th><th class="n">Base CSG-CRDS</th><th>Origine</th></tr>
    ${revRow(N - 1, x.revN1)}${revRow(N, x.revN)}</table></div>
    <p class="note">Revenu ${N - 1} : base du provisionnel ${N} du courrier, reprise pour le provisionnel ${N + 1} jusqu'à la déclaration des revenus ${N}. Revenu ${N} : base de la régularisation ${N}, du provisionnel ${N + 1} recalculé et du provisionnel ${N + 2}.</p>
  </div>
  <div class="card"><h2>Détail par cotisation ${milBadge(x.p1.year)}</h2>
    <div class="scroll"><table><tr><th>Cotisation</th><th class="n">Prov. ${N + 1} (revenu ${N - 1}, ${x.provAsrc === 'courrier' ? 'estimé : provisionnel ' + N : 'barème ' + x.p1.year})</th><th class="n">Prov. ${N + 1} recalculé (revenu ${N})</th><th class="n">Définitif ${N}</th><th class="n">Provisionnel ${N} appelé</th><th class="n">Régularisation ${N}</th><th class="n">Prov. ${N + 2} (revenu ${N}, barème ${x.p2.year})</th></tr>
    ${lineRows}${acreRow}
    <tr class="tot"><td>Total</td>${x.provA ? money(x.provA._tot) : '<td class="n">—</td>'}${money(x.provB._tot)}${money(x.totDef)}${money(x.totPrv)}${money(x.regul, sgnCls(x.regul))}${money(x.provC._tot)}</tr></table></div>
    <h3>Second semestre ${N + 1}</h3>
    <table style="max-width:720px">
      <tr><td>Provisionnel ${N + 1} recalculé sur le revenu ${N}</td>${money(x.provB._tot)}</tr>
      <tr><td>− échéances du 1er semestre (provisionnel sur le revenu ${N - 1})</td>${money(x.paidS1 ? -x.paidS1 : 0)}</tr>
      <tr class="sub"><td>= provisionnel ${N + 1} restant à répartir</td>${money(x.resteProv)}</tr>
      <tr><td>+ régularisation ${N} (définitif − provisionnel appelé)</td>${money(x.regul)}</tr>
      <tr class="tot"><td>= à répartir sur les ${x.trim ? 2 : 6} échéances du 2nd semestre</td>${money(x.net)}</tr>
    </table>
    ${x.credit ? `<p class="note">Solde créditeur : les échéances du second semestre sont ramenées à 0 et le crédit résiduel (${fmt(x.credit)} €) est remboursé si le compte est à jour.</p>` : ''}
  </div>
  <div class="card"><h2>Échéances attendues en ${N + 1}</h2>
    ${echRowsTable(x.rows1, { yProv: N + 1, yReg: N, semLabels: echSemLabels(x) })}
  </div>
  <div class="card"><h2>Échéances attendues au 1er semestre ${N + 2}</h2>
    ${echRowsTable(x.rows2, { yProv: N + 2, reg: false })}
    <p class="note">Provisionnel ${N + 2} calculé sur le revenu ${N} (dernier revenu connu en janvier ${N + 2}) avec le barème ${x.p2.year} ; il sera ajusté après la déclaration des revenus ${N + 1}.</p>
  </div>
  ${x.caisse ? `<div class="card"><h2>Caisse de retraite — ${esc(x.caisse.nom)} (hors échéancier ${org})</h2>
    <table style="max-width:720px"><tr><th>Élément</th><th class="n">Montant annuel</th></tr>
      <tr><td>Définitif ${N} recalculé</td>${money(x.caisse.def)}</tr><tr><td>Provisionnel ${N} appelé</td>${money(x.caisse.prov)}</tr>
      <tr class="sub"><td>Régularisation ${N}</td>${money(x.caisse.regul, sgnCls(x.caisse.regul))}</tr>
      ${x.caisse.provN1 !== undefined && x.caisse.provN1 !== null ? `<tr><td>Provisionnel ${N + 1} estimé sur le revenu ${N}</td>${money(x.caisse.provN1)}</tr>` : ''}</table>
    <p class="note">${esc(x.caisse.note)}</p></div>` : ''}
  <div class="card"><h2>Méthode de calcul et sources</h2>
    <ul class="note" style="margin:0;padding-left:18px">
      <li>Janvier ${N + 1} : cotisations provisionnelles ${N + 1} calculées sur le dernier revenu connu (${N - 1}) avec le barème ${N + 1} (PASS, taux, minimums), réparties en échéances égales.</li>
      <li>Après la déclaration des revenus ${N} : régularisation ${N} (cotisations définitives sur le revenu ${N}, barème ${N}, moins le provisionnel ${N} appelé) et ajustement du provisionnel ${N + 1} sur le revenu ${N} ; le complément est réparti sur les échéances restantes de l'année, un crédit est imputé sur ces échéances puis remboursé.</li>
      <li>Le passage du 1er au 2nd semestre est conventionnel : la date effective du recalcul dépend de la transmission de la déclaration de revenus à l'${org}.</li>
      <li>Assiette : base sociale (R) et base CSG-CRDS après abattement, comme pour le pré-remplissage du courrier ; cotisations minimales et plafonds du barème de l'année d'appel.</li>
      <li>Sources : Urssaf, « L'Urssaf et vous — artisan, commerçant ou profession libérale non réglementée » (contenu du nouvel échéancier : régularisation, recalcul du provisionnel, premières échéances de l'année suivante à titre d'information) ; impots.gouv.fr, « Paiement des cotisations sociales » ; LFSS 2014, art. 22 (ajustement des provisionnelles sur le revenu N-1 et régularisation anticipée).</li>
    </ul></div>`;
}
