#!/usr/bin/env node
/**
 * Reads the plain content files in `packages/content/content/`, validates every one of them
 * and writes typed TypeScript modules to `packages/content/src/generated/`.
 *
 *   node scripts/generate.mjs           validate, then write src/generated/*.ts
 *   node scripts/generate.mjs --check   validate only (what `pnpm content:check` runs)
 *
 * It needs no TypeScript runner: plain Node 22, `yaml` and `zod`.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import process from 'node:process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { z } from 'zod';

const PKG = join(dirname(fileURLToPath(import.meta.url)), '..');
const REPO = join(PKG, '../..');
const CONTENT = join(PKG, 'content');
const OUT = join(PKG, 'src/generated');
const CHECK = process.argv.includes('--check');
const SUMMARY_MAX = 160;

const out = (s) => process.stdout.write(`${s}\n`);
const rel = (file) => relative(REPO, file);

// ---------------------------------------------------------------------------------------------
// Ids and locales come from @naazhi/core, so content can never drift from the code.

async function loadCore() {
  const coreSrc = join(PKG, '../core/src');
  const load = async (name, keys) => {
    const file = join(coreSrc, name);
    try {
      // Node 22.18+ strips TypeScript types natively.
      const mod = await import(pathToFileURL(file).href);
      return Object.fromEntries(keys.map((k) => [k, [...mod[k]]]));
    } catch {
      // Older Node: read the `as const` arrays straight from the source.
      const src = readFileSync(file, 'utf8');
      return Object.fromEntries(
        keys.map((k) => {
          const m = src.match(new RegExp(`export const ${k} = \\[([\\s\\S]*?)\\]`));
          if (!m) throw new Error(`Could not read ${k} from ${rel(file)}`);
          return [k, [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1])];
        }),
      );
    }
  };
  return {
    ...(await load('ids.ts', ['GRAHA_IDS', 'RASI_IDS', 'NAKSHATRA_IDS'])),
    ...(await load('locales.ts', ['LOCALES'])),
  };
}

const { GRAHA_IDS, RASI_IDS, NAKSHATRA_IDS, LOCALES } = await loadCore();

// ---------------------------------------------------------------------------------------------
// Error collection: report every problem at once, each naming the file and the field.

const errors = [];
const fail = (file, field, message) =>
  errors.push(`  ${rel(file)}${field ? ` → ${field}` : ''}: ${message}`);

function describeIssue(issue) {
  if (issue.code === 'unrecognized_keys') {
    return `unknown field${issue.keys.length > 1 ? 's' : ''} ${issue.keys.map((k) => `"${k}"`).join(', ')}`;
  }
  if (issue.code === 'invalid_type' && /received undefined/.test(issue.message)) {
    return 'is missing';
  }
  return issue.message;
}

/** Where each validated list item sat in its file (1-based). */
const POSITION = new WeakMap();

/** Validate a YAML list item by item, so one bad item doesn't hide the others. */
function checkList(itemSchema, data, file, label = (item) => item?.id) {
  if (data === undefined) return [];
  if (!Array.isArray(data)) {
    fail(file, '', 'must be a list ("- " items)');
    return [];
  }
  return data
    .map((item, i) => {
      const name = label(item);
      const parsed = check(
        itemSchema,
        item,
        file,
        `item ${i + 1}${name !== undefined ? ` (${name})` : ''}`,
      );
      if (parsed) POSITION.set(parsed, i + 1);
      return parsed;
    })
    .filter(Boolean);
}

/** Validate `data` against `schema`; on failure record each issue and return undefined. */
function check(schema, data, file, prefix = '') {
  const res = schema.safeParse(data);
  if (res.success) return res.data;
  for (const issue of res.error.issues) {
    const path = [prefix, ...issue.path].filter((p) => p !== '').join('.');
    fail(file, path || '(top level)', describeIssue(issue));
  }
  return undefined;
}

// ---------------------------------------------------------------------------------------------
// Readers

