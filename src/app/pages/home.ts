import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { QuizMode } from '../data/questions';
import { I18n } from '../i18n/i18n';
import { Text } from '../i18n/text';
import { SEQUENCE } from '../data/sequence';
import { QUESTIONS_PER_GAME } from '../quiz/game';
import { MODE_LABELS } from '../quiz/mode-labels';
import { QuizStore } from '../quiz/quiz-store';

interface ModeCard {
  mode: QuizMode;
  description: Text;
}

const M = {
  eyebrow: { ja: 'Anthropic数列カルトクイズ', en: 'Anthropic Sequence trivia' },
  heading: { ja: '次の項は、いくつ？', en: 'What comes next?' },
  sequence: { ja: 'Anthropic数列', en: 'The Anthropic Sequence' },
  best: { ja: '自己ベスト', en: 'Best' },
} as const;

@Component({
  selector: 'app-home',
  template: `
    <section class="hero">
      <p class="eyebrow">{{ i18n.t(m.eyebrow) }}</p>
      <h1>{{ i18n.t(m.heading) }}</h1>
      <ol class="sequence" [attr.aria-label]="i18n.t(m.sequence)">
        @for (item of sequence; track item.term; let i = $index) {
          <li [style.animation-delay.ms]="i * 90">{{ item.term }}</li>
        }
        <li class="next" [style.animation-delay.ms]="sequence.length * 90">?</li>
      </ol>
    </section>

    <section class="modes">
      @for (card of cards; track card.mode) {
        <button type="button" class="mode" (click)="start(card.mode)">
          <span class="mode-name">{{ i18n.t(labels[card.mode]) }}</span>
          <span class="mode-desc">{{ i18n.t(card.description) }}</span>
          @let b = best(card.mode);
          @if (b !== null) {
            <span class="best">{{ i18n.t(m.best) }} {{ b }} / {{ perGame }}</span>
          }
        </button>
      }
    </section>
  `,
  styleUrl: './home.css',
})
export class HomePage {
  readonly i18n = inject(I18n);
  readonly store = inject(QuizStore);
  readonly router = inject(Router);

  readonly m = M;
  readonly sequence = SEQUENCE;
  readonly labels = MODE_LABELS;
  readonly perGame = QUESTIONS_PER_GAME;
  readonly cards: ModeCard[] = [
    {
      mode: 'ui',
      description: {
        ja: 'モデルの表示名・公開順・claude.ai での挙動',
        en: 'Model names, release order and behavior on claude.ai',
      },
    },
    {
      mode: 'api',
      description: {
        ja: 'モデル ID・命名規則・Bedrock / Google Cloud の ID',
        en: 'Model IDs, naming rules and Bedrock / Google Cloud IDs',
      },
    },
  ];

  best(mode: QuizMode): number | null {
    return this.store.best(mode);
  }

  start(mode: QuizMode): void {
    this.store.start(mode);
    void this.router.navigate(['/quiz']);
  }
}
