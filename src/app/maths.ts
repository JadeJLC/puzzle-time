import { Component, OnInit, inject, output, input } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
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
        [formControl]="answer"
        [placeholder]="lines.answer"
        (keydown.enter)="checkAnswer()"
      />
      <button (click)="checkAnswer()" [disabled]="answer.invalid">{{ lines.submit }}</button>
    </div>`,
  imports: [ReactiveFormsModule],
})
export class MathGame implements OnInit {
  protected readonly solved = output<StageResult>();

  protected calculation = '';
  private calcAnswer: number = 0;
  protected readonly answer = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.pattern(/^-?\d+$/)],
  });

  protected readonly lines = {
    rules: 'Complete the operation without a calculator.',
    rules_fr: "Résolvez l'opération sans calculatrice.",
    answer: 'Your answer',
    answer_fr: 'Votre réponse ',
    submit: 'Send my answer',
    submit_fr: 'Valider ma réponse',
  };

  protected checkAnswer(): void {
    if (this.answer.invalid) return;
    if (Number(this.answer.value) === this.calcAnswer) {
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
      this.answer.setValue(draft.playerInput);
    } else {
      this.writeCalculation();
      this.saveDraft();
    }

    this.answer.valueChanges.subscribe(() => this.saveDraft());
  }

  private saveDraft(): void {
    const draft: MathDraft = {
      calculation: this.calculation,
      answer: this.calcAnswer,
      playerInput: this.answer.value,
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
