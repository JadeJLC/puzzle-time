# Angul-it

<div align="center">

**Application web Angular de puzzles façon CAPTCHA : résolvez 4 défis le plus vite possible et battez votre record.**

</div>

## Aperçu

Angul-it (affiché sous le nom « Puzzle time ! ») est une application web développée avec Angular. L'utilisateur choisit les types de puzzles qu'il veut résoudre, enchaîne quatre niveaux chronométrés, puis découvre son temps total et le compare à son meilleur score.
C'est un projet d'études développé dans le cadre de la formation à Zone01, visant à découvrir Angular : composants standalone, routage, formulaires réactifs, signals et gardes de route.

## Fonctionnalités

- **Quatre types de puzzles** au choix, combinables à volonté :
  - **Image finder** : retrouver toutes les images représentant un mot donné dans une grille de 16 photos
  - **Math question** : résoudre une opération simple (addition, soustraction, multiplication) sans calculatrice
  - **Cypher** : décoder une citation chiffrée par substitution de lettres, avec deux lettres révélées au départ
  - **Anagram** : retrouver un mot de 7 lettres à partir de lettres mélangées
- **Parcours en 4 niveaux** : les puzzles choisis sont répartis et mélangés sur les 4 niveaux, chaque type sélectionné apparaissant au moins une fois
- **Chronomètre par niveau** : le temps est mesuré pour chaque étape et mis en pause quand on quitte le niveau actif
- **Navigation entre les niveaux** : une frise des niveaux permet de revoir les étapes déjà terminées et leur récapitulatif, sans perdre ses réponses
- **Sauvegarde automatique** : la progression, les brouillons de réponses et les chronomètres sont conservés dans le `localStorage` ; on peut recharger la page sans rien perdre
- **Page de résultats protégée** : accessible uniquement une fois tous les niveaux terminés (garde de route)
- **Meilleur score** : comparaison avec le record précédent, affichage du détail par niveau et du record battu
- **Interface responsive**

## Technologies utilisées

**Language & Framework:**