function readText(file) {
  if (!existsSync(file)) {
    fail(file, '', 'file is missing');
    return undefined;
  }
  return readFileSync(file, 'utf8').replace(/\r\n?/g, '\n');
}

function readYaml(file) {
  const text = readText(file);
  if (text === undefined) return undefined;
  try {
    return parse(text);
  } catch (e) {
    fail(file, '', `is not valid YAML: ${e.message.split('\n')[0].replace(/:$/, '')}`);
    return undefined;
  }
}

/** Split a markdown file into its YAML frontmatter and its body. */
function readMarkdown(file) {
  const text = readText(file);
  if (text === undefined) return undefined;
  const m = text.match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)([\s\S]*)$/);
  if (!m) {
    fail(file, '', 'must start with a frontmatter block between two "---" lines');
    return undefined;
  }
  try {
    return { data: parse(m[1]) ?? {}, body: m[2] };
  } catch (e) {
    fail(file, 'frontmatter', `is not valid YAML: ${e.message.split('\n')[0].replace(/:$/, '')}`);
    return undefined;
  }
}

/** Plain paragraphs separated by blank lines. Lines inside one paragraph are joined by a space. */
function paragraphs(text) {
  return text
    .split(/\n[ \t]*\n/)
    .map((p) =>
      p
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean)
        .join(' '),
    )
    .filter(Boolean);
}

function bodyParagraphs(body, file) {
  const paras = paragraphs(body);
  if (paras.length === 0) fail(file, 'body', 'needs at least one paragraph');
  paras.forEach((p, i) => {
    if (p.startsWith('#'))
      fail(file, `body paragraph ${i + 1}`, 'headings are only used in lessons');
  });
  return paras;
}

/** A lesson body: each `## Heading` starts a section; paragraphs under it are its body. */
function lessonSections(body, file) {
  const sections = [];
  let preamble = '';
  for (const line of body.split('\n')) {
    const h = line.match(/^(#+)\s+(.*?)\s*$/);
    if (h) {
      if (h[1] !== '##') {
        fail(file, 'body', `use "## " for section headings, found "${h[1]} ${h[2]}"`);
        continue;
      }
      sections.push({ heading: h[2], text: '' });
    } else if (sections.length) {
      sections[sections.length - 1].text += `${line}\n`;
    } else {
      preamble += `${line}\n`;
    }
  }
  if (preamble.trim()) fail(file, 'body', 'text before the first "## " heading is not allowed');
  if (sections.length === 0) fail(file, 'body', 'needs at least one "## " section');
  return sections.map((s, i) => {
    const body = paragraphs(s.text);
    if (body.length === 0) fail(file, `section ${i + 1} ("${s.heading}")`, 'has no paragraphs');
    return { heading: s.heading, body };
  });
}

function listDirs(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((d) => statSync(join(dir, d)).isDirectory())
    .sort();
}

// ---------------------------------------------------------------------------------------------
// Schemas

const text = z.string().refine((s) => s.trim().length > 0, 'must not be empty');
const textList = z.array(text).min(1, 'needs at least one item');
const grahaId = z.enum(GRAHA_IDS, { error: `must be one of: ${GRAHA_IDS.join(', ')}` });
const rasiId = z.enum(RASI_IDS, { error: `must be one of: ${RASI_IDS.join(', ')}` });
const nakshatraId = z.enum(NAKSHATRA_IDS, { error: 'must be a nakshatra id from @naazhi/core' });
const rootNumber = z.number().int().min(1).max(9);
const hex = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'must be a hex colour like "#F2B544"');

const schemas = {
  grahaMeta: z.strictObject({
    id: grahaId,
    number: rootNumber,
    glyph: text,
    transliteration: text,
    sanskrit: text,
    owns: z.array(rasiId),
    exalted: rasiId.nullable(),
    debilitated: rasiId.nullable(),
    nakshatras: z.array(nakshatraId),
    dasaYears: z.number().int().positive(),
    visual: z.strictObject({ base: hex, glow: hex }),
  }),
  grahaText: z.strictObject({
    name: text,
    epithet: text,
    summary: text,
    signifies: textList,
    weekday: text.nullable(),
    colour: text,
    gem: text,
    metal: text,
    grain: text,
    direction: text,
    deity: text,
    nature: text,
    temple: z.strictObject({ name: text, place: text, note: text }),
  }),
  numberMeta: z.strictObject({
    n: rootNumber,
    graha: grahaId,
    friendly: z.array(rootNumber),
  }),
  numberText: z.strictObject({
    title: text,
    summary: text,
    keywords: textList,
    strengths: textList,
    challenges: textList,
  }),
  lessonMeta: z.strictObject({
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'must be lowercase-words-with-dashes'),
    order: z.number().int().positive(),
    minutes: z.number().int().positive(),
  }),
  lessonText: z.strictObject({
    title: text,
    description: text,
    faq: z.array(z.strictObject({ q: text, a: text })).default([]),
  }),
  rasiMeta: z.strictObject({
    id: rasiId,
    index: z.number().int().min(0).max(11),
    glyph: text,
    transliteration: text,
    sanskrit: text,
    western: text,
    lord: grahaId,
    element: z.enum(['fire', 'earth', 'air', 'water']),
    modality: z.enum(['movable', 'fixed', 'dual']),
  }),
  rasiText: z.strictObject({ name: text, symbol: text, summary: text }),
  nakshatraMeta: z.strictObject({
    id: nakshatraId,
    index: z.number().int().min(0).max(26),
    transliteration: text,
    sanskrit: text,
    lord: grahaId,
    gana: z.enum(['deva', 'manushya', 'rakshasa']),
    rasis: z.array(rasiId).min(1),
  }),
  nakshatraText: z.strictObject({
    name: text,
    deity: text,
    symbol: text,
    yoni: text,
    summary: text,
  }),
  phaseMeta: z.strictObject({
    n: z.number().int().positive(),
    status: z.enum(['live', 'building', 'planned']),
  }),
  phaseText: z.strictObject({ title: text, summary: text }),
  labels: z.strictObject({
    element: z.strictObject({ fire: text, earth: text, air: text, water: text }),
    modality: z.strictObject({ movable: text, fixed: text, dual: text }),
    gana: z.strictObject({ deva: text, manushya: text, rakshasa: text }),
  }),
};

