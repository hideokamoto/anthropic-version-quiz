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

interface FetchedPage {
  url: string;
  ok: boolean;
  status: number;
  finalUrl: string;
  title: string;
}

function titleOf(html: string): string {
  return /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1].trim() ?? '';
}

async function fetchPage(url: string): Promise<FetchedPage> {
  const res = await fetch(url);
  const title = titleOf(await res.text());
  return { url, ok: res.ok, status: res.status, finalUrl: res.url, title };
}

function problemsOf(page: FetchedPage) {
  return [
    !page.ok && `HTTP ${page.status}`,
    normalize(page.finalUrl) !== normalize(page.url) && 'redirected elsewhere',
    SOFT_404_TITLE.test(page.title) && 'not-found page',
  ].filter(Boolean);
}

function describePage(page: FetchedPage): string {
  return `${page.url}\n  final URL: ${page.finalUrl}\n  title: ${page.title}`;
}

async function expectRealPage(url: string): Promise<void> {
  const page = await fetchPage(url);
  expect(problemsOf(page), describePage(page)).toEqual([]);
}

// Hits the network, so plain `ng test` skips it. CI runs it in the `links` job.
describe.skipIf(env?.['CHECK_LINKS'] !== '1')('evidence links (live)', () => {
  it.each(URLS)('%s opens a real page at the same address', expectRealPage, 30_000);
});
