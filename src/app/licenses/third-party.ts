export interface ThirdPartyLicense {
  name: string;
  license: string;
  text: string;
}

/** File emitted by `ng build` (extractLicenses) and copied next to index.html for deployment. */
export const THIRD_PARTY_LICENSES_FILE = '3rdpartylicenses.txt';

const SEPARATOR = /^-{20,}$/m;

function packageName(line: string): string {
  return line.replace(/^Package:\s*/, '').trim();
}

function licenseId(line: string): string {
  return line
    .replace(/^License:\s*/, '')
    .replace(/^"|"$/g, '')
    .trim();
}

function toLicense(block: string): ThirdPartyLicense {
  const [packageLine = '', licenseLine = '', ...rest] = block.split('\n');
  return {
    name: packageName(packageLine),
    license: licenseId(licenseLine),
    text: rest.join('\n').trim(),
  };
}

/** Parses the `3rdpartylicenses.txt` that the Angular CLI writes for bundled packages. */
export function parseThirdPartyLicenses(source: string): ThirdPartyLicense[] {
  return source
    .split(SEPARATOR)
    .map((block) => block.trim())
    .filter((block) => block.startsWith('Package:'))
    .map(toLicense);
}