// ---------------------------------------------------------------------------------------------
// Shared checks

const loc = (byLocale, get) => Object.fromEntries(LOCALES.map((l) => [l, get(byLocale[l])]));

function checkSummary(value, file, field) {
  if (typeof value === 'string' && value.length > SUMMARY_MAX) {
    fail(file, field, `is ${value.length} characters; keep it to ${SUMMARY_MAX} or fewer`);
  }
}

/** Lists must have the same length in every language, so translations line up item by item. */
function sameLength(byLocale, files, field, get) {
  const [first, ...rest] = LOCALES;
  const base = get(byLocale[first]);
  if (!Array.isArray(base)) return;
  for (const l of rest) {
    const other = get(byLocale[l]);
    if (Array.isArray(other) && other.length !== base.length) {
      fail(
        files[l],
        field,
        `has ${other.length} item${other.length === 1 ? '' : 's'} but ${first} has ${base.length}; every language needs the same number`,
      );
    }
  }
}

function checkSameNull(byLocale, files, field, get) {
  const [first, ...rest] = LOCALES;
  for (const l of rest) {
    if ((get(byLocale[l]) === null) !== (get(byLocale[first]) === null)) {
      fail(files[l], field, `must be empty (null) in every language or in none`);
    }
  }
}

function checkCoverage(found, expected, dir, what) {
  for (const id of expected) {
    if (!found.includes(id)) fail(dir, '', `missing ${what} "${id}"`);
  }
  for (const id of found) {
    if (!expected.includes(id)) fail(dir, '', `unknown ${what} "${id}"`);
  }
}

