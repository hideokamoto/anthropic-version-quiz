import { Lang, LANGS, Text, tr } from '../i18n/text';
import { QUESTIONS_PER_GAME } from '../quiz/game';
import { Link } from './links';
import { Question, QUESTIONS, questionsFor } from './questions';
import { SEQUENCE, SequenceTerm } from './sequence';

/** A plain string is shown untranslated, so it must not be Japanese. */
const JAPANESE = /[぀-ヿ㐀-鿿！-｠]/;

const CASES = QUESTIONS.map((q) => [q.id, q] as const);

function expectUntranslated(text: string): void {
  expect(text).not.toMatch(JAPANESE);
}

function expectBothLanguages(text: Readonly<Record<Lang, string>>): void {
  expect(text.ja.trim().length).toBeGreaterThan(0);
  expect(text.en.trim().length).toBeGreaterThan(0);
  expect(text.en).not.toMatch(JAPANESE);
}

function expectTranslated(text: Text): void {
  return typeof text === 'string' ? expectUntranslated(text) : expectBothLanguages(text);
}

describe('question data', () => {
  it('has unique ids', expectUniqueIds);
  it('has enough questions per mode for several different games', expectEnoughPerMode);
  registerPerQuestionTests();
  it('has the sequence table in both languages', expectSequenceTranslated);
});

function registerPerQuestionTests(): void {
  it.each(CASES)('%s has four distinct choices in every language', expectDistinctChoices);
  it.each(CASES)('%s is written in both Japanese and English', expectQuestionTranslated);
  it.each(CASES)('%s links official docs and sources over https', expectOfficialLinks);
}

function expectUniqueIds(): void {
  expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
}

function expectEnoughPerMode(): void {
  expect(questionsFor('ui').length).toBeGreaterThanOrEqual(QUESTIONS_PER_GAME * 4);
  expect(questionsFor('api').length).toBeGreaterThanOrEqual(QUESTIONS_PER_GAME * 4);
}

function expectDistinctChoices(_id: string, q: Question): void {
  LANGS.forEach((lang) => expectDistinctChoicesIn(q, lang));
}

function expectDistinctChoicesIn(q: Question, lang: Lang): void {
  const choices = [q.correct, ...q.wrong].map((c) => tr(c, lang));
  expectFourDistinct(choices);
  expectNoneBlank(choices);
}

function expectFourDistinct(choices: readonly string[]): void {
  expect(new Set(choices).size).toBe(4);
}

function expectNoneBlank(choices: readonly string[]): void {
  expect(choices.every((c) => c.trim().length > 0)).toBe(true);
}

function expectQuestionTranslated(_id: string, q: Question): void {
  [q.question, q.correct, ...q.wrong, q.explanation].forEach((text) => expectTranslated(text));
}

function expectOfficialLinks(_id: string, q: Question): void {
  expect(q.docs.length).toBeGreaterThan(0);
  expect(q.sources.length).toBeGreaterThan(0);
  [...q.docs, ...q.sources].forEach((link) => expectOfficialLink(link));
}

function expectOfficialLink(link: Link): void {
  expect(link.url).toMatch(
    /^https:\/\/(platform\.claude\.com|support\.claude\.com|claude\.com|www\.anthropic\.com)\//,
  );
  expectTranslated(link.label);
}

function expectSequenceTranslated(): void {
  SEQUENCE.forEach((row) => expectRowTranslated(row));
}

function expectRowTranslated(row: SequenceTerm): void {
  expectTranslated(row.models);
  expectTranslated(row.date);
  row.links.forEach((link) => expectTranslated(link.label));
}
