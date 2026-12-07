'use strict';
/* Onglet Déclaration 2042 */

/* ---------- Praticiens et auxiliaires médicaux conventionnés (PAMC) : relevé d'honoraires SNIR ---------- */
/* Part conventionnée calculée (%) : ratio DSAU du relevé SNIR, sinon 100 % */
const convAuto = r => r && r.snir && r.snir.ratio !== null ? Math.round(r.snir.ratio * 10000) / 100 : 100;
/* Bloc affiché uniquement pour les activités PAMC (médecins, chirurgiens-dentistes, sages-femmes, auxiliaires médicaux) */
function snirCard(e, r) {
  const s = r.snir, S = ((e.caisse || {}).snir) || {}, N = e.annee, P = 'e.caisse.snir.';
  const req = '<span class="badge warn">obligatoire</span>';
  const f = [];
  f.push(fld(`Recettes brutes totales ${N} – DSCS/DSDS ${req}`, inp(P + 'recTot', S.recTot), 'Activité conventionnée + autres activités non salariées.'));
  f.push(fld(`Recettes tirées d'actes conventionnés – DSAV/DSBV ${req}`, inp(P + 'recConv', S.recConv), s.remplacant ? 'Remplaçant : rubrique non pré-remplie — rétrocessions d\'honoraires perçues (montant brut).' : 'Total des honoraires de l\'activité conventionnée du relevé SNIR (0 si nul), corrigé si besoin (voir ci-dessous).'));
  f.push(fld(`Dépassements d'honoraires – DSAW/DSBW ${req}`, s.remplacant ? '<input class="num" value="0" disabled>' : inp(P + 'depass', S.depass), s.remplacant ? 'Remplaçant : 0.' : 'Montant du relevé SNIR (0 si nul).'));
  f.push(fld(`Ratio conventionné – DSAU/DSBU ${req}`, inpC(P + 'ratio', S.ratio, s.ratioCalc === null ? undefined : s.ratioCalc), 'Entre 0,00 et 1,00. Calcul simplifié admis : DSAV / DSCS (pré-rempli). Une saisie le remplace (éléments comptables).'));
  f.push(fld('Recettes en structures de soins – DSAT/DSBT', inp(P + 'struct', S.struct), 'EHPAD, ESPIC, HAD, SSIAD, CMPP… Prise en charge si tarifs opposables respectés et activité en cabinet de ville ≥ 15 % de l\'activité libérale.'));
  if (s.optamOk) {
    f.push(fld('Adhésion à l\'OPTAM', chk(P + 'optam', S.optam, 'Médecin adhérent à l\'OPTAM')));
    if (s.optam) f.push(fld(`Honoraires aux tarifs opposables hors forfaits – DSAX/DSBX ${req}`, inp(P + 'optamHF', S.optamHF), 'Relevé d\'honoraires complémentaire au SNIR (0 si nul).'));
  }
  if (s.dentOk) f.push(fld(`Taux dentiste – DSAZ/DSBZ ${req}`, s.remplacant ? '<input class="num" value="0,00" disabled>' : inp(P + 'tauxDent', S.tauxDent), s.remplacant ? 'Chirurgien-dentiste remplaçant : 00.00.' : 'Taux figurant sur le relevé : sert au calcul de la prise en charge de la cotisation maladie.'));
  const etat = !s.saisi ? '<span class="badge">non saisi</span>' : s.manque.length ? `<span class="badge warn">${s.manque.length} rubrique(s) manquante(s)</span>` : '<span class="badge ok">complet</span>';
  return `<div class="card"><h3>Praticien conventionné (PAMC) – relevé d'honoraires ${N} (SNIR) ${etat}</h3>
    <p class="note">Rubriques « Recettes et données Assurance maladie » du volet social (pré-remplies à partir du relevé transmis par l'Assurance maladie : à vérifier et rectifier). Elles servent au calcul de la prise en charge de certaines cotisations par l'Assurance maladie ; en l'absence de l'une d'elles, les cotisations sont calculées sans prise en charge. Le ratio alimente la part conventionnée (onglets Appel URSSAF et Retraite) lorsque celle-ci n'est pas saisie.</p>
    <div class="grid">${fld('Situation', chk(P + 'remplacant', S.remplacant, 'Remplaçant (rétrocessions)'))}${f.join('')}</div>
    <details style="margin-top:6px"><summary>Honoraires à ajouter ou retirer du montant SNIR pré-rempli (DSAV/DSBV)</summary>
      <ul class="note">
        <li>Honoraires rétrocédés perçus en qualité de remplaçant, ou rétrocédés par des confrères (cabinet de groupe, forfaits journaliers des bilans de soins infirmiers…).</li>
        <li>Indemnités de perte de ressources et remboursements de frais au titre des mandats dans les instances paritaires conventionnelles.</li>
        <li>Sommes versées dans le cadre des CPTS et des maisons de santé pluriprofessionnelles (accords conventionnels interprofessionnels).</li>
        <li>Honoraires des expérimentations « article 51 » (LFSS 2018, fonds innovation en santé) et des expérimentations financées par le FNPEIS.</li>
        <li>Honoraires rétrocédés dans le cadre d'un protocole de coopération national.</li>
        <li>Société : si un seul SNIR est établi au nom de la société, répartir ses montants entre les associés à hauteur de leur chiffre réalisé.</li>
      </ul>
      <p class="note">Source : brochure pratique IR 2026, p. 203-204 (déclaration des PAMC). Médecins de secteur 2 et pédicures-podologues ayant opté pour le régime des indépendants : non concernés (régime des travailleurs indépendants).</p>
    </details>
  </div>`;
}

