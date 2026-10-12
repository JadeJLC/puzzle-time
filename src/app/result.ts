import { Component, inject, OnInit } from '@angular/core';
import { GameState } from './game-state';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-result',
  template: `<main class="result">
    <section class="result-zone">
      <h1>{{ lines.title }}</h1>
      <h3>{{ lines.subtitle }}</h3>

      @if (newRecord) {
        <div class="new-record">{{ lines.newRecord }}</div>
      }

      @if (previousBest !== null) {
        <div class="result-score best">
          {{ newRecord ? lines.previous : lines.bestScore }}
          {{ convertScore(previousBest) }}
        </div>
      }

      <div class="result-score">
        <h2>
          {{ lines.currentScore }} <strong>{{ convertScore(currentScore) }}</strong>
        </h2>

        <div class="result-details">
          @for (stage of state.gameStages(); track stage.id) {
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
        </div>
      </div>

      <button type="button">
        <a routerLink="/">{{ lines.retry }}</a>
      </button>
    </section>
  </main>`,
  imports: [RouterLink],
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
  };

  protected readonly state = inject(GameState);

  protected currentScore = 0;
  protected previousBest: number | null = null;
  protected newRecord = false;

  ngOnInit(): void {
    this.compareRecord();
  }

  protected convertScore(score: number): string {
    const minutes = Math.floor(score / 60);
    const seconds = score % 60;
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  }

  private readRecord() {
    const stored = localStorage.getItem('angular-record');
    const record = stored ? JSON.parse(stored) : null;
    return Number.isFinite(record?.seconds) ? record : null;
  }

  private compareRecord(): void {
    const stages = this.state.gameStages();
    this.currentScore = stages.reduce((total, s) => total + (Number(s.time) || 0), 0);
    const gameId = JSON.stringify(stages.map((s) => [s.type, s.time]));

    const record = this.readRecord();

    // Rechargement de la page : cette partie est déjà enregistrée
    if (record?.gameId === gameId) {
      this.newRecord = true;
      this.previousBest = record.previousSeconds ?? null;
      return;
    }

    this.previousBest = record?.seconds ?? null;

    if (record === null || this.currentScore < record.seconds) {
      this.newRecord = true;
      const result = {
        gameId,
        seconds: this.currentScore,
        previousSeconds: this.previousBest,
        timestamp: Date.now(),
        types: [...new Set(stages.map((s) => s.type))],
      };
      localStorage.setItem('angular-record', JSON.stringify(result));
    }
  }
}
