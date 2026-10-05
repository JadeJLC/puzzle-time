import { Component, inject } from '@angular/core';
import { GameState } from './game-state';
import { Anagram } from './anagram';
import { MathGame } from './maths';
import { ImageFinder } from './image-finder';
import { Cypher } from './cypher';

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
      <app-cypher />
    </section>
  </main>`,
  imports: [Anagram, MathGame, ImageFinder, Cypher],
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
    now_playing: 'Image finder',
  };
}
