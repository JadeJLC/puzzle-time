import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';

interface QuotableResponse {
  content: string;
  author: string;
}

type Mapping = Record<string, string>;

interface Cell {
  char: string;
  cipher: string | null;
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

    <button (click)="checkAnswer()">
      {{ lines.submit }}
    </button>`,
})
export class Cypher implements OnInit {
  private readonly http = inject(HttpClient);

  fullAlphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  QUOTE_API_URL = 'https://api.quotable.io/random';
  maxLength = 80;

  defaultQuotes: string[] = [
    'Stay hungry, stay foolish',
    'Simplicity is the ultimate sophistication',
    'Well begun is half done',
    'Less is more',
    'The best way out is always through',
    'Knowledge is power',
  ];

  protected readonly lines = {
    rules: 'Find the letter equivalency to reform the quote',
    rules_fr: "Trouver l'équivalent de chaque lettre pour recomposer la citation.",
    submit: 'Verify my answer',
    submit_fr: 'Vérifier ma réponse',
  };

  protected readonly letters = this.fullAlphabet.split('');

  protected readonly isLoading = signal(false);
  protected readonly words = signal<Cell[][]>([]);
  /** Lettre saisie pour chaque code : code -> lettre. */
  protected readonly guesses = signal<Mapping>({});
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

  ngOnInit(): void {
    this.loadNewChallenge();
  }

  protected guessOf(code: string): string {
    return this.guesses()[code] ?? '';
  }

  protected isUsed(letter: string): boolean {
    return Object.values(this.guesses()).includes(letter);
  }

  protected select(code: string): void {
    this.selectedCode.set(code);
  }

  protected type(letter: string): void {
    const code = this.selectedCode();
    if (!code || this.revealed().has(code)) return;

    this.guesses.update((current) => ({ ...current, [code]: letter }));
    this.selectedCode.set(this.nextUnsolved(code) ?? code);
  }

  protected erase(): void {
    const code = this.selectedCode();
    if (!code || this.revealed().has(code)) return;

    this.guesses.update((current) => ({ ...current, [code]: '' }));
  }

  protected checkAnswer(): void {
    const isComplete = this.codes().every((code) => !!this.guessOf(code));
    if (!isComplete) {
      alert('Il reste des lettres à remplir.');
      return;
    }

    const isSolved = this.codes().every((code) => this.isCorrect(code));
    if (isSolved) {
      alert('Félicitations, vous avez trouvé la bonne réponse');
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
    this.isLoading.set(true);

    this.fetchQuote().subscribe((quote) => {
      this.startChallenge(quote);
      this.isLoading.set(false);
    });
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
    this.guesses.set({});
    this.revealed.set(new Set());
    this.selectedCode.set(null);

    // Une lettre est ouverte dès le départ
    const codes = this.codes();
    if (codes.length) {
      this.reveal(codes[Math.floor(Math.random() * codes.length)]);
    }
  }

  private reveal(code: string): void {
    this.guesses.update((current) => ({ ...current, [code]: this.solution[code] }));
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

  private fetchQuote(): Observable<string> {
    return this.http
      .get<QuotableResponse>(this.QUOTE_API_URL, {
        params: { maxLength: this.maxLength.toString() },
      })
      .pipe(
        map((response) => this.normalizeQuote(response.content)),
        // On s'assure qu'il y a au moins une lettre à chiffrer
        map((quote) => (/[A-Z]/.test(quote) ? quote : this.randomFallbackQuote())),
        catchError((error) => {
          console.warn(
            'Impossible de récupérer une citation, citation de secours utilisée.',
            error,
          );
          return of(this.randomFallbackQuote());
        }),
      );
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
