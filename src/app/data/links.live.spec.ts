import { DOC_LINKS, Link, NEWS_LINKS } from './links';
import { QUESTIONS } from './questions';
import { SEQUENCE } from './sequence';

const env = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env;

const OFFICIAL_HOSTS = new Set([
  'platform.claude.com',
  'support.claude.com',
  'claude.com',
  'www.anthropic.com',
]);

const EVIDENCE: Link[] = [
  ...QUESTIONS.flatMap((q) => [...q.docs, ...q.sources]),
  ...SEQUENCE.flatMap((term) => term.links),
  ...Object.values(DOC_LINKS),
  ...Object.values(NEWS_LINKS),
];

const URLS = [...new Set(EVIDENCE.map((link) => link.url))].filter((url) =>
  OFFICIAL_HOSTS.has(new URL(url).hostname),
);

/** Titles of not-found pages. platform.claude.com serves its own with HTTP 200. */
const SOFT_404_TITLE = /^(Documentation \| Claude Platform$|Not Found)/;

function normalize(url: string): string {
  const u = new URL(url);
  u.hash = '';
  return u.href.replace(/\/$/, '');
}

// Hits the network, so plain `ng test` skips it. CI runs it in the `links` job.
describe.skipIf(env?.['CHECK_LINKS'] !== '1')('evidence links (live)', () => {
  it.each(URLS)(
    '%s opens a real page at the same address',
    async (url) => {
      const res = await fetch(url);
      const html = await res.text();
      const title = /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1].trim() ?? '';
      const problems = [
        !res.ok && `HTTP ${res.status}`,
        normalize(res.url) !== normalize(url) && 'redirected elsewhere',
        SOFT_404_TITLE.test(title) && 'not-found page',
      ].filter(Boolean);
      expect(problems, `${url}\n  final URL: ${res.url}\n  title: ${title}`).toEqual([]);
    },
    30_000,
  );
});
