import { computed, Service, signal } from '@angular/core';
import { QuizMode, questionsFor } from '../data/questions';
import { countCorrect, pickQuestions, PlayableQuestion } from './game';

const BEST_KEY = (mode: QuizMode) => `anthropic-version-quiz:best:${mode}`;

function parseBest(raw: string | null): number | null {
  const value = raw === null ? NaN : Number(raw);
  return Number.isFinite(value) ? value : null;
}

function readBest(mode: QuizMode): number | null {
  try {
    return parseBest(localStorage.getItem(BEST_KEY(mode)));
  } catch {
    return null;
  }
}

function writeBest(mode: QuizMode, score: number): void {
  try {
    localStorage.setItem(BEST_KEY(mode), String(score));
  } catch {
    // Storage unavailable (private mode etc.): best score just isn't kept.
  }
}

function beats(score: number, previous: number | null): boolean {
  return previous === null || score > previous;
}

function keepBest(mode: QuizMode, score: number): void {
  if (beats(score, readBest(mode))) writeBest(mode, score);
}

function saveBest(mode: QuizMode | null, score: number): void {
  if (mode) keepBest(mode, score);
}

function unanswered(questions: readonly PlayableQuestion[]): null[] {
  return questions.map(() => null);
}

@Service()
export class QuizStore {
  readonly mode = signal<QuizMode | null>(null);
  readonly questions = signal<PlayableQuestion[]>([]);
  readonly answers = signal<(number | null)[]>([]);
  readonly index = signal(0);

  readonly current = computed(() => this.questions()[this.index()] ?? null);
  readonly currentAnswer = computed(() => this.answers()[this.index()] ?? null);
  readonly score = computed(() => countCorrect(this.questions(), this.answers()));
  readonly finished = computed(
    () => this.questions().length > 0 && this.answers().every((a) => a !== null),
  );

  start(mode: QuizMode): void {
    const questions = pickQuestions(questionsFor(mode));
    this.mode.set(mode);
    this.questions.set(questions);
    this.answers.set(unanswered(questions));
    this.index.set(0);
  }

  answer(choice: number): void {
    if (this.currentAnswer() === null) this.record(choice);
  }

  next(): boolean {
    return this.isLast() ? false : this.advance();
  }

  best(mode: QuizMode): number | null {
    return readBest(mode);
  }

  private record(choice: number): void {
    this.answers.update((list) => list.map((a, i) => (i === this.index() ? choice : a)));
    this.saveBestIfFinished();
  }

  private saveBestIfFinished(): void {
    if (this.finished()) saveBest(this.mode(), this.score());
  }

  private isLast(): boolean {
    return this.index() >= this.questions().length - 1;
  }

  private advance(): boolean {
    this.index.update((i) => i + 1);
    return true;
  }
}
