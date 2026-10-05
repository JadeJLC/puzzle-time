# Angul-It — Checklist du projet

## 1. Setup

- [x] Installer Node.js (LTS) et npm
- [x] Installer Angular CLI (`npm install -g @angular/cli`)
- [x] `ng new angulit` (standalone components, routing activé)
- [x] Explorer `angular.json`, `package.json`, `tsconfig.json`
- [x] Lancer `ng serve` et vérifier que l'app tourne sur `localhost:4200`

## 2. Composants

- [x] `HomeComponent` — écran de départ, bouton "Commencer"
- [ ] `CaptchaComponent` — logique de challenge + affichage
- [ ] `ResultComponent` — résumé final
- [x] Configurer le routing : `/`, `/captcha`, `/result`

## 3. Logique du captcha

- [ ] Navigation entre étapes (suivant/précédent) sans perdre les réponses déjà données
- [ ] Validation d'un niveau pour passage au niveau suivant
- [ ] Affichage du bon captcha sur la page en fonction du niveau actif

### Captcha Images

- [x] Modèle de données pour un "challenge" (type, contenu, réponse attendue)
- [x] Grille d'images sélectionnables (state local : sélection courante)
- [x] Vérification de la réponse du joueur (comparaison images vs sélection)

### Captcha Anagramme

- [x] API de mot aléatoire à difficulté ajustée (7 lettres, mots communs)
- [x] Ordre aléatoire des lettres à l'affichage
- [x] Vérification de la réponse du joueur (comparaison mot souhaité vs input)

### Captcha Cypher

- [x] Récupération de citations courtes
- [x] Cryptage par remplacement de lettres
- [x] Vérification de la réponse du joueur (comparaison cryptage vs équivalence sélectionnés)

### Captcha Maths

- [x] Fonction de création de calculs simples
- [x] Vérification du résultat entré par le joueur (comparaison résultat attendu vs input)

## 4. Validation de formulaire

- [ ] Reactive Forms (`FormGroup`/`FormControl`) par étape
- [ ] Validators (custom validator pour "bonne(s) case(s) cochée(s)")
- [ ] Bouton "Suivant" désactivé tant que le formulaire est invalide

## 5. Gestion d'état

- [ ] Service (`StateService`, avec `signal` ou `BehaviorSubject`) : étape courante, réponses, statut de complétion
- [ ] Persistance dans `localStorage` (sauvegarde à chaque changement, restauration à l'initialisation)
- [ ] Nettoyage de l'état à la fin ou au "recommencer"

## 6. Résultats + protection de route

- [ ] `ResultComponent` affiche score/détail des réponses
- [ ] `CanActivateFn` (guard fonctionnel) vérifiant la complétion avant `/result`
- [ ] Redirection vers `/captcha` si accès direct sans complétion
- [ ] Bouton "Nouveau challenge" → reset du state

## Bonus

- [ ] Plusieurs types de challenges (images, maths, texte) tirés aléatoirement par session
- [ ] Animations Angular (`@angular/animations`) sur transitions d'étapes
- [ ] Responsive (CSS Grid/Flexbox, media queries)
- [ ] Tests unitaires (`TestBed`, Jasmine/Karma ou Jest)

## Notions Angular à réviser

- Standalone components & structure de projet (Angular 17+)
- Router : routes, guards fonctionnels (`CanActivateFn`), navigation programmatique
- Reactive Forms : `FormGroup`, `FormControl`, `Validators`
- Signals (`signal`, `computed`, `effect`) ou RxJS (`BehaviorSubject`)
- Services + injection de dépendances (`providedIn: 'root'`)
- Cycle de vie (`ngOnInit`, `ngOnDestroy`)
- `localStorage` API (lecture/écriture en JSON)
- `@angular/animations` : `trigger`, `state`, `transition`
- Tests : `TestBed`, `fixture.detectChanges()`, mocks de service
- Lancement : `ng serve -o`
