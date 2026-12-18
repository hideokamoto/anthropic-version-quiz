import { effect, inject, Service, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import {
  ActivatedRouteSnapshot,
  DefaultTitleStrategy,
  RouterStateSnapshot,
  TitleStrategy,
} from '@angular/router';
import { APP_NAME } from './app-name';
import { I18n } from './i18n';
import { Lang, Text, tr } from './text';

function deepest(route: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  return route.firstChild ? deepest(route.firstChild) : route;
}

function pageTitleOf(snapshot: RouterStateSnapshot): Text | null {
  return (deepest(snapshot.root).data['title'] as Text | undefined) ?? null;
}

function documentTitle(page: Text | null, lang: Lang): string {
  const app = tr(APP_NAME, lang);
  return page ? `${tr(page, lang)} | ${app}` : app;
}

/**
 * Routes put a `Text` in `data.title`; the page title follows the language switch.
 * The router only calls `updateTitle`; the rest is delegated to Angular's default strategy.
 */
@Service()
export class LocalizedTitleStrategy implements TitleStrategy {
  private readonly i18n = inject(I18n);
  private readonly page = signal<Text | null>(null);
  private readonly fallback = inject(DefaultTitleStrategy);

  constructor() {
    const title = inject(Title);
    effect(() => title.setTitle(documentTitle(this.page(), this.i18n.lang())));
  }

  updateTitle(snapshot: RouterStateSnapshot): void {
    this.page.set(pageTitleOf(snapshot));
  }

  buildTitle(snapshot: RouterStateSnapshot): string | undefined {
    return this.fallback.buildTitle(snapshot);
  }

  getResolvedTitleForRoute(snapshot: ActivatedRouteSnapshot): string | undefined {
    return this.fallback.getResolvedTitleForRoute(snapshot);
  }
}
