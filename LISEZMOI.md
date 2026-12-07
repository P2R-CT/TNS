# Corrections de l'onglet Rémunération — dépôt p2r-ct/TNS

Base : commit `5ea346f` (29/11/2026). Quatre fichiers modifiés, aucun ajouté ni supprimé
(la liste `APP_SHELL` de `sw.js` est inchangée ; le service worker sert le code « réseau
d'abord », donc pas d'incrément de `CACHE_VERSION` nécessaire).

## Contenu

- `corrections-remuneration.patch` : diff unifié, à appliquer à la racine du dépôt.
- `fichiers/` : les quatre fichiers corrigés, à leur chemin dans le dépôt (alternative au patch).
- `COMMIT_MESSAGE.txt` : message de commit proposé.

## Appliquer

```bash
git checkout -b corrections-remuneration
git apply --check corrections-remuneration.patch
git apply corrections-remuneration.patch
node tools/verifier.mjs
git commit -am "$(cat COMMIT_MESSAGE.txt)"
git push -u origin corrections-remuneration
```

## Corrections

| # | Fichier | Avant | Après | Fondement |
|---|---|---|---|---|
| 1 | `js/engine/compute.js` (DSEC) | rémunération + cotisations + Madelin − IJ | + intéressement, participation, abondements | Brochure IR 2026 p. 193 ; guide Urssaf (« ne pas déduire … intéressement ») |
| 2 | `js/engine/compute.js` (`dedAbond`) | 74 % × intéressement | 100 % × intéressement, après abattement | Art. L131-6 I CSS ; guide Urssaf (« déduits … après abattement de 26 % ») |
| 3 | `js/engine/compute.js` (`baseCSGred`) | CSG 6,7 % sur 74 % × (non précomptés + ALD) | ALD retirées ; non précomptés conservés avec alerte | IJ ALD précomptées par la CPAM ; exclues par l'art. L131-6 I |
| 4 | `js/engine/compute.js` (DSCN) | montant total saisi | plafonné à 1 SMIC brut mensuel + alerte | Guide Urssaf (montant total, au plus 1 SMIC mensuel) |
| 5 | `js/engine/compute.js` (gérant IR) | DSDE/DSDF, DSDG/DSDH | DSDI/DSDJ, DSDK/DSDL + rappel de personnalisation | Brochure IR 2026 p. 191-192 |
| 6 | `js/tabs/d2042.js` | contrôle = somme de toutes les lignes sociales | DSEC − DSSC + DSAA + DSCN comparé au revenu brut social | Brochure p. 185-187 |
| 7 | `js/tabs/revenus.js`, `js/tabs/millesime.js` | libellés et formules anciennes | libellés, notice IJ et formule alignés | — |

## Effet chiffré (exemples)

- Intéressement de 3 000 € : base des cotisations diminuée de 780 € (3 000 retirés au lieu de 2 220).
  La DSEC augmente de 3 000 €, ce qui rétablit la base CSG reconstituée par l'Urssaf.
- IJ ALD de 5 000 € : environ 248 € de CSG-CRDS en moins sur la ligne CSG / CRDS
  (6,7 % × 74 % × 5 000).
- Exercices **figés** : les montants calculés au gel sont recalculés avec le nouveau code (les
  paramètres sont figés, pas les formules). À vérifier sur les dossiers figés existants.

## Non traité dans ce lot

- Base CNBF (brochure p. 194 : revenu fiscal sans abattement de 26 %) : doctrine CNBF à confirmer.
- Saisies manquantes : AJPA, IJ invalidité des régimes complémentaires, intéressement et
  chèques-vacances de l'entreprise individuelle, personnalisation complète du gérant IR (% de
  parts, rémunérations propres), statuts EI à l'IS, associé de SEL, micro-fiscal.

## Vérifications faites

- Syntaxe JavaScript vérifiée (`node --check`) sur les quatre fichiers ; patch appliqué à blanc
  sur le commit de base sans conflit.
- L'application n'a pas été exécutée : à tester dans le navigateur (onglets Rémunération,
  Cotisations, 2042) avant le push, notamment sur un dossier avec intéressement et IJ ALD.
