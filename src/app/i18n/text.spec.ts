import { tr } from './text';

describe('tr', () => {
  it('returns plain strings as-is and picks the language otherwise', () => {
    expect(tr('claude-opus-4-8', 'en')).toBe('claude-opus-4-8');
    expect(tr({ ja: '正解', en: 'Correct' }, 'ja')).toBe('正解');
    expect(tr({ ja: '正解', en: 'Correct' }, 'en')).toBe('Correct');
  });
});
