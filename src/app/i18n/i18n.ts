import { DOCUMENT, Service, effect, inject, signal } from '@angular/core';
import { detectLang } from './detect-lang';
import { Lang, Text, tr } from './text';

const LANG_KEY = 'anthropic-version-quiz:lang';

function readSaved(): string | null {
  try {
    return localStorage.getItem(LANG_KEY);
  } catch {
    return null;
  }
}

function save(lang: Lang): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Storage unavailable: the choice lasts until the page is reloaded.
  }
}

function dropLangParam(url: URL): void {
  if (url.searchParams.has('lang')) {
    url.searchParams.delete('lang');
    history.replaceState(history.state, '', url.href);
  }
}

@Service()
export class I18n {
  private readonly document = inject(DOCUMENT);
  readonly lang = signal<Lang>(
    detectLang(this.document.location.search, readSaved(), navigator.languages ?? []),
  );

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.lang();
    });
  }

  set(lang: Lang): void {
    this.lang.set(lang);
    // Drop a `?lang=` the page was opened with, so a reload keeps the language picked here.
    dropLangParam(new URL(this.document.location.href));
    save(lang);
  }

  t(text: Text): string {
    return tr(text, this.lang());
  }
}
