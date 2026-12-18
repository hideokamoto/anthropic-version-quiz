import { Lang, LANGS } from './text';

function isLang(value: unknown): value is Lang {
  return LANGS.includes(value as Lang);
}

function baseLang(tag: string): string {
  return tag.toLowerCase().split('-')[0];
}

/** `?lang=` in the URL wins, then the saved choice, then the browser language. */
export function detectLang(search: string, saved: string | null, browser: readonly string[]): Lang {
  const fromUrl = new URLSearchParams(search).get('lang');
  // The first browser language we support wins: ['fr', 'ja'] → ja, ['en-US', 'ja'] → en.
  const fromBrowser = browser.map(baseLang).find(isLang);
  return [fromUrl, saved, fromBrowser].find(isLang) ?? 'en';
}
