import { Component, OnInit, inject, input, output, signal, DestroyRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { StageResult } from './stage-result';
import { GameState } from './game-state';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
        [formControl]="answer"
        [placeholder]="lines.answer"
        (keydown.enter)="checkAnswer()"
      />
      <button (click)="checkAnswer()" [disabled]="answer.invalid">
        {{ lines.submit }}
      </button>
    </div>`,
  imports: [ReactiveFormsModule],
})
export class Anagram implements OnInit {
  private readonly http = inject(HttpClient);
  protected readonly solved = output<StageResult>();

  protected readonly anagramWord = signal<string | null>(null);
  private anagramAnswer = '';
  protected readonly answer = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(7)],
  });

  protected readonly lines = {
    rules: 'Rearrange the letters to form a word.',
    rules_fr: 'Réorganisez les lettres pour former un mot.',
    answer: 'Your answer',
    answer_fr: 'Votre réponse ',
    submit: 'Send my answer',
    submit_fr: 'Valider ma réponse',
  };

  readonly stageId = input.required<number>();
  private readonly state = inject(GameState);

  private readonly destroyRef = inject(DestroyRef);

  ngOnInit(): void {
    this.answer.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.saveDraft());

    const draft = this.state.getDraft<AnagramDraft>(this.stageId());
    if (draft) {
      this.anagramAnswer = draft.answer;
      this.anagramWord.set(draft.shuffled);
      this.answer.setValue(draft.playerInput, { emitEvent: false });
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

  private saveDraft(): void {
    const draft: AnagramDraft = {
      answer: this.anagramAnswer,
      shuffled: this.anagramWord() ?? '',
      playerInput: this.answer.value,
    };
    this.state.saveDraft(this.stageId(), draft);
  }

  protected checkAnswer(): void {
    if (this.answer.invalid) return;
    if (this.answer.value.trim().toLocaleLowerCase() === this.anagramAnswer.toLocaleLowerCase()) {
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
