import path from 'node:path';

const CSPELL = 'cspell lint --no-progress --no-summary --no-must-find-files';

function shellQuote(filePath) {
  return `'${filePath.replace(/'/g, "'\\''")}'`;
}

/**
 * Group staged JS/TS files by the workspace that owns their ESLint config
 * so Next.js, React, and pure-TS packages keep their own flat configs.
 */
function eslintCommands(filenames) {
  const cwd = process.cwd();
  const groups = new Map();

  for (const filename of filenames) {
    const rel = path.relative(cwd, filename).replace(/\\/g, '/');
    const workspaceMatch = rel.match(/^(apps\/[^/]+|packages\/[^/]+)\/(.+)$/);
    const dir = workspaceMatch ? workspaceMatch[1] : '.';
    const target = workspaceMatch ? workspaceMatch[2] : rel;

    if (!groups.has(dir)) groups.set(dir, []);
    groups.get(dir).push(shellQuote(target));
  }

  return [...groups.entries()].map(([dir, files]) =>
    dir === '.'
      ? `eslint --fix --no-warn-ignored ${files.join(' ')}`
      : `pnpm --dir ${dir} exec eslint --fix --no-warn-ignored ${files.join(' ')}`,
  );
}

/** @type {import('lint-staged').Configuration} */
const config = {
  '*.{js,jsx,mjs,cjs,ts,tsx}': (filenames) => {
    const quoted = filenames.map(shellQuote).join(' ');
    return [...eslintCommands(filenames), `prettier --write ${quoted}`, `${CSPELL} ${quoted}`];
  },
  '*.{css,scss,html,json,jsonc,md,mdx,yaml,yml}': ['prettier --write', CSPELL],
};

export default config;
