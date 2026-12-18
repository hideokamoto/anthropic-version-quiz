import { detectLang } from './detect-lang';

describe('detectLang', () => {
  it('prefers ?lang= in the URL', prefersUrlLang);
  it('falls back to the saved choice, then the browser language', fallsBack);
  it('ignores unknown values', ignoresUnknownValues);
});

function prefersUrlLang(): void {
  expect(detectLang('?lang=en', 'ja', ['ja-JP'])).toBe('en');
  expect(detectLang('?lang=ja', 'en', ['en-US'])).toBe('ja');
}

function fallsBack(): void {
  expect(detectLang('', 'en', ['ja-JP'])).toBe('en');
  fallsBackToBrowserLanguage();
}

function fallsBackToBrowserLanguage(): void {
  expect(detectLang('', null, ['ja-JP', 'en'])).toBe('ja');
  expect(detectLang('', null, ['en-US', 'ja'])).toBe('en');
  expect(detectLang('', null, ['fr-FR', 'ja'])).toBe('ja');
  expect(detectLang('', null, ['en-US'])).toBe('en');
  expect(detectLang('', null, [])).toBe('en');
}

function ignoresUnknownValues(): void {
  expect(detectLang('?lang=fr', 'de', ['fr-FR'])).toBe('en');
}