/* ---------- 2042 ---------- */
function tab2042(d, e, r) {
  const bI = r.b, P = r.p.pass;
  return `<div class="card"><h2>Déclaration des revenus ${e.annee} (souscrite en ${e.annee + 1}) – 2042 / volet social ${milBadge(r.pYear)}</h2>
    <div class="row" style="justify-content:flex-end;margin-bottom:6px"><button data-act="printClient" title="Impression A4 : page 1 cases à déclarer, détail de la rémunération, plafonds Madelin ; page 2 échéancier prévisionnel">🖨 Récapitulatif client</button></div>
    <div class="grid">${fld('Déclarant', sel('e.cloture.declarant', r.d42.dc, { 1: 'Déclarant 1', 2: 'Déclarant 2' }, 'int'))}
      ${fld('Nature du contrat retraite (Madelin / PER – retraite)', sel('e.perType', e.perType || 'per', { per: 'PER individuel (6OS / 6OT)', madelin: 'Ancien contrat Madelin (6QS / 6QT)' }))}</div>
    ${vueNote2042(e)}
    ${r.snir ? snirCard(e, r) : ''}
    <div class="scroll"><table><tr><th>Zone</th><th>Case</th><th>Libellé</th><th class="n">Montant</th><th>Détail</th></tr>
    ${r.d42.rows.map(x => `<tr><td>${esc(x.zone)}</td><td><b>${esc(x.code)}</b></td><td>${esc(x.lib)}</td>${x.txt !== undefined ? `<td class="n">${esc(x.txt)}</td>` : money(rnd(x.v))}<td class="note">${esc(x.det || '')}</td></tr>`).join('')}</table></div>
    <h3>Épargne retraite – détail ${milBadge(r.pYear)}</h3>
    <table><tr><th>Élément</th><th class="n">Montant</th></tr>
      <tr><td>Madelin / PER retraite versé</td>${money(bI.madRet)}</tr>
      <tr><td>− excédent réintégré (au-delà du plafond Madelin retraite)</td>${money(r.m.reintRet)}</tr>
      <tr class="sub"><td>= montant déduit du revenu professionnel</td>${money(r.m.dedRet)}</tr>
      <tr><td>− fraction de 15 % du revenu compris entre 1 et ${r.p.madelin.ret.plafMult} PASS (non déclarée)</td>${money(Math.min(r.m.part15, r.m.dedRet))}</tr>
      <tr class="tot"><td>= montant à déclarer case ${esc(r.d42.rows.find(x => x.per).code)}</td>${money(r.m.perDecl)}</tr></table>
    <div class="formula">[Barème ${r.pYear}] Case ${esc(r.d42.rows.find(x => x.per).code)} = MAX( 0 ; (versé − excédent réintégré) − ${pc(r.p.madelin.ret.taux2, 0)} × MAX( 0 ; MIN(base Madelin ${fmt0(r.m.base)} ; ${r.p.madelin.ret.plafMult} × PASS) − PASS ${fmt0(P)} ) )</div>
    <div class="alert warn">Épargne retraite : selon l'art. 163 quatervicies du CGI, le plafond « épargne retraite » est diminué des cotisations déduites du revenu professionnel (art. 154 bis), sauf la fraction correspondant aux 15 % du revenu compris entre 1 et 8 PASS, qui n'est donc pas déclarée. Versements sur un PER individuel déduits du revenu professionnel : cases 6OS (déclarant 1) / 6OT (déclarant 2) ; anciens contrats Madelin et abondement de l'employeur sur un PER d'entreprise / PERCO : cases 6QS / 6QT. Ces versements, déjà déduits du revenu professionnel, ne doivent pas figurer aussi en case 6NS / 6NT (déduction du revenu global) : corrigez la case si elle est préremplie. Cases et règles à vérifier chaque année avec la notice 2042 et l'attestation fiscale de l'assureur.</div>
    <div class="alert warn">Codes du volet social issus de la note Angak (04/2026) relative aux revenus 2025 ; la case 1GB/1HB et sa composition reposent sur le BOI-RSA-GER-20 (déduction des cotisations obligatoires, de la CSG déductible et des cotisations Madelin dans les limites). Vérifiez chaque année avec la notice officielle 2042 / 2042-C-PRO du millésime, les codes pouvant changer. La déduction forfaitaire de 10 % ou les frais réels ne sont pas traités ici.</div>
    ${r.b.isG ? (() => {
      /* Base CSG-CRDS avant abattement reconstituée par l'Urssaf : DSEC − DSSC + DSAA + DSCN (brochure IR 2026 p. 185-187, 193) */
      const vs = c => r.d42.rows.filter(x => x.zone === 'Volet social' && x.code.slice(0, 4) === c).reduce((a, x) => a + x.v, 0);
      const dc = r.d42.dc, k = (a, b2) => dc === 1 ? a : b2;
      const rec = vs(k('DSEC', 'DSED')) - vs(k('DSSC', 'DSSD')) + vs(k('DSAA', 'DSAB')) + vs(k('DSCN', 'DSDN'));
      const ok = Math.abs(rec - bI.brut) < 0.5;
      return `<p class="note${ok ? '' : ' negv'}">Contrôle : ${k('DSEC', 'DSED')} − ${k('DSSC', 'DSSD')} + ${k('DSAA', 'DSAB')} + ${k('DSCN', 'DSDN')} = ${fmt(rec)} ; revenu brut social calculé = ${fmt(bI.brut)}${ok ? '' : ` (écart ${fmt(rec - bI.brut)} : chèques vacances au-delà d'un SMIC mensuel ou saisies à vérifier)`}.</p>`;
    })() : ''}
  </div>`;
}
