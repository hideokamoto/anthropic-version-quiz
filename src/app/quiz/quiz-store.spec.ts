import { TestBed } from '@angular/core/testing';
import { QUESTIONS_PER_GAME } from './game';
import { QuizStore } from './quiz-store';

/** One entry per question of a game */
const ROUNDS = Array.from({ length: QUESTIONS_PER_GAME }, (_, i) => i);

/** Every question but the last, after which `next()` moves on */
const ADVANCING_ROUNDS = ROUNDS.slice(1);

function freshStore(): QuizStore {
  localStorage.clear();
  return TestBed.inject(QuizStore);
}

describe('QuizStore', () => {
  it('plays a full game and records the best score', () => playsFullGame(freshStore()));
  it('ignores a second answer to the same question', () => ignoresSecondAnswer(freshStore()));
  it('does not lower an existing best score', () => keepsExistingBest(freshStore()));
});

function playsFullGame(store: QuizStore): void {
  expectApiGameStarted(store);
  answerAllCorrectly(store);
  expectPerfectFinish(store);
}

function expectApiGameStarted(store: QuizStore): void {
  store.start('api');
  expect(store.questions()).toHaveLength(QUESTIONS_PER_GAME);
  expect(store.questions().every((q) => q.source.mode === 'api')).toBe(true);
}

function answerAllCorrectly(store: QuizStore): void {
  ADVANCING_ROUNDS.forEach(() => answerCorrectlyAndAdvance(store));
  answerCorrectly(store);
}

function answerCorrectlyAndAdvance(store: QuizStore): void {
  store.answer(store.current()!.answerIndex);
  expect(store.next()).toBe(true);
}

function answerCorrectly(store: QuizStore): void {
  store.answer(store.current()!.answerIndex);
}

function expectPerfectFinish(store: QuizStore): void {
  expect(store.finished()).toBe(true);
  expect(store.score()).toBe(QUESTIONS_PER_GAME);
  expect(store.next()).toBe(false);
  expect(store.best('api')).toBe(QUESTIONS_PER_GAME);
  expect(store.best('ui')).toBeNull();
}

function ignoresSecondAnswer(store: QuizStore): void {
  store.start('ui');
  const wrong = (store.current()!.answerIndex + 1) % 4;
  store.answer(wrong);
  store.answer(store.current()!.answerIndex);
  expect(store.currentAnswer()).toBe(wrong);
}

function keepsExistingBest(store: QuizStore): void {
  localStorage.setItem('anthropic-version-quiz:best:ui', '5');
  startUiGame(store);
  answerAllWrong(store);
  expectUiBest(store, 5);
}

function startUiGame(store: QuizStore): void {
  store.start('ui');
}

function answerAllWrong(store: QuizStore): void {
  ROUNDS.forEach(() => answerWrongAndNext(store));
}

function answerWrongAndNext(store: QuizStore): void {
  store.answer((store.current()!.answerIndex + 1) % 4);
  store.next();
}

function expectUiBest(store: QuizStore, best: number): void {
  expect(store.best('ui')).toBe(best);
}