function checkUnique(items, key, fileOf, what, nameOf = (item) => item.id) {
  const seen = new Map();
  for (const item of items) {
    const v = item[key];
    if (seen.has(v)) {
      fail(
        fileOf(item),
        key,
        `duplicate ${what} ${JSON.stringify(v)} (also used by ${seen.get(v)})`,
      );
    } else seen.set(v, nameOf(item));
  }
}

/** Load `<dir>/<locale>.md` for every locale. */
function readLocaleMarkdown(dir, schema) {
  const files = Object.fromEntries(LOCALES.map((l) => [l, join(dir, `${l}.md`)]));
  const docs = {};
  for (const l of LOCALES) {
    const md = readMarkdown(files[l]);
    if (!md) continue;
    const data = check(schema, md.data, files[l]);
    if (data) docs[l] = { data, body: md.body };
  }
  return { files, docs, complete: LOCALES.every((l) => docs[l]) };
}

/** Per-locale YAML keyed by id: keys must match `ids` exactly. */
function readKeyedLocaleYaml(dir, ids, schema, what) {
  const files = Object.fromEntries(LOCALES.map((l) => [l, join(dir, `${l}.yaml`)]));
  const byLocale = {};
  for (const l of LOCALES) {
    const raw = readYaml(files[l]);
    if (raw === undefined) continue;
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      fail(files[l], '', `must be a map of ${what} to their fields`);
      continue;
    }
    const keys = Object.keys(raw);
    for (const id of ids) if (!keys.includes(String(id))) fail(files[l], String(id), 'is missing');
    for (const k of keys) {
      if (!ids.map(String).includes(k)) fail(files[l], k, `is not a known ${what}`);
    }
    byLocale[l] = {};
    for (const id of ids) {
      if (raw[id] === undefined) continue;
      const data = check(schema, raw[id], files[l], String(id));
      if (data) byLocale[l][id] = data;
    }
  }
  return { files, byLocale };
}

// ---------------------------------------------------------------------------------------------
// Collections

function loadGrahas() {
  const root = join(CONTENT, 'grahas');
  const dirs = listDirs(root);
  checkCoverage(dirs, GRAHA_IDS, root, 'graha folder');
  const grahas = [];
  for (const id of GRAHA_IDS.filter((g) => dirs.includes(g))) {
    const dir = join(root, id);
    const metaFile = join(dir, 'meta.yaml');
    const meta = check(schemas.grahaMeta, readYaml(metaFile), metaFile);
    if (meta && meta.id !== id) fail(metaFile, 'id', `is "${meta.id}" but the folder is "${id}"`);
    const { files, docs, complete } = readLocaleMarkdown(dir, schemas.grahaText);
    if (!meta || !complete) continue;
    const story = Object.fromEntries(
      LOCALES.map((l) => [l, bodyParagraphs(docs[l].body, files[l])]),
    );
    const t = loc(docs, (d) => d.data);
    checkSummary(t.en?.summary, files.en, 'summary');
    sameLength(t, files, 'signifies', (d) => d.signifies);
    sameLength(story, files, 'body (story paragraphs)', (d) => d);
    checkSameNull(t, files, 'weekday', (d) => d.weekday);
    grahas.push({
      id: meta.id,
      number: meta.number,
      name: loc(t, (d) => d.name),
      transliteration: meta.transliteration,
      sanskrit: meta.sanskrit,
      glyph: meta.glyph,
      epithet: loc(t, (d) => d.epithet),
      summary: loc(t, (d) => d.summary),
      story,
      signifies: loc(t, (d) => d.signifies),
      weekday: t[LOCALES[0]].weekday === null ? null : loc(t, (d) => d.weekday),
      colour: loc(t, (d) => d.colour),
      gem: loc(t, (d) => d.gem),
      metal: loc(t, (d) => d.metal),
      grain: loc(t, (d) => d.grain),
      direction: loc(t, (d) => d.direction),
      deity: loc(t, (d) => d.deity),
      nature: loc(t, (d) => d.nature),
      owns: meta.owns,
      exalted: meta.exalted,
      debilitated: meta.debilitated,
      nakshatras: meta.nakshatras,
      dasaYears: meta.dasaYears,
      temple: {
        name: loc(t, (d) => d.temple.name),
        place: loc(t, (d) => d.temple.place),
        note: loc(t, (d) => d.temple.note),
      },
      visual: meta.visual,
    });
  }
  checkUnique(grahas, 'number', (g) => join(root, g.id, 'meta.yaml'), 'graha number');
  return grahas;
}

