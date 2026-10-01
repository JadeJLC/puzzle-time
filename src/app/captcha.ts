import { Component, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { GameState } from './game-state';
import { Anagram } from './anagram';
import { MathGame } from './maths';

// Interface for the structured result returned by the method
export interface CaptchaImage {
  id: string;
  url: string;
  word: string;
}

// Interface representing the Unsplash API search response shape
interface UnsplashSearchResponse {
  results: Array<{
    id: string;
    urls: {
      small: string;
    };
  }>;
}

@Component({
  selector: 'app-captcha',
  template: `<main class="captcha">
    <section class="captcha-timeline">
      <h2>{{ timeline.title }}</h2>
      <div>
        @for (stage of this.gameStages(); track stage) {
          <article
            [class.finished]="stage.finished"
            [class.current]="stage.id === state.currentStage()"
          >
            @if (stage.finished) {
              <i>{{ timeline.finished }} {{ stage.time }}s</i>
            } @else if (stage.id === state.currentStage()) {
              <i>{{ timeline.current }}</i>
            }
            <span>{{ stage.id }}</span>
            <p>
              {{ stage.type }}
            </p>
          </article>
        }
      </div>
    </section>
    <section class="puzzle-zone">
      <h1>{{ timeline.stage }} {{ state.currentStage() }} : {{ timeline.now_playing }}</h1>
      <app-maths />
    </section>
  </main>`,
  imports: [Anagram, MathGame],
})
export class Captcha {
  protected readonly state = inject(GameState);
  protected readonly puzzles = this.state.selectedPuzzles;
  protected gameStages = this.state.gameStages;

  protected timeline = {
    title: 'Challenge stages',
    title_fr: 'Niveaux du défi',
    finished: 'Finished in',
    finished_fr: 'Terminé en',
    current: 'Current stage',
    current_fr: 'Niveau actuel',
    stage: 'Stage',
    stage_fr: 'Niveau',
    now_playing: 'Math question',
  };

  private readonly http = inject(HttpClient);
  private readonly unsplashAccessKey = 'JoVpJNqs_f8e-zATvc4B9QJJ8N0O8h7VNHgpNRQeTDs';

  protected readonly keywords = [
    'cat',
    'squirrel',
    'dog',
    'rabbit',
    'mouse',
    'ferret',
    'bird',
    'snake',
    'lizard',
    'ladybug',
    'coffee',
    'tea',
    'sugar',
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
    'shirt',
    'mountain',
    'sun',
    'stars',
    'river',
    'sea',
    'sand',
    'building',
    'street',
    'tree',
    'flower',
    'bee',
    'planet',
    'fire',
    'duck',
    'poney',
  ];

  protected getRandomKeyword(): string {
    const index: number = Math.floor(Math.random() * this.keywords.length);

    return this.keywords[index];
  }

  protected getImagesByKeyword(keyword: string, quantity: number): Observable<CaptchaImage[]> {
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
