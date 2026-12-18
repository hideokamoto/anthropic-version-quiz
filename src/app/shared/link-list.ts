import { Component, inject, input } from '@angular/core';
import { Link } from '../data/links';
import { I18n } from '../i18n/i18n';

@Component({
  selector: 'app-link-list',
  template: `
    @if (links().length) {
      <div class="link-list">
        <h4>{{ heading() }}</h4>
        <ul>
          @for (link of links(); track link.url) {
            <li>
              <a [href]="link.url" target="_blank" rel="noopener noreferrer">{{
                i18n.t(link.label)
              }}</a>
            </li>
          }
        </ul>
      </div>
    }
  `,
  styleUrl: './link-list.css',
})
export class LinkList {
  readonly i18n = inject(I18n);
  readonly heading = input.required<string>();
  readonly links = input.required<readonly Link[]>();
}
