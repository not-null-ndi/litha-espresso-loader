# Litha Espresso Loader

Une petite modale animée pour accompagner un chargement avec une machine à café.
Le composant a été créé pour le défi Litha Espresso Chartres de la Nuit de l’Info 2026.

Il n’a pas de dépendance externe. Tu peux l’utiliser avec son API JavaScript ou comme élément HTML
`<litha-coffee-loader>`. La démo est dans `demo/`.

## Installation

```bash
npm install litha-espresso-loader
```

## Utilisation en JavaScript

Le chargement peut avancer tout seul jusqu’à ce que tu appelles `complete()`, ou suivre la progression réelle
de ton application.

```js
import { createCoffeeLoader } from 'litha-espresso-loader';

const loader = createCoffeeLoader({ drink: 'espresso' });

loader.start();
const response = await fetch('/api/data');
loader.complete();
```

Pour contrôler la progression :

```js
const loader = createCoffeeLoader({ drink: 'cappuccino', autoCloseMs: 0 });

loader.setProgress(25);
loader.setProgress(70);
loader.setProgress(100);
```

À 100 %, le message de fin s’affiche. Avec `autoCloseMs: 0`, la modale reste ouverte jusqu’à ce que la personne
clique sur le bouton ou que tu appelles `loader.stop()`.

## Utilisation comme élément HTML

L’import enregistre l’élément personnalisé `<litha-coffee-loader>` :

```js
import 'litha-espresso-loader';
```

```html
<litha-coffee-loader open progress="42" drink="cappuccino"></litha-coffee-loader>
```

Retire l’attribut `open` pour fermer la modale. Sans attribut `progress`, le chargement est indéterminé.

## Options

| Option | Défaut | À quoi elle sert |
|---|---|---|
| `drink` | `'espresso'` | `'espresso'`, `'lungo'` ou `'cappuccino'` |
| `accentColor` | `'#2E6F40'` | Couleur d’accent du loader |
| `machineColor` | `'#1E1916'` | Couleur de la machine |
| `brandTitle` | `'Litha Espresso'` | Nom affiché en haut de la modale |
| `messages` | Messages intégrés | Textes affichés pendant le chargement |
| `readyMessage` | `'C’est prêt, bonne dégustation !'` | Texte affiché à la fin |
| `closeButtonLabel` | `'Continuer'` | Texte du bouton de fermeture |
| `sound` | `false` | Petit son de préparation, désactivé par défaut |
| `autoCloseMs` | `1400` | Fermeture automatique après la fin ; `0` laisse le bouton visible |
| `dismissible` | `true` | Autorise la fermeture avec Échap pendant le chargement |
| `onReady` / `onClose` | `null` | Fonctions appelées à la fin ou à la fermeture |

La modale utilise les rôles ARIA `dialog` et `progressbar`, annonce son état et tient compte du réglage
`prefers-reduced-motion` du navigateur.

## Démo et tests

Depuis ce dossier :

```bash
npm test
npx serve .
```

Ouvre ensuite `http://localhost:3000/demo/` pour essayer les deux modes, changer de boisson et activer le son.

## Publication

Le paquet se publie sur npm depuis ce dossier avec `npm publish --access public`. Vérifie d’abord que le nom
`litha-espresso-loader` est disponible et que la version dans `package.json` est la bonne.
