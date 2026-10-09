import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { StageResult } from './stage-result';
import { GameState } from './game-state';

interface AnagramDraft {
  answer: string;
  shuffled: string;
  playerInput: string;
}

@Component({
  selector: 'app-anagram',
  template: `<h3>{{ lines.rules }}</h3>

    <p>{{ anagramWord() }}</p>

    <div class="player-answer">
      {{ lines.answer }}:
      <input
        type="text"
        [(ngModel)]="playerInput"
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
export class Anagram implements OnInit {
  private readonly http = inject(HttpClient);
  protected readonly solved = output<StageResult>();

  protected readonly anagramWord = signal<string | null>(null);
  private anagramAnswer = '';
  protected playerInput = '';

  protected readonly lines = {
    rules: 'Rearrange the letters to form a word.',
    rules_fr: 'Réorganisez les lettres pour former un mot.',
    answer: 'Your answer',
    answer_fr: 'Votre réponse ',
    submit: 'Verify my answer',
    submit_fr: 'Vérifier ma réponse',
  };

  readonly stageId = input.required<number>();
  private readonly state = inject(GameState);

  ngOnInit(): void {
    const draft = this.state.getDraft<AnagramDraft>(this.stageId());
    if (draft) {
      this.anagramAnswer = draft.answer;
      this.anagramWord.set(draft.shuffled);
      this.playerInput = draft.playerInput;
      return;
    }

    this.getRandomWord().subscribe({
      next: (word: string) => {
        this.anagramAnswer = word;
        this.anagramWord.set(this.suffleWord(word));
        this.saveDraft();
      },
      error: (err: Error) => console.error('Erreur lors de la récupération du mot', err),
    });
  }

  protected onInput(value: string): void {
    this.playerInput = value;
    this.saveDraft();
  }

  private saveDraft(): void {
    const draft: AnagramDraft = {
      answer: this.anagramAnswer,
      shuffled: this.anagramWord() ?? '',
      playerInput: this.playerInput,
    };
    this.state.saveDraft(this.stageId(), draft);
  }

  protected checkAnswer(): void {
    if (this.playerInput.toLocaleLowerCase() === this.anagramAnswer.toLocaleLowerCase()) {
      this.solved.emit({ kind: 'text', text: `Mot trouvé : ${this.anagramAnswer}` });
    } else {
      alert("Vous n'avez pas la bonne réponse. Réessayez.");
    }
  }

  private suffleWord(word: string) {
    const letters = word.split('');
    let result = word;

    while (result === word && new Set(letters).size > 1) {
      for (let i = letters.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [letters[i], letters[j]] = [letters[j], letters[i]];
      }
      result = letters.join('');
    }
    return result;
  }

  protected getRandomWord(): Observable<string> {
    const url = `https://random-word-api.herokuapp.com/word?diff=1&length=7`;
    const url_fr = `${url}&lang=fr`;

    return this.http.get<string[]>(url).pipe(map((words) => words[0]));
  }
}
