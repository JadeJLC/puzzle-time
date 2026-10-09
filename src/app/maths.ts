import { Component, OnInit, inject, output, input } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { StageResult } from './stage-result';
import { GameState } from './game-state';

interface MathDraft {
  calculation: string;
  answer: number;
  playerInput: string;
}

@Component({
  selector: 'app-maths',
  template: `<h3>{{ lines.rules }}</h3>

    <p>{{ calculation }}</p>

    <div class="player-answer">
      {{ lines.answer }}:
      <input
        type="text"
        [ngModel]="playerInput"
        (ngModelChange)="onInput($event)"
        (change)="checkAnswer()"
        [placeholder]="lines.answer"
      />

      <button (click)="checkAnswer()">
        {{ lines.submit }}
      </button>
    </div>`,
  imports: [FormsModule],
})
export class MathGame implements OnInit {
  private readonly http = inject(HttpClient);
  protected readonly solved = output<StageResult>();

  protected calculation = '';
  private calcAnswer: number = 0;
  protected playerInput = '';

  protected readonly lines = {
    rules: 'Complete the operation without a calculator.',
    rules_fr: "Résolvez l'opération sans calculatrice.",
    answer: 'Your answer',
    answer_fr: 'Votre réponse ',
    submit: 'Verify my answer',
    submit_fr: 'Vérifier ma réponse',
  };

  protected checkAnswer(): void {
    if (parseInt(this.playerInput, 10) === this.calcAnswer) {
      this.solved.emit({ kind: 'text', text: `${this.calculation} = ${this.calcAnswer}` });
    } else {
      alert("Vous n'avez pas la bonne réponse. Réessayez.");
    }
  }

  private getRandomOperator(): string {
    const index: number = Math.floor(Math.random() * 3);

    const operators = ['+', '-', '*'];
    return operators[index];
  }

  readonly stageId = input.required<number>();
  private readonly state = inject(GameState);

  ngOnInit(): void {
    const draft = this.state.getDraft<MathDraft>(this.stageId());
    if (draft) {
      this.calculation = draft.calculation;
      this.calcAnswer = draft.answer;
      this.playerInput = draft.playerInput;
    } else {
      this.writeCalculation();
      this.saveDraft();
    }
  }

  protected onInput(value: string): void {
    this.playerInput = value;
    this.saveDraft();
  }

  private saveDraft(): void {
    const draft: MathDraft = {
      calculation: this.calculation,
      answer: this.calcAnswer,
      playerInput: this.playerInput,
    };
    this.state.saveDraft(this.stageId(), draft);
  }

  private writeCalculation(): void {
    const operator = this.getRandomOperator();

    const max = operator == '*' ? 15 : 80;
    const min = 1;

    let first = Math.floor(Math.random() * max + min);
    let second = Math.floor(Math.random() * max + min);

    switch (operator) {
      case '*':
        this.calcAnswer = first * second;
        break;
      case '+':
        this.calcAnswer = first + second;
        break;
      case '-':
        if (first < second) {
          const save = second;
          second = first;
          first = save;
        }
        this.calcAnswer = first - second;
        break;
    }

    this.calculation = `${first} ${operator} ${second}`;
  }
}
