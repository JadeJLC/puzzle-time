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

const PUZZLES_KEY = 'angulit-selected-puzzles';
const STAGES_KEY = 'angulit-stages';
const CURRENT_STAGE_KEY = 'angulit-current-stage';
const STAGE_COUNT = 4;

@Injectable({ providedIn: 'root' })
export class GameState {
  private readonly _selectedPuzzles = signal<Puzzle[]>(this.load(PUZZLES_KEY, []));
  private readonly _gameStages = signal<GameStage[]>(this.load(STAGES_KEY, []));
  private readonly _currentStage = signal<number>(this.load(CURRENT_STAGE_KEY, 1));

  readonly selectedPuzzles = this._selectedPuzzles.asReadonly();
  readonly gameStages = this._gameStages.asReadonly();
  readonly currentStage = this._currentStage.asReadonly();

  readonly isGameCompleted = computed(
    () => this._gameStages().length > 0 && this._gameStages().every((s) => s.finished),
  );

  setSelectedPuzzles(puzzles: Puzzle[]): void {
    this._selectedPuzzles.set(puzzles);
    this._gameStages.set(this.createStageList(puzzles));
    this._currentStage.set(1);
    this.saveAll();
  }

  completeStage(id: number, time: number, summary: StageResult): void {
    this._gameStages.update((stages) =>
      stages.map((s) => (s.id === id ? { ...s, finished: true, time, summary } : s)),
    );
    this.saveAll();
  }

  goToStage(id: number): void {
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
    localStorage.setItem(PUZZLES_KEY, JSON.stringify(this._selectedPuzzles()));
    localStorage.setItem(STAGES_KEY, JSON.stringify(this._gameStages()));
    localStorage.setItem(CURRENT_STAGE_KEY, JSON.stringify(this._currentStage()));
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
