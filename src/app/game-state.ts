import { Injectable, signal, computed } from '@angular/core';
import { StageResult } from './stage-result';

export interface Puzzle {
  name: string;
  name_fr: string;
  active: boolean;
}

export interface GameStage {
  id: number;
  type: string;
  finished: boolean;
  time: number;
  summary: StageResult | null;
}

const STAGE_COUNT = 4;

@Injectable({ providedIn: 'root' })
export class GameState {
  private readonly _selectedPuzzles = signal<Puzzle[]>(this.load('angulit-selected-puzzles', []));
  private readonly _gameStages = signal<GameStage[]>(this.load('angulit-stages', []));
  private readonly _currentStage = signal<number>(this.load('angulit-current-stage', 1));

  readonly selectedPuzzles = this._selectedPuzzles.asReadonly();
  readonly gameStages = this._gameStages.asReadonly();
  readonly currentStage = this._currentStage.asReadonly();

  readonly isGameCompleted = computed(
    () => this._gameStages().length > 0 && this._gameStages().every((s) => s.finished),
  );

  private drafts: Record<number, unknown> = this.load('angulit-drafts', {});

  private startedAt: Record<number, number> = this.load('angulit-started-at', {});
  private pausedAt: Record<number, number> = this.load('angulit-paused-at', {});

  startStage(stageId: number): void {
    const paused = this.pausedAt[stageId];

    if (!this.startedAt[stageId]) {
      // première fois que l'étape devient active
      this.startedAt = { ...this.startedAt, [stageId]: Date.now() };
    } else if (paused) {
      // reprise : on décale le départ de la durée de la pause
      this.startedAt = {
        ...this.startedAt,
        [stageId]: this.startedAt[stageId] + (Date.now() - paused),
      };
      const { [stageId]: _removed, ...rest } = this.pausedAt;
      this.pausedAt = rest;
    } else {
      return;
    }
    this.saveTimers();
  }

  private saveTimers(): void {
    localStorage.setItem('angulit-started-at', JSON.stringify(this.startedAt));
    localStorage.setItem('angulit-paused-at', JSON.stringify(this.pausedAt));
  }

  getStartedAt(stageId: number): number {
    return this.startedAt[stageId] ?? Date.now();
  }

  getDraft<T>(stageId: number): T | null {
    return (this.drafts[stageId] as T | undefined) ?? null;
  }

  saveDraft(stageId: number, data: unknown): void {
    this.drafts = { ...this.drafts, [stageId]: data };
    localStorage.setItem('angulit-drafts', JSON.stringify(this.drafts));
  }

  reset(): void {
    this._selectedPuzzles.set([]);
    this._gameStages.set([]);
    this._currentStage.set(1);

    this.drafts = {};
    this.startedAt = {};
    this.pausedAt = {};

    localStorage.removeItem('angulit-selected-puzzles');
    localStorage.removeItem('angulit-stages');
    localStorage.removeItem('angulit-current-stage');
    localStorage.removeItem('angulit-drafts');
  }

  setSelectedPuzzles(puzzles: Puzzle[]): void {
    this.drafts = {};
    this.startedAt = {};
    this.pausedAt = {};

    this._selectedPuzzles.set(puzzles);
    this._gameStages.set(this.createStageList(puzzles));
    this._currentStage.set(1);
    this.saveAll();
  }

  completeStage(id: number, time: number, summary: StageResult): void {
    const { [id]: _removed, ...rest } = this.drafts;
    this.drafts = rest;
    this._gameStages.update((stages) =>
      stages.map((s) => (s.id === id ? { ...s, finished: true, time, summary } : s)),
    );
    this.saveAll();
  }

  goToStage(id: number): void {
    // l'étape active est la première non terminée
    const active = this._gameStages().find((s) => !s.finished);

    // on quitte l'étape active pour une autre : on met son chrono en pause
    if (active && id !== active.id && !this.pausedAt[active.id]) {
      this.pausedAt = { ...this.pausedAt, [active.id]: Date.now() };
    }

    this._currentStage.set(id);
    this.saveAll();
  }

  private createStageList(puzzles: Puzzle[]): GameStage[] {
    if (puzzles.length === 0) return [];

    // Répartition en boucle : garantit que chaque puzzle choisi apparaît au moins une fois
    const types = Array.from(
      { length: STAGE_COUNT },
      (_, index) => puzzles[index % puzzles.length].name,
    );

    return this.shuffle(types).map((type, index) => ({
      id: index + 1,
      type,
      finished: false,
      time: 0,
      summary: null,
    }));
  }

  // Mélange de Fisher-Yates : renvoie une copie mélangée, sans toucher l'original
  private shuffle<T>(items: T[]): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  private saveAll(): void {
    localStorage.setItem('angulit-drafts', JSON.stringify(this.drafts));
    localStorage.setItem('angulit-selected-puzzles', JSON.stringify(this._selectedPuzzles()));
    localStorage.setItem('angulit-stages', JSON.stringify(this._gameStages()));
    localStorage.setItem('angulit-current-stage', JSON.stringify(this._currentStage()));

    this.saveTimers();
  }

  private load<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  resumeStage(): void {
    const stages = this._gameStages();
    const next = stages.find((s) => !s.finished);

    this._currentStage.set(next ? next.id : (stages.at(-1)?.id ?? 1));
    this.saveAll();
  }
}
