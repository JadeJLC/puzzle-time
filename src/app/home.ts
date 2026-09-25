import { Component, OnInit } from '@angular/core';
import { title } from 'process';

interface FormattedScore {
  minutes: number;
  secondes: number;
  date: string;
  details: string;
}

@Component({
  selector: 'app-home',
  template: `
    <main class="home">
      <div class="launch-game">
        <h2><i></i>{{ start.title }}</h2>
        <div class="intro">
          {{ start.intro }}
        </div>

        <div class="puzzle-list">
          <h3>{{ start.puzzles }}</h3>
          @for (puzzle of availablePuzzles; track puzzle) {
            <button (click)="togglePuzzle(puzzle, $event.target)" [class.active]="puzzle.active">
              {{ puzzle.name }}
            </button>
          }
        </div>

        <button (click)="startGame($event.target)" [disabled]="!canStartGame">
          {{ start.button }}
        </button>
      </div>

      <div class="last-result">
        <h2><i></i>{{ result.title }}</h2>

        <div>
          @if (lastScore) {
            <strong>
              @if (lastScore.minutes > 0) {
                {{ lastScore.minutes }}<em>m</em>
              }
              @if (lastScore.secondes > 0) {
                {{ lastScore.secondes }}<em>s</em>
              }
            </strong>
            <div>
              <span>{{ lastScore.date }} <em>•</em> {{ lastScore.details }}</span>
            </div>
          } @else {
            >{{ result.noresult }}
          }
        </div>
      </div>

      <div class="rules">
        <h2><i></i>{{ rules.title }}</h2>

        @for (rule of rules.rules; track rule) {
          <span>{{ rule }}</span>
        }
      </div>
    </main>
  `,
  styleUrl: './app.css',
})
export class Home implements OnInit {
  protected readonly rules = {
    title: 'How to play',
    rules: [
      'Select the types of captcha puzzle that you want to solve',
      'Each completed puzzle allows you to go forward to the next puzzle',
      'You can go back of refresh any time without losing data',
      'Finish every puzzle to unlock the result page',
    ],
    title_fr: 'Comment jouer',
    rules_fr: [
      'Sélectionnez les types de puzzles que vous voulez résoudre',
      "Chaque puzzle terminé vous permet d'accéder au puzzle suivant",
      'Vous pouvez retourner au puzzle précédent ou actualiser la page sans perte de données',
      'Terminez chaque puzzle pour accéder à la page des résultats',
    ],
  };

  protected readonly start = {
    title: 'Start decyphering now!',
    intro:
      "Never tired of captchas? Well, we won't judge... too much. But if you want to have fun decyphering captchas and solving puzzles, you're in the right place!",
    title_fr: 'Commencer le décryptage !',
    intro_fr:
      "Tu aimes les captchas ? On ne jugera pas... trop. Mais si tu veux t'amuser à décrypter des captcha et résoudre des puzzles, tu as trouvé le bon endroit !",
    puzzles: 'Chose one or more puzzle',
    puzzles_fr: 'Choisissez un ou plusieurs puzzles',
    button: 'Start a new game',
    button_fr: 'Commencer à jouer',
  };

  protected canStartGame: boolean = false;

  protected result = {
    title: 'Best result',
    title_fr: 'Meilleur score',
    scores: [
      {
        seconds: 125,
        date: '09/23/2026',
        date_fr: '23/09/2026',
        details: 'Puzzle type: Image finder',
        details_fr: "Type de puzzle : Recherche d'image",
      },
    ],
    noresult: 'No finished game yet. Your best score will show up here when you win a game.',
    noresult_fr:
      "Aucune partie terminée pour le moment. Votre meilleur score s'affichera ici lorsque vous aurez fini un défi.",
  };

  protected availablePuzzles: Array<{ name: string; name_fr: string; active: boolean }> = [
    { name: 'Image finder', name_fr: "Recherche d'image", active: false },
    { name: 'Math question', name_fr: 'Calcul', active: false },
    { name: 'Cypher', name_fr: 'Message codé', active: false },
    { name: 'Anagram', name_fr: 'Anagramme', active: false },
  ];

  lastScore: FormattedScore | null = null;

  protected selectedPuzzles: Array<{ name: string; name_fr: string; active: boolean }> = [];

  ngOnInit(): void {
    if (this.result.scores.length === 0) {
      this.lastScore = null;
      return;
    }

    const sortedScores = [...this.result.scores].sort((a, b) => b.seconds - a.seconds);
    const item = sortedScores[0];

    const secondes = item.seconds % 60;
    const minutes = Math.floor(item.seconds / 60);

    const timeParts: string[] = [];
    if (minutes > 0) timeParts.push(`${minutes}m`);
    if (secondes > 0) timeParts.push(`${secondes}s`);

    this.lastScore = {
      minutes: minutes > 0 ? minutes : 0,
      secondes: secondes > 0 ? secondes : 0,
      date: item.date,
      details: item.details,
    };
  }

  handleButtonPressEffect(target: EventTarget | null) {
    if (!target) return;

    const button = target as HTMLElement;
    button.classList.add('pressed');

    setTimeout(() => {
      button.classList.remove('pressed');
    }, 100);
  }

  togglePuzzle(
    puzzle: { name: string; name_fr: string; active: boolean },
    target: EventTarget | null,
  ): void {
    this.handleButtonPressEffect(target);

    const currentPuzzle: { name: string; name_fr: string; active: boolean } | undefined =
      this.availablePuzzles.find((x) => x.name === puzzle.name);

    if (!currentPuzzle) return;

    currentPuzzle.active = !currentPuzzle.active;

    this.canStartGame = this.availablePuzzles.some((puzzle) => puzzle.active);
  }

  startGame(target: EventTarget | null): void {
    this.handleButtonPressEffect(target);
    const activePuzzles = this.availablePuzzles.filter((puzzle) => puzzle.active);

    activePuzzles.forEach((puzzle) => {
      this.selectedPuzzles.push(puzzle);
    });

    console.log('Lancement de la partie');
    console.log('Puzzles activés :', this.selectedPuzzles);

    // window.location.href = '/captcha';
  }
}
