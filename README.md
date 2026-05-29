# SalaireExact — Simulateur Brut/Net 2026

Simulateur web statique pour calculer le salaire net 2026 (France) avec :

- Mode **Salarié** (CDI/CDD) : brut fixe + variable/commissions
- Mode **Intérim** : taux horaire, heures sup 25%/50%, IFM, ICCP
- **Recherche entreprise** via API publique data.gouv.fr → suggestion de convention collective
- 17 conventions collectives référencées avec notes spécifiques
- Sauvegarde locale du profil (localStorage, aucune donnée envoyée)
- PMSS proratisé pour mois d'entrée/sortie ou forfait jours partiel

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Page principale + styles inline |
| `app.js` | Moteur de calcul + API SIRENE + persistance |
| `README.md` | Ce fichier |

Pas de framework, pas de build, pas de backend. **100% statique** → hébergeable n'importe où gratuitement.

## Déploiement

### Option 1 : Netlify (recommandé — 5 minutes, gratuit)

1. Créez un compte sur https://app.netlify.com (gratuit)
2. Cliquez "Add new site" → "Deploy manually"
3. Glissez-déposez le **dossier complet** (contenant index.html et app.js)
4. Netlify vous donne une URL du type `https://votre-nom.netlify.app`
5. (Optionnel) Connectez votre nom de domaine personnalisé dans Settings → Domain

### Option 2 : Vercel (similaire à Netlify)

1. https://vercel.com → Sign up gratuit
2. "Add New" → "Project" → "Browse" pour uploader le dossier
3. Deploy

### Option 3 : GitHub Pages (gratuit si vous avez un compte GitHub)

1. Créez un dépôt public sur https://github.com (ex : `salaire-exact`)
2. Uploadez `index.html` et `app.js` à la racine
3. Settings → Pages → Source : `main` branch / root → Save
4. URL : `https://votre-user.github.io/salaire-exact/`

### Option 4 : Tester en local

Double-cliquez simplement sur `index.html` — s'ouvre dans le navigateur.
**Limite :** la recherche SIREN peut être bloquée par certains navigateurs en mode fichier local (CORS). En production hébergée, tout fonctionne.

## Mise à jour annuelle

Les taux et plafonds changent chaque année. Tout est centralisé en haut de `app.js` :

```js
const PMSS_DEFAULT = 4005;     // À mettre à jour début janvier
const TAUX = { ... };          // Idem si modifications BOSS
```

Suivre les annonces sur :
- https://boss.gouv.fr (Bulletin Officiel de la Sécurité Sociale)
- https://www.legisocial.fr (suivi annuel des taux)

## Limites connues

1. **Conventions** : 17 conventions sur ~700 existantes. Les calculs spécifiques par convention (prime vacances Syntec, prime décentralisée FHP, etc.) sont signalés en note mais **pas modélisés numériquement**.
2. **Mapping APE→IDCC** : approximatif. Un code APE peut correspondre à plusieurs IDCC. La convention est **suggérée** à l'utilisateur, pas imposée.
3. **API SIRENE** : dépend de la disponibilité de recherche-entreprises.api.gouv.fr (uptime généralement > 99%).
4. **Pas de prime de vacances Syntec** : à ajouter manuellement en variable le mois concerné.
5. **Pas d'avantages en nature** (voiture, logement, repas HCR) : à ajouter manuellement.

## RGPD

- Aucune donnée n'est envoyée vers un serveur externe **sauf** la requête de recherche d'entreprise (nom/SIREN tapé) → API publique gouv.fr.
- Le profil sauvegardé reste **dans le navigateur de l'utilisateur** (localStorage).
- Pas de cookies, pas de tracker, pas d'analytics.

Si vous voulez ajouter une mention légale / politique de confidentialité, voici le minimum :

> Ce simulateur ne collecte ni ne stocke aucune donnée personnelle. La recherche d'entreprise utilise l'API publique data.gouv.fr. Les calculs sont effectués localement dans votre navigateur. Le profil sauvegardé (optionnel) reste dans votre navigateur uniquement.

## Sources des taux

- PMSS 2026 (4 005 €) : Arrêté du 22 décembre 2025, JO du 23 décembre 2025
- BOSS — https://boss.gouv.fr
- URSSAF — https://www.urssaf.fr
- Agirc-Arrco — https://www.agirc-arrco.fr
- Titres-restaurant 2026 (7,32 €) : Service-Public.fr

## Évolutions possibles

- [ ] Mode "Compare avec ma fiche réelle" (saisie net réel → écart affiché)
- [ ] Export PDF du résultat
- [ ] Bulletin de paie simplifié au format imprimable
- [ ] Prise en charge de plus de conventions (Notariat, Édition, Audiovisuel, etc.)
- [ ] Calcul spécifique des primes conventionnelles (Syntec : prime vacances ; FHP : prime décentralisée)
- [ ] Avantages en nature (voiture, repas HCR à 2× MG)
- [ ] Multi-mois avec graphique d'évolution annuelle
- [ ] Mode "négociation salariale" (brut souhaité → net cible)
