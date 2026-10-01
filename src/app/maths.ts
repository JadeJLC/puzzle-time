import { Component, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-maths',
  template: `<h3>{{ lines.rules }}</h3>

    <p>{{ calculation }}</p>

    <div class="player-answer">
      {{ lines.answer }}:
      <input
        type="text"
        [(ngModel)]="playerInput"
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

  protected calculation = '';
  private calcAnswer: number = 0;
  protected playerInput = '';

  protected readonly lines = {
    rules: 'Complete the operation without a calculator.',
    rules_fr: "Résolvez l'opération sans calculatrice.",
    answer: 'Your answer',
    answer_fr: 'Votre réponse ',
    submit: 'Verify my answer',
    submit_fr: 'Vérfier ma réponse',
  };

  protected checkAnswer(): void {
    if (parseInt(this.playerInput, 10) === this.calcAnswer) {
      alert('Félicitations, vous avez trouvé la bonne réponse');
    } else {
      alert("Vous n'avez pas la bonne réponse. Réessayez.");
    }
  }

  private getRandomOperator(): string {
    const index: number = Math.floor(Math.random() * 4);

    const operators = ['+', '-', '/', '*'];
    return operators[index];
  }

  ngOnInit(): void {
    this.writeCalculation();
  }

  private writeCalculation(): void {
    const operator = this.getRandomOperator();

    const max = operator == '/' || operator == '*' ? 15 : 80;
    const min = operator == '/' || operator == '*' ? 1 : 0;

    const first = Math.floor(Math.random() * max + min);
    const second = Math.floor(Math.random() * max + min);

    switch (operator) {
      case '/':
        this.calcAnswer = first / second;
        break;
      case '*':
        this.calcAnswer = first * second;
        break;
      case '+':
        this.calcAnswer = first + second;
        break;
      case '-':
        this.calcAnswer = first - second;
        break;
    }

    this.calculation = `${first} ${operator} ${second}`;
  }
}