function loadNumbers() {
  const root = join(CONTENT, 'numbers');
  const expected = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const dirs = listDirs(root);
  checkCoverage(dirs, expected, root, 'number folder');
  const numbers = [];
  for (const name of expected.filter((n) => dirs.includes(n))) {
    const dir = join(root, name);
    const metaFile = join(dir, 'meta.yaml');
    const meta = check(schemas.numberMeta, readYaml(metaFile), metaFile);
    if (meta && String(meta.n) !== name)
      fail(metaFile, 'n', `is ${meta.n} but the folder is "${name}"`);
    const { files, docs, complete } = readLocaleMarkdown(dir, schemas.numberText);
    if (!meta || !complete) continue;
    const t = loc(docs, (d) => d.data);
    const reading = Object.fromEntries(
      LOCALES.map((l) => [l, bodyParagraphs(docs[l].body, files[l])]),
    );
    checkSummary(t.en?.summary, files.en, 'summary');
    for (const f of ['keywords', 'strengths', 'challenges']) sameLength(t, files, f, (d) => d[f]);
    sameLength(reading, files, 'body (reading paragraphs)', (d) => d);
    numbers.push({
      n: meta.n,
      graha: meta.graha,
      title: loc(t, (d) => d.title),
      summary: loc(t, (d) => d.summary),
      keywords: loc(t, (d) => d.keywords),
      strengths: loc(t, (d) => d.strengths),
      challenges: loc(t, (d) => d.challenges),
      reading,
      friendly: meta.friendly,
    });
  }
  return numbers;
}

function loadLessons() {
  const root = join(CONTENT, 'lessons');
  const lessons = [];
  const dirs = listDirs(root);
  if (dirs.length === 0) fail(root, '', 'has no lessons');
  for (const slug of dirs) {
    const dir = join(root, slug);
    const metaFile = join(dir, 'meta.yaml');
    const meta = check(schemas.lessonMeta, readYaml(metaFile), metaFile);
    if (meta && meta.slug !== slug)
      fail(metaFile, 'slug', `is "${meta.slug}" but the folder is "${slug}"`);
    const { files, docs, complete } = readLocaleMarkdown(dir, schemas.lessonText);
    if (!meta || !complete) continue;
    const t = loc(docs, (d) => d.data);
    const sections = Object.fromEntries(
      LOCALES.map((l) => [l, lessonSections(docs[l].body, files[l])]),
    );
    checkSummary(t.en?.description, files.en, 'description');
    sameLength(t, files, 'faq', (d) => d.faq);
    sameLength(sections, files, 'body (## sections)', (d) => d);
    const count = Math.min(...LOCALES.map((l) => sections[l].length));
    for (let i = 0; i < count; i++) {
      sameLength(sections, files, `section ${i + 1} paragraphs`, (d) => d[i].body);
    }
    const faqCount = Math.min(...LOCALES.map((l) => t[l].faq.length));
    lessons.push({
      slug: meta.slug,
      order: meta.order,
      title: loc(t, (d) => d.title),
      description: loc(t, (d) => d.description),
      minutes: meta.minutes,
      sections: Array.from({ length: count }, (_, i) => ({
        heading: loc(sections, (s) => s[i].heading),
        body: loc(sections, (s) => s[i].body),
      })),
      faq: Array.from({ length: faqCount }, (_, i) => ({
        q: loc(t, (d) => d.faq[i].q),
        a: loc(t, (d) => d.faq[i].a),
      })),
    });
  }
  checkUnique(
    lessons,
    'order',
    (l) => join(root, l.slug, 'meta.yaml'),
    'lesson order',
    (l) => l.slug,
  );
  return lessons.sort((a, b) => a.order - b.order);
}