[![Angular](https://img.shields.io/badge/Angular-21-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![RxJS](https://img.shields.io/badge/RxJS-B7178C?style=for-the-badge&logo=reactivex&logoColor=white)](https://rxjs.dev/)
[![HTML](https://img.shields.io/badge/HTML-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/fr/docs/Web/HTML)
[![CSS](https://img.shields.io/badge/CSS-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/fr/docs/Web/CSS)
[![Vitest](https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

**API externes :**

- [Unsplash](https://unsplash.com/developers) : photos du puzzle « Image finder »
- [Random Word API](https://random-word-api.herokuapp.com/) : mots du puzzle « Anagram »

## Utilisation

### Prérequis

Node.js et npm doivent être installés sur votre ordinateur, ainsi qu'une connexion internet (les puzzles d'images et d'anagrammes font appel à des API externes).

- **Node.js** : version LTS récente. Téléchargement : [nodejs.org](https://nodejs.org/).
- **Angular CLI** :
  ```bash
  npm install -g @angular/cli
  ```

### Installation

1.  **Cloner le repo**

    ```bash
    git clone https://github.com/JadeJLC/angul-it.git
    cd angul-it
    ```

2.  **Installer les dépendances**

    ```bash
    npm install
    ```

3.  **Lancer le serveur de développement**

    ```bash
    ng serve
    ```

4.  **Accéder à l'application**

    Ouvrez votre navigateur et accédez à :

    ```
    http://localhost:4200/
    ```

### Compilation

Pour générer la version de production dans le dossier `dist/` :

```bash
ng build
```

### **Comment jouer**

1. **Choix des puzzles** : sur la page d'accueil, sélectionnez un ou plusieurs types de puzzles, puis cliquez sur « Start a new game »
2. **Résolution** : validez chaque niveau pour débloquer le suivant. Une mauvaise réponse vous invite à réessayer
3. **Navigation** : revenez sur un niveau terminé via la frise des niveaux, ou reprenez là où vous vous étiez arrêté
4. **Résultats** : une fois les 4 niveaux terminés, consultez votre temps total, le détail par niveau et votre meilleur score
5. **Rejouer** : lancez une nouvelle partie pour battre votre record

## Structure du projet

```
project-root/
├── public/                # Ressources statiques
├── src/app/               # Code source de l'application
│   ├── app.ts / app.html  # Composant racine et en-tête
│   ├── app.routes.ts      # Routes (/, /captcha, /result) et garde de route
│   ├── home.ts            # Page d'accueil : choix des puzzles, meilleur score, règles
│   ├── captcha.ts         # Page de jeu : frise des niveaux, chronomètre, puzzle actif
│   ├── result.ts          # Page de résultats et gestion du record
│   ├── game-state.ts      # Service d'état (signals + localStorage)
│   ├── stage-result.ts    # Types des résultats de niveau
│   ├── image-finder.ts    # Puzzle « Image finder »
│   ├── maths.ts           # Puzzle « Math question »
│   ├── cypher.ts          # Puzzle « Cypher »
│   └── anagram.ts         # Puzzle « Anagram »
├── angular.json           # Configuration Angular
├── angulit-checklist.md   # Checklist de suivi du projet
├── package.json           # Dépendances et scripts npm
├── tsconfig*.json         # Configuration TypeScript
├── .editorconfig          # Règles de formatage de l'éditeur
├── .prettierrc            # Configuration Prettier
└── README.md              # Ce fichier
```

## Development

### Architecture

- **Composants standalone** : un composant par page et un composant par type de puzzle, chargé selon le niveau actif
- **Routage** : trois routes (`/`, `/captcha`, `/result`), la dernière étant protégée par une garde fonctionnelle (`CanActivateFn`) qui redirige vers `/captcha` tant que la partie n'est pas terminée
- **Gestion d'état** : un service `GameState` basé sur les signals (`signal`, `computed`, `effect`) centralise les puzzles choisis, les niveaux, le niveau courant, les brouillons et les chronomètres
- **Persistance** : chaque modification est sauvegardée dans le `localStorage` et restaurée au démarrage
- **Formulaires réactifs** : chaque puzzle utilise un `FormControl` avec ses validateurs (champ requis, 7 lettres minimum, entier uniquement, au moins une image sélectionnée, toutes les lettres du chiffrement renseignées). Le bouton de validation reste désactivé tant que le formulaire est invalide

### Détails des puzzles

- **Image finder** : 16 images, dont 5 à 8 correspondent au mot recherché, le reste étant des leurres issus d'autres mots. La réponse est valide si toutes les bonnes images, et seulement celles-ci, sont sélectionnées
- **Cypher** : chiffrement par substitution sans lettre inchangée. La saisie se fait au clavier à l'écran ou au clavier physique, et les lettres utilisées plusieurs fois sont signalées comme conflits
- **Math question** : multiplications avec des nombres jusqu'à 15, additions et soustractions jusqu'à 80 (sans résultat négatif)
- **Anagram** : le mélange garantit que le mot affiché est différent du mot d'origine

### Tests

Les tests unitaires s'exécutent avec [Vitest](https://vitest.dev/) :

```bash
ng test
```

Le framework est configuré, mais les tests unitaires ne sont pas encore écrits.

## Apprentissages clés

Ce projet permet de développer des compétences dans :

- Architecture d'une application Angular avec composants standalone
- Routage et gardes de route fonctionnelles
- Formulaires réactifs et validateurs personnalisés
- Gestion d'état avec les signals Angular
- Persistance des données avec le `localStorage`
- Appels à des API externes avec `HttpClient` et RxJS
- Conception de mécaniques de jeu (chronomètre, record, reprise de partie)

## Autres informations

- Ce projet est un projet développé dans le cadre de ma formation à Zone01.
- Le code contient déjà les textes français de l'interface (clés `_fr`), mais seule la version anglaise est affichée pour le moment.
- Le puzzle « Image finder » utilise une clé d'accès Unsplash de démonstration, incluse dans le code (`image-finder.ts`). Elle est limitée à 50 requêtes par heure : si les images ne se chargent plus, réessayez un peu plus tard, ou remplacez-la par votre propre clé (gratuite sur [unsplash.com/developers](https://unsplash.com/developers)).

## Améliorations futures

- [ ] Animations Angular lors des transitions entre niveaux
- [ ] Tests unitaires (`TestBed`)
- [ ] Activation de la version française de l'interface
- [ ] Citations et mots en français pour les puzzles Cypher et Anagram
- [ ] Nombre de niveaux ajustable

<div align="center">

Par [JadeJLC](https://github.com/JadeJLC)

</div>
