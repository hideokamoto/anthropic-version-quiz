import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { I18n } from '../i18n/i18n';
import { Text } from '../i18n/text';
import { MODE_LABELS } from '../quiz/mode-labels';
import { QuizStore } from '../quiz/quiz-store';
import { LinkList } from '../shared/link-list';

const M = {
  choices: { ja: '選択肢', en: 'Choices' },
  correct: { ja: '正解！', en: 'Correct!' },
  docs: { ja: 'このバージョンの公式ドキュメント', en: 'Official docs for this version' },
  sources: { ja: '答えの根拠', en: 'Where the answer comes from' },
  result: { ja: '結果を見る', en: 'See results' },
  next: { ja: '次の問題へ', en: 'Next question' },
} as const;

function scrollToTop(): void {
  window.scrollTo({ top: 0 });
}

@Component({
  selector: 'app-quiz',
  imports: [LinkList],
  template: `
    @if (store.current(); as q) {
      <p class="progress">
        {{ i18n.t(labels[store.mode()!]) }} ・ {{ store.index() + 1 }} /
        {{ store.questions().length }}
      </p>
      <h2>{{ i18n.t(q.source.question) }}</h2>

      <div class="choices" role="group" [attr.aria-label]="i18n.t(m.choices)">
        @for (choice of q.choices; track $index; let i = $index) {
          <button
            type="button"
            class="choice"
            [class.correct]="answered() && i === q.answerIndex"
            [class.wrong]="answered() && i === store.currentAnswer() && i !== q.answerIndex"
            [disabled]="answered()"
            (click)="store.answer(i)"
          >
            <span class="letter">{{ letters[i] }}</span>
            <span>{{ i18n.t(choice) }}</span>
          </button>
        }
      </div>

      @if (answered()) {
        <section class="feedback" aria-live="polite">
          <p class="verdict" [class.ok]="isCorrect()">
            {{ isCorrect() ? i18n.t(m.correct) : wrongVerdict(q.choices[q.answerIndex]) }}
          </p>
          <p>{{ i18n.t(q.source.explanation) }}</p>
          <app-link-list [heading]="i18n.t(m.docs)" [links]="q.source.docs" />
          <app-link-list [heading]="i18n.t(m.sources)" [links]="q.source.sources" />
          <button type="button" class="primary" (click)="next()">
            {{ i18n.t(isLast() ? m.result : m.next) }}
          </button>
        </section>
      }
    }
  `,
  styleUrl: './quiz.css',
})
export class QuizPage implements OnInit {
  readonly i18n = inject(I18n);
  readonly store = inject(QuizStore);
  readonly router = inject(Router);

  readonly m = M;
  readonly labels = MODE_LABELS;
  readonly letters = ['A', 'B', 'C', 'D'];

  ngOnInit(): void {
    if (!this.store.current()) void this.router.navigate(['/']);
  }

  answered(): boolean {
    return this.store.currentAnswer() !== null;
  }

  isCorrect(): boolean {
    return this.store.currentAnswer() === this.store.current()?.answerIndex;
  }

  wrongVerdict(answer: Text): string {
    const a = this.i18n.t(answer);
    return this.i18n.lang() === 'ja' ? `不正解… 正解は「${a}」` : `Wrong… The answer is: ${a}`;
  }

  isLast(): boolean {
    return this.store.index() === this.store.questions().length - 1;
  }

  next(): void {
    return this.store.next() ? scrollToTop() : this.showResult();
  }

  showResult(): void {
    void this.router.navigate(['/result']);
  }
}
