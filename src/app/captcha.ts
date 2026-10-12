import {
  Component,
  inject,
  computed,
  effect,
  signal,
  DestroyRef,
  afterNextRender,
} from '@angular/core';
import { Router } from '@angular/router';
import { GameState, GameStage } from './game-state';
import { Anagram } from './anagram';
import { MathGame } from './maths';
import { ImageFinder } from './image-finder';
import { Cypher } from './cypher';
import { StageResult } from './stage-result';

@Component({
  selector: 'app-captcha',
  template: `<main class="captcha">
    <section class="captcha-timeline">
      <h2>{{ timeline.title }}</h2>
      <div>
        @for (stage of this.gameStages(); track stage.id) {
          <article
            [class.finished]="stage.finished"
            [class.current]="stage.id === state.currentStage()"
            [class.locked]="!canRevisit(stage)"
            (click)="revisitStage(stage)"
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
      <h1>
        {{ timeline.stage }} {{ state.currentStage() }} : {{ currentType() }}
        @if (activeStage().length > 0) {
          <span class="stage-timer">{{ formatTime(elapsed()) }}</span>
        }
      </h1>

      @if (currentStageData()?.finished) {
        <div class="stage-recap">
          <p>{{ timeline.alreadyDone }}</p>

          @let summary = currentStageData()?.summary;

          @if (summary) {
            @if (summary.kind === 'text') {
              <p>{{ summary.text }}</p>
            } @else if (summary.kind === 'images') {
              <div class="image-grid">
                @for (image of summary.images; track image.id) {
                  <div
                    class="image-tile recap"
                    [class.selected]="summary.selectedIds.includes(image.id)"
                    [class.correct]="summary.solutionIds.includes(image.id)"
                  >
                    <span class="check">✔</span>
                    <img [src]="image.url" alt="" />
                  </div>
                }
              </div>
            }
          }

          <p>{{ timeline.finished }} {{ currentStageData()?.time }}s</p>
          <button (click)="resumeToCurrent()">
            {{ state.isGameCompleted() ? timeline.seeResults : timeline.resume }}
          </button>
        </div>
      }
      @for (stage of activeStage(); track stage.id) {
        @switch (stage.type) {
          @case ('Image finder') {
            <app-image-finder [stageId]="stage.id" (solved)="onStageSolved($event)" />
          }
          @case ('Math question') {
            <app-maths [stageId]="stage.id" (solved)="onStageSolved($event)" />
          }
          @case ('Cypher') {
            <app-cypher [stageId]="stage.id" (solved)="onStageSolved($event)" />
          }
          @case ('Anagram') {
            <app-anagram [stageId]="stage.id" (solved)="onStageSolved($event)" />
          }
        }
      }
    </section>
  </main>`,
  imports: [Anagram, MathGame, ImageFinder, Cypher],
})
export class Captcha {
  protected readonly state = inject(GameState);
  private readonly router = inject(Router);

  protected readonly puzzles = this.state.selectedPuzzles;
  protected gameStages = this.state.gameStages;

  protected readonly activeStage = computed(() => {
    const stage = this.currentStageData();
    return stage && !stage.finished ? [stage] : [];
  });

  protected readonly currentStageData = computed(() =>
    this.gameStages().find((s) => s.id === this.state.currentStage()),
  );
  protected readonly currentType = computed(() => this.currentStageData()?.type ?? '');

  protected timeline = {
    title: 'Challenge stages',
    title_fr: 'Niveaux du défi',
    finished: 'Finished in',
    finished_fr: 'Terminé en',
    current: 'Current stage',
    current_fr: 'Niveau actuel',
    stage: 'Stage',
    stage_fr: 'Niveau',
    alreadyDone: 'You already completed this stage.',
    alreadyDone_fr: 'Vous avez déjà terminé cette étape.',
    resume: 'Continue where you left off',
    resume_fr: "Reprendre là où je m'étais arrêté",
    seeResults: 'See my results',
    seeResults_fr: 'Voir le résultat',
  };

  private readonly destroyRef = inject(DestroyRef);
  private readonly now = signal(Date.now());

  protected readonly elapsed = computed(() => {
    const stage = this.currentStageData();
    if (!stage || stage.finished) return 0;
    return Math.max(0, Math.round((this.now() - this.state.getStartedAt(stage.id)) / 1000));
  });

  protected formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${String(secs).padStart(2, '0')}`;
  }

  constructor() {
    // Redémarre le chrono à chaque changement d'étape
    effect(() => {
      const stage = this.currentStageData();
      if (stage && !stage.finished) this.state.startStage(stage.id);
    });

    afterNextRender(() => {
      const timer = setInterval(() => this.now.set(Date.now()), 1000);
      this.destroyRef.onDestroy(() => clearInterval(timer));
    });
  }

  ngOnInit(): void {
    if (this.state.gameStages().length === 0) {
      this.router.navigate(['/']);
    }
  }

  protected onStageSolved(summary: StageResult): void {
    const stage = this.currentStageData();
    if (!stage) return;

    const elapsed = Math.round((Date.now() - this.state.getStartedAt(stage.id)) / 1000);
    this.state.completeStage(stage.id, elapsed, summary);

    const next = this.gameStages().find((s) => !s.finished);
    if (next) {
      this.state.goToStage(next.id);
    } else {
      this.router.navigate(['/result']);
    }
  }

  protected canRevisit(stage: GameStage): boolean {
    return stage.finished || stage.id === this.state.currentStage();
  }

  protected resumeToCurrent(): void {
    if (this.state.isGameCompleted()) {
      this.router.navigate(['/result']);
      return;
    }
    this.state.resumeStage();
  }

  protected revisitStage(stage: GameStage): void {
    if (!this.canRevisit(stage)) return;
    this.state.goToStage(stage.id);
  }
}
