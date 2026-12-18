import { Question } from '../data/questions';
import { Text } from '../i18n/text';
import {
  countCorrect,
  pickQuestions,
  PlayableQuestion,
  rankFor,
  shuffle,
  toPlayable,
} from './game';

function seeded(seed: number): () => number {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
}

type SampleBase = Pick<Question, 'mode' | 'explanation' | 'docs' | 'sources'>;

const SAMPLE_BASE: SampleBase = { mode: 'ui', explanation: '', docs: [], sources: [] };

const sample = (id: string): Question => ({
  ...SAMPLE_BASE,
  id,
  question: `q${id}`,
  correct: `ok${id}`,
  wrong: [`x${id}`, `y${id}`, `z${id}`],
});

/** Seeds 1 to 19 */
const SEEDS = Array.from({ length: 19 }, (_, i) => i + 1);

const TOP_TITLE: Text = { ja: 'Anthropic数列の番人', en: 'Keeper of the Anthropic Sequence' };

const BOTTOM_TITLE: Text = { ja: 'Claude 3 で時が止まっている人', en: 'Still stuck at Claude 3' };

describe('game', () => {
  it('shuffle keeps every item', shuffleKeepsEveryItem);
  it('toPlayable points answerIndex at the correct choice', toPlayablePointsAtCorrect);
  it('pickQuestions returns the requested number of distinct questions', pickReturnsDistinct);
  it('pickQuestions never returns more than the pool', pickNeverExceedsPool);
  registerScoringTests();
});

function registerScoringTests(): void {
  it('countCorrect counts matching answers only', countCorrectCountsMatches);
  it('rankFor gives the top title only for a perfect score', rankForTopOnlyWhenPerfect);
}

function shuffleKeepsEveryItem(): void {
  const items = [1, 2, 3, 4, 5, 6];
  expect(shuffle(items, seeded(1)).sort()).toEqual(items);
}

function toPlayablePointsAtCorrect(): void {
  SEEDS.forEach((seed) => expectCorrectAtAnswerIndex(toPlayable(sample('1'), seeded(seed))));
}

function expectCorrectAtAnswerIndex(p: PlayableQuestion): void {
  expect(p.choices[p.answerIndex]).toBe('ok1');
  expect(p.choices).toHaveLength(4);
}

function pickReturnsDistinct(): void {
  const pool = Array.from({ length: 12 }, (_, i) => sample(String(i)));
  expectFiveDistinct(pickQuestions(pool, 5, seeded(7)));
}

function idsOf(picked: readonly PlayableQuestion[]): string[] {
  return picked.map((p) => p.source.id);
}

function expectFiveDistinct(picked: readonly PlayableQuestion[]): void {
  expect(picked).toHaveLength(5);
  expect(new Set(idsOf(picked)).size).toBe(5);
}

function pickNeverExceedsPool(): void {
  expect(pickQuestions([sample('a'), sample('b')], 5)).toHaveLength(2);
}

function countCorrectCountsMatches(): void {
  expectOneOfTwoCorrect(toPlayable(sample('a')), toPlayable(sample('b')));
}

function expectOneOfTwoCorrect(a: PlayableQuestion, b: PlayableQuestion): void {
  expect(countCorrect([a, b], [a.answerIndex, (b.answerIndex + 1) % 4])).toBe(1);
  expect(countCorrect([a, b], [null, null])).toBe(0);
}

function rankForTopOnlyWhenPerfect(): void {
  const top = rankFor(5, 5);
  expect(top).toEqual(TOP_TITLE);
  expect(rankFor(4, 5)).not.toEqual(top);
  expect(rankFor(0, 5)).toEqual(BOTTOM_TITLE);
}