/** Rasis and nakshatras: one meta.yaml list plus a translation file per language. */
function loadIndexed(folder, ids, metaSchema, textSchema, what, build) {
  const dir = join(CONTENT, folder);
  const metaFile = join(dir, 'meta.yaml');
  const raw = readYaml(metaFile);
  const meta = checkList(metaSchema, raw, metaFile);
  if (Array.isArray(raw)) {
    checkCoverage(
      raw.map((m) => m?.id).filter((id) => typeof id === 'string'),
      ids,
      metaFile,
      what,
    );
  }
  checkUnique(
    meta,
    'id',
    () => metaFile,
    what,
    (m) => `item ${POSITION.get(m)}`,
  );
  meta.forEach((m) => {
    const expected = ids.indexOf(m.id);
    const position = POSITION.get(m);
    if (m.index !== expected) fail(metaFile, `${m.id}.index`, `must be ${expected}`);
    if (position !== expected + 1) {
      fail(metaFile, m.id, `is item ${position} but must be item ${expected + 1} (zodiac order)`);
    }
  });
  const { files, byLocale } = readKeyedLocaleYaml(dir, ids, textSchema, what);
  if (!LOCALES.every((l) => byLocale[l])) return [];
  return meta
    .filter((m) => LOCALES.every((l) => byLocale[l][m.id]))
    .map((m) => {
      const t = loc(byLocale, (d) => d[m.id]);
      checkSummary(t.en.summary, files.en, `${m.id}.summary`);
      return build(m, t);
    });
}

function loadRasis() {
  return loadIndexed('rasis', RASI_IDS, schemas.rasiMeta, schemas.rasiText, 'rasi', (m, t) => ({
    id: m.id,
    index: m.index,
    name: loc(t, (d) => d.name),
    transliteration: m.transliteration,
    sanskrit: m.sanskrit,
    western: m.western,
    glyph: m.glyph,
    symbol: loc(t, (d) => d.symbol),
    lord: m.lord,
    element: m.element,
    modality: m.modality,
    summary: loc(t, (d) => d.summary),
  }));
}

function loadNakshatras() {
  return loadIndexed(
    'nakshatras',
    NAKSHATRA_IDS,
    schemas.nakshatraMeta,
    schemas.nakshatraText,
    'nakshatra',
    (m, t) => ({
      id: m.id,
      index: m.index,
      name: loc(t, (d) => d.name),
      transliteration: m.transliteration,
      sanskrit: m.sanskrit,
      lord: m.lord,
      deity: loc(t, (d) => d.deity),
      symbol: loc(t, (d) => d.symbol),
      gana: m.gana,
      yoni: loc(t, (d) => d.yoni),
      rasis: m.rasis,
      summary: loc(t, (d) => d.summary),
    }),
  );
}

function loadPhases() {
  const dir = join(CONTENT, 'roadmap');
  const metaFile = join(dir, 'meta.yaml');
  const meta = checkList(schemas.phaseMeta, readYaml(metaFile), metaFile, (m) => m?.n);
  checkUnique(
    meta,
    'n',
    () => metaFile,
    'phase number',
    (m) => `phase ${m.n}`,
  );
  const ids = meta.map((m) => m.n);
  const { byLocale } = readKeyedLocaleYaml(dir, ids, schemas.phaseText, 'phase');
  if (!LOCALES.every((l) => byLocale[l])) return [];
  return meta
    .filter((m) => LOCALES.every((l) => byLocale[l][m.n]))
    .sort((a, b) => a.n - b.n)
    .map((m) => {
      const t = loc(byLocale, (d) => d[m.n]);
      return {
        n: m.n,
        status: m.status,
        title: loc(t, (d) => d.title),
        summary: loc(t, (d) => d.summary),
      };
    });
}

