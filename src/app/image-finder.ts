import { Component, OnInit, inject, signal, output, input } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, of, catchError, forkJoin } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { StageResult, CaptchaImage } from './stage-result';
import { GameState } from './game-state';

interface UnsplashSearchResponse {
  results: Array<{
    id: string;
    urls: {
      small: string;
    };
  }>;
}

interface ImageDraft {
  solutionWord: string;
  solutionWord_fr: string;
  images: CaptchaImage[];
  selectedIds: string[];
}

@Component({
  selector: 'app-image-finder',
  template: `<h3>{{ lines.rules }}</h3>

    <p>{{ solutionWord }}</p>

    <div class="player-answer">
      <div class="image-grid">
        @for (image of images(); track image.id) {
          <button
            type="button"
            class="image-tile"
            [class.selected]="selectedIds().has(image.id)"
            [attr.aria-pressed]="selectedIds().has(image.id)"
            (click)="toggleImage(image.id)"
          >
            <span class="check">✔</span>
            <img [src]="image.url" alt="" />
          </button>
        }
      </div>

      <button (click)="checkAnswer()">
        {{ lines.submit }}
      </button>
    </div>`,
  imports: [FormsModule],
})
export class ImageFinder implements OnInit {
  private readonly http = inject(HttpClient);
  protected readonly solved = output<StageResult>();

  protected solutionWord: string = '';
  protected solutionWord_fr: string = '';

  protected readonly lines = {
    rules: 'Find all the images featuring :',
    rules_fr: 'Trouvez toutes les images qui représentent :',
    submit: 'Verify my answer',
    submit_fr: 'Vérifier ma réponse',
  };

  private readonly keywords = [
    'cat',
    'squirrel',
    'dog',
    'rabbit',
    'mouse',
    'bird',
    'snake',
    'lizard',
    'ladybug',
    'coffee',
    'tea',
    'chocolate',
    'cereal',
    'popcorn',
    'water',
    'soda',
    'rocks',
    'waterfall',
    'bottle',
    'computer',
    'desk',
    'carpet',
    'shoe',
    'bag',
    'sock',
    'mountain',
    'sun',
    'stars',
    'river',
    'sea',
    'sand',
    'street',
    'tree',
    'flower',
    'bee',
    'planet',
    'fire',
    'duck',
    'poney',
  ];

  private readonly keywords_fr = [
    'chat',
    'écureuil',
    'chien',
    'lapin',
    'souris',
    'oiseau',
    'serpent',
    'lézard',
    'coccinelle',
    'café',
    'thé',
    'chocolat',
    'céréales',
    'popcorn',
    'eau',
    'soda',
    'roches',
    'cascade',
    'bouteille',
    'ordinateur',
    'bureau',
    'tapis',
    'chaussure',
    'sac',
    'chaussette',
    'montagne',
    'soleil',
    'étoiles',
    'rivière',
    'mer',
    'sable',
    'rue',
    'arbre',
    'fleur',
    'abeille',
    'planète',
    'feu',
    'canard',
    'poney',
  ];

  private readonly unsplashAccessKey = 'JoVpJNqs_f8e-zATvc4B9QJJ8N0O8h7VNHgpNRQeTDs';
  protected readonly images = signal<CaptchaImage[]>([]);
  protected readonly selectedIds = signal<ReadonlySet<string>>(new Set());
  protected readonly isLoading = signal(false);

  readonly stageId = input.required<number>();
  private readonly state = inject(GameState);

  ngOnInit(): void {
    const draft = this.state.getDraft<ImageDraft>(this.stageId());
    if (draft) {
      this.solutionWord = draft.solutionWord;
      this.solutionWord_fr = draft.solutionWord_fr;
      this.images.set(draft.images);
      this.selectedIds.set(new Set(draft.selectedIds));
    } else {
      this.generateImageGrid();
    }
  }

  private saveDraft(): void {
    const draft: ImageDraft = {
      solutionWord: this.solutionWord,
      solutionWord_fr: this.solutionWord_fr,
      images: this.images(),
      selectedIds: [...this.selectedIds()],
    };
    this.state.saveDraft(this.stageId(), draft);
  }

  private shuffle<T>(items: T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  private uniqueById(images: CaptchaImage[]): CaptchaImage[] {
    return [...new Map(images.map((image) => [image.id, image])).values()];
  }

  private generateImageGrid(): void {
    this.isLoading.set(true);
    this.selectedIds.set(new Set());

    const { en, fr } = this.getRandomWord();
    this.solutionWord = en;
    this.solutionWord_fr = fr;

    const solutionCount = 5 + Math.floor(Math.random() * (8 - 3 + 1));
    const decoyCount = 16 - solutionCount;

    const decoyWords = this.shuffle(
      this.keywords.filter((word) => word !== this.solutionWord),
    ).slice(0, 4);
    const perDecoyWord = Math.ceil(decoyCount / decoyWords.length);

    forkJoin([
      this.getImagesByKeyword(this.solutionWord, solutionCount),
      ...decoyWords.map((word) => this.getImagesByKeyword(word, perDecoyWord)),
    ]).subscribe(([solutionImages, ...decoyResults]) => {
      const decoys = this.shuffle(this.uniqueById(decoyResults.flat())).slice(0, decoyCount);
      const grid = this.shuffle([...this.uniqueById(solutionImages), ...decoys]);

      this.images.set(grid);
      this.isLoading.set(false);
    });

    this.saveDraft();
  }

  protected checkAnswer(): void {
    const solutionIds = this.images()
      .filter((image) => image.word === this.solutionWord)
      .map((image) => image.id);
    const selected = this.selectedIds();

    const allSolutionsSelected = solutionIds.every((id) => selected.has(id));
    const noWrongSelected = [...selected].every((id) => solutionIds.includes(id));

    if (allSolutionsSelected && noWrongSelected) {
      this.solved.emit({
        kind: 'images',
        images: this.images(),
        selectedIds: [...selected],
        solutionIds,
        solutionWord: this.solutionWord,
      });
    } else {
      alert("Vous n'avez pas la bonne réponse. Réessayez.");
    }
  }

  protected toggleImage(id: string): void {
    this.selectedIds.update((current) => {
      const next = new Set(current);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

    this.saveDraft();
  }

  private getRandomWord(): { en: string; fr: string } {
    const index = Math.floor(Math.random() * this.keywords.length);

    const keyword = this.keywords[index];
    const keyword_fr = this.keywords_fr[index];

    return { en: keyword, fr: keyword_fr };
  }

  private getImagesByKeyword(keyword: string, quantity: number): Observable<CaptchaImage[]> {
    const url = 'https://api.unsplash.com/search/photos';

    const params = new HttpParams().set('query', keyword).set('per_page', quantity.toString());

    return this.http
      .get<UnsplashSearchResponse>(url, {
        params,
        headers: {
          Authorization: `Client-ID ${this.unsplashAccessKey}`,
        },
      })
      .pipe(
        map((data) =>
          data.results.map((image) => ({
            id: image.id,
            url: image.urls.small,
            word: keyword,
          })),
        ),
        catchError((error) => {
          console.error('Error fetching images from Unsplash:', error);
          alert('Something went wrong getting the images from Unsplash. Please try again later.');
          return of([]);
        }),
      );
  }
}
