import { Component, computed, inject, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { I18n } from '../i18n/i18n';
import { Lang, Text } from '../i18n/text';
import { APP_NAME } from '../i18n/app-name';
import { rankFor } from '../quiz/game';
import { MODE_LABELS } from '../quiz/mode-labels';
import { QuizMode } from '../data/questions';
import { QuizStore } from '../quiz/quiz-store';
import { LinkList } from '../shared/link-list';

const APP_URL = 'https://hideokamoto.github.io/anthropic-version-quiz/';

const M = {
  rank: { ja: '称号：', en: 'Title: ' },
  share: { ja: 'X でシェア', en: 'Share on X' },
  retry: { ja: 'もう一度（同じモード）', en: 'Play again (same mode)' },
  modes: { ja: 'モード選択へ', en: 'Choose a mode' },
  review: { ja: 'ふりかえり', en: 'Review' },
  answer: { ja: '正解：', en: 'Answer: ' },
  docs: { ja: 'このバージョンの公式ドキュメント', en: 'Official docs for this version' },
} as const;

interface ShareContent {
  name: string;
  label: string;
  score: string;
  rank: string;
}

const SHARE_TEXT: Record<Lang, (c: ShareContent) => string> = {
  ja: (c) => `${c.name}（${c.label}）で ${c.score} 問正解！称号「${c.rank}」 #Anthropic数列`,
  en: (c) => `I scored ${c.score} on the ${c.name} (${c.label})! Title: “${c.rank}” #Anthropic数列`,
};

function appUrlFor(lang: Lang): string {
  // 英語で遊んだ人のシェアは、開いた人にも英語で見せる
  return lang === 'ja' ? APP_URL : `${APP_URL}?lang=${lang}`;
}

function tweetUrl(text: string, url: string): string {
  const params = new URLSearchParams({ text, url });
  return `https://twitter.com/intent/tweet?${params.toString()}`;
}

@Component({
  selector: 'app-result',
  imports: [RouterLink, LinkList],
  template: `
    @if (store.finished()) {
      <section class="summary">
        <p class="mode">{{ i18n.t(labels[store.mode()!]) }}</p>
        <p class="score">
          {{ store.score() }} <small>/ {{ total() }}</small>
        </p>
        <p class="rank">{{ i18n.t(m.rank) }}{{ i18n.t(rank()) }}</p>
        <div class="actions">
          <a class="primary" [href]="shareUrl()" target="_blank" rel="noopener noreferrer">{{
            i18n.t(m.share)
          }}</a>
          <button type="button" (click)="retry()">{{ i18n.t(m.retry) }}</button>
          <a routerLink="/">{{ i18n.t(m.modes) }}</a>
        </div>
      </section>

      <h2>{{ i18n.t(m.review) }}</h2>
      <ol class="review">
        @for (q of store.questions(); track q.source.id; let i = $index) {
          <li [class.ok]="store.answers()[i] === q.answerIndex">
            <p class="q">{{ i18n.t(q.source.question) }}</p>
            <p>
              {{ i18n.t(m.answer) }}<strong>{{ i18n.t(q.choices[q.answerIndex]) }}</strong>
              @if (store.answers()[i] !== q.answerIndex) {
                <span class="yours">{{ yourAnswer(q.choices[store.answers()[i]!]) }}</span>
              }
            </p>
            <p class="explain">{{ i18n.t(q.source.explanation) }}</p>
            <app-link-list [heading]="i18n.t(m.docs)" [links]="q.source.docs" />
          </li>
        }
      </ol>
    }
  `,
  styleUrl: './result.css',
})
export class ResultPage implements OnInit {
  readonly i18n = inject(I18n);
  readonly store = inject(QuizStore);
  readonly router = inject(Router);

  readonly m = M;
  readonly labels = MODE_LABELS;
  readonly total = computed(() => this.store.questions().length);
  readonly rank = computed(() => rankFor(this.store.score(), this.total()));
  readonly shareUrl = computed(() => tweetUrl(this.shareText(), appUrlFor(this.i18n.lang())));

  ngOnInit(): void {
    if (!this.store.finished()) void this.router.navigate(['/']);
  }

  yourAnswer(choice: Text): string {
    const a = this.i18n.t(choice);
    return this.i18n.lang() === 'ja' ? `（あなたの回答：${a}）` : ` (your answer: ${a})`;
  }

  shareText(): string {
    return SHARE_TEXT[this.i18n.lang()]({
      name: this.i18n.t(APP_NAME),
      label: this.modeLabel(),
      score: `${this.store.score()}/${this.total()}`,
      rank: this.i18n.t(this.rank()),
    });
  }

  modeLabel(): string {
    const mode = this.store.mode();
    return mode ? this.i18n.t(MODE_LABELS[mode]) : '';
  }

  retry(): void {
    this.restartIn(this.store.mode());
  }

  restartIn(mode: QuizMode | null): void {
    if (mode) this.restart(mode);
  }

  restart(mode: QuizMode): void {
    this.store.start(mode);
    void this.router.navigate(['/quiz']);
  }
}