function loadLabels() {
  const dir = join(CONTENT, 'labels');
  const byLocale = {};
  for (const l of LOCALES) {
    const file = join(dir, `${l}.yaml`);
    const data = check(schemas.labels, readYaml(file), file);
    if (data) byLocale[l] = data;
  }
  if (!LOCALES.every((l) => byLocale[l])) return undefined;
  const group = (name) =>
    Object.fromEntries(
      Object.keys(byLocale[LOCALES[0]][name]).map((k) => [k, loc(byLocale, (d) => d[name][k])]),
    );
  return { element: group('element'), modality: group('modality'), gana: group('gana') };
}

// ---------------------------------------------------------------------------------------------
// Run

const data = {
  grahas: loadGrahas(),
  numbers: loadNumbers(),
  lessons: loadLessons(),
  rasis: loadRasis(),
  nakshatras: loadNakshatras(),
  phases: loadPhases(),
  labels: loadLabels(),
};

if (errors.length) {
  process.stderr.write(
    `\n✗ Content check failed with ${errors.length} problem${errors.length === 1 ? '' : 's'}:\n\n${errors.join('\n')}\n\nSee packages/content/content/README.md for the file format.\n\n`,
  );
  process.exit(1);
}

const counts = `${data.grahas.length} grahas, ${data.numbers.length} numbers, ${data.rasis.length} rasis, ${data.nakshatras.length} nakshatras, ${data.lessons.length} lessons, ${data.phases.length} roadmap phases`;

if (CHECK) {
  out(`✓ Content is valid: ${counts}.`);
  process.exit(0);
}

const BANNER = `// Generated by packages/content/scripts/generate.mjs from packages/content/content/.
// Do not edit this file: change the content files and run \`pnpm content:generate\`.
`;
const json = (v) => JSON.stringify(v, null, 2);
const tsModule = (imports, body) => `${BANNER}\n${imports}\n\n${body}\n`;

const modules = {
  'grahas.ts': tsModule(
    "import type { GrahaContent } from '../types';",
    `export const GRAHAS: readonly GrahaContent[] = ${json(data.grahas)};`,
  ),
  'numbers.ts': tsModule(
    "import type { NumberContent } from '../types';",
    `export const NUMBERS: readonly NumberContent[] = ${json(data.numbers)};`,
  ),
  'rasis.ts': tsModule(
    "import type { RasiContent } from '../types';",
    `export const RASIS: readonly RasiContent[] = ${json(data.rasis)};`,
  ),
  'nakshatras.ts': tsModule(
    "import type { NakshatraContent } from '../types';",
    `export const NAKSHATRAS: readonly NakshatraContent[] = ${json(data.nakshatras)};`,
  ),
  'lessons.ts': tsModule(
    "import type { Lesson } from '../types';",
    `/** Every lesson, sorted by its reading order. */\nexport const LESSONS: readonly Lesson[] = ${json(data.lessons)};`,
  ),
  'roadmap.ts': tsModule(
    "import type { Phase } from '../types';",
    `export const PHASES: readonly Phase[] = ${json(data.phases)};`,
  ),
  'labels.ts': tsModule(
    "import type { Localized } from '@naazhi/core';\nimport type { Element, Gana, Modality } from '../types';",
    [
      `export const ELEMENT_LABEL: Readonly<Record<Element, Localized>> = ${json(data.labels.element)};`,
      `export const MODALITY_LABEL: Readonly<Record<Modality, Localized>> = ${json(data.labels.modality)};`,
      `export const GANA_LABEL: Readonly<Record<Gana, Localized>> = ${json(data.labels.gana)};`,
    ].join('\n\n'),
  ),
};

mkdirSync(OUT, { recursive: true });
let written = 0;
for (const [name, source] of Object.entries(modules)) {
  const file = join(OUT, name);
  // Only touch files that changed, so dev servers and caches don't rebuild for nothing.
  if (existsSync(file) && readFileSync(file, 'utf8') === source) continue;
  writeFileSync(file, source);
  written++;
}
out(`✓ Content generated: ${counts} (${written} file${written === 1 ? '' : 's'} updated).`);
