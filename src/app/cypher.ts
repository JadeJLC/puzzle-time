import {
  Component,
  HostListener,
  OnInit,
  computed,
  inject,
  signal,
  output,
  input,
} from '@angular/core';
import { StageResult } from './stage-result';
import { GameState } from './game-state';
import { AbstractControl, FormControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';

type Mapping = Record<string, string>;

function allCodesFilled(getCodes: () => string[]): ValidatorFn {
  return (control: AbstractControl<Mapping>): ValidationErrors | null =>
    getCodes().every((code) => !!control.value[code]) ? null : { incomplete: true };
}

interface Cell {
  char: string;
  cipher: string | null;
}

interface CypherDraft {
  words: Cell[][];
  guesses: Mapping;
  revealed: string[];
  selectedCode: string | null;
  solution: Mapping;
}

@Component({
  selector: 'app-cypher',
  template: `<h3>{{ lines.rules }}</h3>

    <div class="quote">
      @for (word of words(); track $index) {
        <div class="word">
          @for (cell of word; track $index) {
            @if (cell.cipher !== null) {
              <button
                type="button"
                class="cell"
                [class.highlight]="cell.cipher === selectedCode()"
                [class.conflict]="conflicts().has(cell.cipher)"
                [disabled]="revealed().has(cell.cipher)"
                (click)="select(cell.cipher)"
              >
                <span class="guess">{{ guessOf(cell.cipher) }}</span>
                <span class="code">{{ cell.cipher }}</span>
              </button>
            } @else {
              <span class="punct">{{ cell.char }}</span>
            }
          }
        </div>
      }
    </div>

    <div class="keyboard">
      @for (letter of letters; track letter) {
        <button type="button" class="key" [class.used]="isUsed(letter)" (click)="type(letter)">
          {{ letter }}
        </button>
      }
      <button
        type="button"
        class="key key-wide"
        (click)="erase()"
        aria-label="Effacer"
        title="Effacer"
      >
        ⬅
      </button>
    </div>

    <button (click)="checkAnswer()" [disabled]="guessControl.invalid">
      {{ lines.submit }}
    </button>`,
})
export class Cypher implements OnInit {
  protected readonly solved = output<StageResult>();

  fullAlphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  defaultQuotes: string[] = [
    'Stay hungry, stay foolish',
    'Simplicity is the ultimate sophistication',
    'Well begun is half done',
    'Less is more',
    'The best way out is always through',
    'Knowledge is power',
    'The journey of a thousand miles begins with one step',
    'Actions speak louder than words',
    'Better late than never',
    'Practice makes perfect',
    'Time is money',
    'Every cloud has a silver lining',
    'A picture is worth a thousand words',
    'The early bird catches the worm',
    'Where there is a will, there is a way',
    'Rome was not built in a day',
    'Honesty is the best policy',
    'Look before you leap',
    'Fortune favors the bold',
    'Small steps every day add up to big changes',
    'Curiosity killed the cat',
    'The pen is mightier than the sword',
    'Necessity is the mother of invention',
    'Patience is a virtue',
    'Who dares wins',
    'Still waters run deep',
    'No pain, no gain',
    'Every expert was once a beginner',
    'Hope for the best, prepare for the worst',
    'Keep it simple and stay curious',
    'Measure twice, cut once',
    'The only way to do great work is to love what you do',
    'Failure is simply the opportunity to begin again',
    'Do what you can, with what you have, where you are',
    'A journey of a thousand miles begins here',
    'Good things come to those who wait',
    'Two heads are better than one',
    "Don't count the days, make the days count",
    'Every saint has a past, and every sinner has a future',
    "You miss a hundred percent of the shots you don't take",
    'Knowing is not enough, we must apply',
    'Think twice before you speak',
    'Out of sight, out of mind',
    'Nothing is impossible for those who try',
    'Life is what happens while you are busy making other plans',
    'The mind is everything, what you think you become',
    'Laughter is the best medicine',
    'Almost everything will work again if you unplug it',
    'Be yourself, everyone else is already taken',
    'Quality is never an accident',
  ];

  defaultQuotesFr: string[] = [
    'Qui vivra verra',
    'Mieux vaut tard que jamais',
    "Pierre qui roule n'amasse pas mousse",
    "L'appétit vient en mangeant",
    "Petit à petit, l'oiseau fait son nid",
    "Qui s'excuse s'accuse",
    'Rien ne sert de courir, il faut partir à point',
    "Le temps, c'est de l'argent",
    'Tel père, tel fils',
    "Chat échaudé craint l'eau froide",
    'Les bons comptes font les bons amis',
    'Après la pluie, le beau temps',
    "Qui ne risque rien n'a rien",
    'Les petits ruisseaux font les grandes rivières',
    "L'union fait la force",
    "Un tien vaut mieux que deux tu l'auras",
    "Il n'y a pas de fumée sans feu",
    'La nuit porte conseil',
    'Chacun voit midi à sa porte',
    "Les paroles s'envolent, les écrits restent",
    'Il faut cultiver notre jardin',
    'Qui trop embrasse mal étreint',
    "Vouloir c'est pouvoir",
    'À cheval donné on ne regarde pas la bouche',
    "Rome ne s'est pas faite en un jour",
    'La patience est mère de toutes les vertus',
    'Les chiens aboient, la caravane passe',
    'Apprendre sans réfléchir est vain, réfléchir sans apprendre est dangereux',
    'Le savoir est une richesse que personne ne peut nous voler',
    "Tout ce qui brille n'est pas or",
    'Mieux vaut prévenir que guérir',
    "Il ne faut pas vendre la peau de l'ours avant de l'avoir tué",
    'À quelque chose malheur est bon',
    'Les absents ont toujours tort',
    'Qui sème le vent récolte la tempête',
    'On ne peut pas plaire à tout le monde',
    'Il faut battre le fer quand il est chaud',
    'Chaque chose en son temps',
    'Abondance de biens ne nuit pas',
    'Le hasard fait bien les choses',
    'Les murs ont des oreilles',
    "Il n'est jamais trop tard pour bien faire",
    'Ce qui est fait est fait',
    "Quand le chat n'est pas là, les souris dansent",
    'Il faut être deux pour danser le tango',
    'Dans le doute, abstiens-toi',
    'Au royaume des aveugles, les borgnes sont rois',
    "Nul n'est prophète en son pays",
    "Un bon tiens vaut mieux que deux tu l'auras",
    'Le monde appartient à ceux qui se lèvent tôt',
  ];

  protected readonly lines = {
    rules: 'Find the letter equivalency to reform the quote',
    rules_fr: "Trouver l'équivalent de chaque lettre pour recomposer la citation.",
    submit: 'Send my answer',
    submit_fr: 'Valider ma réponse',
  };

  protected readonly letters = this.fullAlphabet.split('');
  protected readonly words = signal<Cell[][]>([]);

  protected readonly revealed = signal<ReadonlySet<string>>(new Set());
  protected readonly selectedCode = signal<string | null>(null);

  /** Codes présents dans la citation, dans l'ordre d'apparition. */
  protected readonly codes = computed(() => {
    const found = this.words()
      .flat()
      .map((cell) => cell.cipher)
      .filter((code): code is string => code !== null);
    return [...new Set(found)];
  });

  protected readonly guessControl = new FormControl<Mapping>(
    {},
    { nonNullable: true, validators: [allCodesFilled(() => this.codes())] },
  );

  protected readonly guesses = toSignal(this.guessControl.valueChanges, {
    initialValue: this.guessControl.value,
  });

  /** Codes dont la lettre saisie est déjà utilisée par un autre code. */
  protected readonly conflicts = computed(() => {
    const guesses = this.guesses();
    const counts = new Map<string, number>();
    for (const letter of Object.values(guesses)) {
      if (letter) counts.set(letter, (counts.get(letter) ?? 0) + 1);
    }
    return new Set(
      Object.keys(guesses).filter((code) => guesses[code] && (counts.get(guesses[code]) ?? 0) > 1),
    );
  });

  /** Clé réelle utilisée pour chiffrer la citation : code chiffré -> lettre d'origine. */
  private solution: Mapping = {};

  readonly stageId = input.required<number>();
  private readonly state = inject(GameState);

  ngOnInit(): void {
    const draft = this.state.getDraft<CypherDraft>(this.stageId());
    if (draft) {
      this.solution = draft.solution;
      this.words.set(draft.words);
      this.guessControl.setValue(draft.guesses);
      this.revealed.set(new Set(draft.revealed));
      this.selectedCode.set(draft.selectedCode);
    } else {
      this.loadNewChallenge();
    }
  }

  private saveDraft(): void {
    const draft: CypherDraft = {
      words: this.words(),
      guesses: this.guesses(),
      revealed: [...this.revealed()],
      selectedCode: this.selectedCode(),
      solution: this.solution,
    };
    this.state.saveDraft(this.stageId(), draft);
  }

  protected guessOf(code: string): string {
    return this.guesses()[code] ?? '';
  }

  protected isUsed(letter: string): boolean {
    return Object.values(this.guesses()).includes(letter);
  }

  protected select(code: string): void {
    this.selectedCode.set(code);
    this.saveDraft();
  }

  protected type(letter: string): void {
    const code = this.selectedCode();
    if (!code || this.revealed().has(code)) return;

    this.guessControl.setValue({ ...this.guessControl.value, [code]: letter });
    this.selectedCode.set(this.nextUnsolved(code) ?? code);
    this.saveDraft();
  }

  protected erase(): void {
    const code = this.selectedCode();
    if (!code || this.revealed().has(code)) return;

    this.guessControl.setValue({ ...this.guessControl.value, [code]: '' });
    this.saveDraft();
  }

  protected checkAnswer(): void {
    if (this.guessControl.invalid) return;

    const isSolved = this.codes().every((code) => this.isCorrect(code));
    if (isSolved) {
      const quote = this.words()
        .map((w) => w.map((c) => c.char).join(''))
        .join(' ');

      const plain = this.words()
        .map((w) => w.map((c) => (c.cipher !== null ? this.solution[c.cipher] : c.char)).join(''))
        .join(' ');
      this.solved.emit({ kind: 'text', text: quote + ' - ' + plain });
    } else {
      alert("Vous n'avez pas la bonne réponse. Réessayez.");
    }
  }

  @HostListener('document:keydown', ['$event'])
  protected onKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) return;

    if (/^[a-z]$/i.test(event.key)) {
      this.type(event.key.toUpperCase());
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      this.erase();
    }
  }

  private loadNewChallenge(): void {
    this.startChallenge(this.randomFallbackQuote());
  }

  private startChallenge(plainText: string): void {
    const key = this.buildKey();
    this.solution = this.invert(key);

    const cipherText = this.encrypt(plainText, key);

    const words: Cell[][] = cipherText
      .split(' ')
      .filter(Boolean)
      .map((word) =>
        [...word].map((char): Cell => ({
          char,
          cipher: /[A-Z]/.test(char) ? char : null,
        })),
      );

    this.words.set(words);
    this.guessControl.setValue({});
    this.revealed.set(new Set());

    // Une lettre est ouverte dès le départ
    const codes = this.codes();
    this.shuffle(codes)
      .slice(0, 2)
      .forEach((code) => this.reveal(code));

    this.selectedCode.set(this.nextUnsolved(codes[0] ?? '') ?? null);
    this.saveDraft();
  }

  private reveal(code: string): void {
    this.guessControl.setValue({ ...this.guessControl.value, [code]: this.solution[code] });
    this.revealed.update((current) => new Set([...current, code]));
  }

  private isCorrect(code: string): boolean {
    return this.guesses()[code] === this.solution[code];
  }

  /** Renvoie le prochain code non résolu après `current`, dans l'ordre de la citation. */
  private nextUnsolved(current: string): string | null {
    const codes = this.codes();
    const start = codes.indexOf(current);

    for (let offset = 1; offset <= codes.length; offset++) {
      const code = codes[(start + offset) % codes.length];
      if (!this.isCorrect(code)) return code;
    }
    return null;
  }

  private randomFallbackQuote(): string {
    const index = Math.floor(Math.random() * this.defaultQuotes.length);
    return this.normalizeQuote(this.defaultQuotes[index]);
  }

  private shuffle<T>(items: T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  /** Met en majuscules, retire les accents et garde lettres, chiffres et ponctuation simple. */
  private normalizeQuote(text: string): string {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z0-9 .,!?'-]/g, '');
  }

  /** Clé de substitution : lettre d'origine -> lettre chiffrée, sans point fixe. */
  private buildKey(): Mapping {
    const letters = this.fullAlphabet.split('');
    let shuffled: string[];
    do {
      shuffled = this.shuffle(letters);
    } while (shuffled.some((letter, i) => letter === letters[i]));
    return Object.fromEntries(letters.map((plain, i) => [plain, shuffled[i]]));
  }

  private invert(mapping: Mapping): Mapping {
    return Object.fromEntries(Object.entries(mapping).map(([plain, cipher]) => [cipher, plain]));
  }

  private encrypt(text: string, key: Mapping): string {
    return text.replace(/[A-Z]/g, (letter) => key[letter]);
  }
}
