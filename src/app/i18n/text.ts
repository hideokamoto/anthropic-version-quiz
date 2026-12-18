export type Lang = 'ja' | 'en';

export const LANGS: readonly Lang[] = ['ja', 'en'];

/** A plain string is shown as-is in every language (model IDs, numbers, product names). */
export type Text = string | Readonly<Record<Lang, string>>;

export function tr(text: Text, lang: Lang): string {
  return typeof text === 'string' ? text : text[lang];
}
