import { Component, inject, OnInit } from '@angular/core';
import { GameState, GameStage } from './game-state';
import { RouterLink } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';

interface SavedRecord {
  seconds: number;
  date: string;
  date_fr: string;
  details: string;
  details_fr: string;
  stages: GameStage[];
}

@Component({
  selector: 'app-result',
  template: `<ng-template #stageList let-stages>
      @for (stage of stages; track stage.id) {
        <article>
          <h4>{{ lines.stage }} {{ stage.id }} : {{ stage.type }}</h4>

          @let summary = stage.summary;
          @if (summary) {
            @if (summary.kind === 'text') {
              <p>{{ summary.text }}</p>
            } @else {
              <p>{{ summary.solutionWord }}</p>
            }
          }
          <div>{{ lines.solved }} {{ convertScore(stage.time) }}</div>
        </article>
      }
    </ng-template>
    <main class="result">
      <section class="result-zone">
        <h1>{{ lines.title }}</h1>
        <h3>{{ lines.subtitle }}</h3>

        @if (newRecord) {
          <div class="new-record">{{ lines.newRecord }}</div>
        }

        @if (previousBest !== null && previousBest > 0) {
          <div class="result-score best">
            <h2>
              {{ newRecord ? lines.previous : lines.bestScore }}
              <strong>{{ convertScore(previousBest) }}</strong>
            </h2>

            @if (bestRecord) {
              <div class="result-details">
                <ng-container
                  *ngTemplateOutlet="stageList; context: { $implicit: bestRecord.stages }"
                />
              </div>
            }
          </div>
        }

        <span class="sep"></span>

        <div class="result-score">
          <h2>
            {{ lines.currentScore }} <strong>{{ convertScore(currentScore) }}</strong>
          </h2>

          <div class="result-details">
            <ng-container
              *ngTemplateOutlet="stageList; context: { $implicit: state.gameStages() }"
            />
          </div>
        </div>

        <div class="result-btns">
          <button type="button" routerLink="/captcha">{{ lines.back }}</button>

          <button type="button" routerLink="/" (click)="reset()">{{ lines.retry }}</button>
        </div>
      </section>
    </main>`,
  imports: [RouterLink, NgTemplateOutlet],
})
export class Result implements OnInit {
  protected readonly lines = {
    title: 'Game results',
    title_fr: 'Résultat de la partie',
    subtitle: 'How well did you do?',
    subtitle_fr: 'Vous pensez avoir bien réussi ?',
    newRecord: 'You got a new record!',
    newRecord_fr: 'Nouveau record !',
    bestScore: 'Best score:',
    bestScore_fr: 'Meilleur score :',
    currentScore: 'Current game total score:',
    currentScore_fr: 'Score total de la partie',
    previous: 'Previous best score:',
    previous_fr: 'Meilleur score précédent :',
    retry: 'Start another game',
    retry_fr: 'Commencer une nouvelle partie',
    solved: 'Solved in',
    solved_fr: 'Résolu en',
    stage: 'Stage',
    stage_fr: 'Niveau',
    back: 'Back to stages review',
    back_fr: 'Retour aux résultats des niveaux',
  };

  protected readonly state = inject(GameState);

  protected currentScore = 0;
  protected previousBest: number | null = null;
  protected newRecord = false;
  protected bestRecord: SavedRecord | null = null;

  ngOnInit(): void {
    this.compareRecord();
  }

  protected convertScore(score: number): string {
    const minutes = Math.floor(score / 60);
    const seconds = score % 60;
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  }

  reset(): void {
    this.state.reset();
  }

  protected compareRecord(): void {
    const stages = this.state.gameStages();
    this.currentScore = stages.reduce((total, stage) => total + stage.time, 0);
    const gameId = JSON.stringify(stages.map((s) => [s.type, s.time]));

    const lastGame = localStorage.getItem('angular-record-game');
    const saved = lastGame ? JSON.parse(lastGame) : null;

    if (saved?.gameId === gameId) {
      this.newRecord = true;
      this.bestRecord = saved.previousRecord;
      this.previousBest = saved.previousRecord?.seconds ?? 0;
      return;
    }

    const stored = localStorage.getItem('angular-record');
    this.bestRecord = stored ? JSON.parse(stored) : null;
    this.previousBest = this.bestRecord ? this.bestRecord.seconds : 0;

    if (this.previousBest == 0 || this.currentScore < Number(this.previousBest)) {
      this.newRecord = true;

      const types = [...new Set(stages.map((s) => s.type))].join(', ');
      const now = new Date();

      localStorage.setItem(
        'angular-record',
        JSON.stringify({
          seconds: this.currentScore,
          date: now.toLocaleDateString('en-US'),
          date_fr: now.toLocaleDateString('fr-FR'),
          details: `Puzzle types: ${types}`,
          details_fr: `Types de puzzle : ${types}`,
          stages,
        }),
      );
      localStorage.setItem(
        'angular-record-game',
        JSON.stringify({ gameId, previousRecord: this.bestRecord }),
      );
    }
  }
}
