'use strict';
/* Aides d'affichage (champs liés, tableaux) */

/* ------------------------------------------------------------------ */
/* 7. AIDES D'AFFICHAGE                                                */
/* ------------------------------------------------------------------ */
const showV = v => (v === undefined || v === null || v === '') ? '' : String(v).replace('.', ',');
/* Montants : 2 décimales au moins (davantage si la valeur en comporte, sans perte), séparateur de milliers */
const fmtIn = x => (isFinite(x) ? x : 0).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 6 });
const isNumV = v => v !== undefined && v !== null && v !== '' && isFinite(typeof v === 'number' ? v : NaN);
const showIn = (v, t) => (t === 'num' && isNumV(v)) ? fmtIn(v) : showV(v);
const inp = (path, v, cls = 'num', t = 'num', extra = '') => `<input class="${cls}" data-b="${path}" data-t="${t}" value="${esc(showIn(v, t))}" ${extra}>`;
/* Case numérique avec valeur calculée (code couleur, texte foncé sur fond pâle) :
   jaune = à remplir sans pré-remplissage ; bleu = pré-rempli (calcul, affiché en attente de saisie) ;
   orange = saisie forcée différente du calcul ; vert = saisie forcée égale au calcul.
   Vider la case rétablit la valeur calculée. */
const filledIn = v => v !== undefined && v !== null && v !== '';
function inpC(path, v, calc, t = 'num', extra = '') {
  const has = calc !== undefined && calc !== null && calc !== '' && isFinite(Number(calc));
  if (!has) return inp(path, v, 'num', t, extra);
  const c = Number(calc), f = t === 'int' ? fmt0 : fmt;
  if (!filledIn(v)) return inp(path, '', 'num auto', t, `placeholder="${f(c)}" data-calc="${c}" title="Valeur pré-remplie (calcul) : saisir pour forcer" ${extra}`);
  const eq = Math.abs(n(v) - c) < 0.005;
  return inp(path, v, eq ? 'num forcedEq' : 'num forced', t, `data-calc="${c}" title="${eq ? 'Saisie forcée égale au calcul' : `Saisie forcée — valeur calculée : ${f(c)} (écart ${fmt(n(v) - c)})`}. Videz la case pour revenir au calcul." ${extra}`);
}
const colorLegend = () => `<span class="legend"><span class="lg lg-fill">à remplir</span><span class="lg lg-auto">pré-rempli (calcul)</span><span class="lg lg-forced">forcé ≠ calcul</span><span class="lg lg-eq">forcé = calcul</span></span>`;
const txt = (path, v, extra = '') => `<input data-b="${path}" data-t="text" value="${esc(v ?? '')}" ${extra}>`;
const dateI = (path, v) => `<input class="date" data-b="${path}" data-t="date" value="${esc(frDate(v))}" placeholder="jjmmaaaa" maxlength="10" title="Saisie libre : 31082026, 310826, 31/08/2026, 31.08.26…">`;
const chk = (path, v, lab) => `<label class="row" style="gap:6px"><input type="checkbox" data-b="${path}" data-t="bool" ${v ? 'checked' : ''}> ${lab}</label>`;
const sel = (path, v, opts, t = 'text') => `<select data-b="${path}" data-t="${t}">${Object.entries(opts).map(([k, l]) => `<option value="${esc(k)}" ${String(k) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
/* Champ : libellé / case(s) / note — trois rangées alignées sur la ligne de la grille (voir .grid > .f) */
const fld = (lab, html, note = '') => `<div class="f"><label>${lab}</label><div class="fc">${html}</div><span class="note">${note || ''}</span></div>`;
const money = (x, cls = '') => `<td class="n ${cls}">${fmt(x)}</td>`;
const sgnCls = x => x > 0.004 ? 'negv' : (x < -0.004 ? 'pos' : '');
const warnList = W => W.map(w => `<div class="alert ${w.t === 'info' ? 'info' : w.t}">${esc(w.m)}</div>`).join('');
