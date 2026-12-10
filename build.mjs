import { rm, mkdir, cp, watch, readFile, writeFile } from 'node:fs/promises';
import { FAMILY, familyElsewhere, familyLinkHtml, familyTipScript } from '@contentious/ui/family';

const DIST = 'dist';
const UI = 'node_modules/@contentious/ui';
const WATCH_TARGETS = ['index.html', 'css', 'js', 'images'];

// Slow Content's wordmark and its tortoise come from the package
// (brand/slow-content/), inlined at each <!-- wordmark -->, <!-- wordmark:hero -->
// and <!-- tortoise --> marker so both fill with the text colour around them: light on the dark
// hero, light on the footer. Their own titles are dropped and they are hidden
// from assistive technology: the lockup around them carries the name.
const inline = (svg, className) => svg
  .replace(/<title[^>]*>.*?<\/title>/, '')
  .replace(/\s(role|aria-labelledby|xmlns:c2pa)="[^"]*"/g, '')
  .replace(/fill="#[0-9A-Fa-f]{3,6}"/g, 'fill="currentColor"')
  .replace('<svg ', `<svg class="${className}" aria-hidden="true" focusable="false" `)
  .trim();

// The footer's Elsewhere links: every public Contentious site but this one,
// from family.yaml in the meta-repo through @contentious/ui. Change a link
// there, never here. Each link carries its tooltip card (styles/family-tip.css);
// the script after the links lets Esc close one.
const elsewhere = [
  ...familyElsewhere('slow-content').map((site) => familyLinkHtml(site)),
  `<script>${familyTipScript}</script>`,
].join('\n          ');

// The footer's description is Slow Content's own line in family.yaml, the same
// words the other sites' Elsewhere cards show. The legal line's year is the build's.
const ownBlurb = FAMILY.find((site) => site.id === 'slow-content').blurb;
const blurb = `${ownBlurb[0].toUpperCase()}${ownBlurb.slice(1)}.`;

async function page() {
  const wordmarkSvg = await readFile(`${UI}/brand/slow-content/wordmark.svg`, 'utf8');
  const wordmark = inline(wordmarkSvg, 'c-wordmark-lockup__wordmark');
  const heroWordmark = inline(wordmarkSvg, 'hero-wordmark__svg');
  const tortoise = inline(await readFile(`${UI}/brand/slow-content/icon.svg`, 'utf8'), 'c-wordmark-lockup__icon');
  // The manifesto's tortoise and the quote marks, inlined at <!-- art:tortoise --> and
  // <!-- art:quote --> so they fill with currentColor: the page sets a light and a
  // dark colour for each (css/styles.css, "Dark mode"), where an <img> could only be
  // one colour in both schemes.
  const art = async (file, className, label) => (await readFile(`images/${file}`, 'utf8'))
    .replace(/<\?xml[^>]*>\s*/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(title|desc)>[\s\S]*?<\/\1>/g, '')
    .replace(/\s(width|height)="[^"]*"/g, '')
    .replace(/fill="#[0-9A-Fa-f]{3,6}"/g, 'fill="currentColor"')
    .replace('<svg ', label
      ? `<svg class="${className}" role="img" aria-label="${label}" fill="currentColor" `
      : `<svg class="${className}" aria-hidden="true" focusable="false" `)
    .trim();
  const featureTortoise = await art('Slow-content-tortoise-black---tortoise-only.svg', 'image-2', 'A tortoise');
  const quote = await art('quotation.svg', 'quote-icon');
  const html = await readFile('index.html', 'utf8');
  await writeFile(
    `${DIST}/index.html`,
    html.replaceAll('<!-- wordmark -->', wordmark)
      .replace('<!-- wordmark:hero -->', heroWordmark)
      .replaceAll('<!-- tortoise -->', tortoise)
      .replace('<!-- art:tortoise -->', featureTortoise)
      .replaceAll('<!-- art:quote -->', quote)
      .replace('<!-- family:elsewhere -->', elsewhere)
      .replace('<!-- family:blurb -->', blurb)
      .replace('<!-- year -->', String(new Date().getFullYear())),
  );
}

async function build() {
  await rm(DIST, { recursive: true, force: true });
  await mkdir(DIST, { recursive: true });
  await Promise.all([
    page(),
    cp('css', `${DIST}/css`, { recursive: true }),
    cp('js', `${DIST}/js`, { recursive: true }),
    cp('images', `${DIST}/images`, { recursive: true }),
    // Dark mode (suite ADR-0021): init.js runs in <head> before the first paint and
    // puts a saved sun-or-moon choice on <html>; index.js wires the sun and moon.
    cp(`${UI}/src/scheme`, `${DIST}/contentious-ui/scheme`, { recursive: true }),
    cp(`${UI}/src/styles`, `${DIST}/contentious-ui/src/styles`, { recursive: true }),
    // The open fonts only (OFL). The Bely files beside them are for the
    // wordmarks' outlines and must never be published.
    cp(`${UI}/fonts/open`, `${DIST}/contentious-ui/fonts/open`, { recursive: true }),
    // The style "doors" in src/styles @import the skill's tokens and
    // components; without these two folders the tokens and components 404.
    cp(`${UI}/skills/contentious-design/tokens`, `${DIST}/contentious-ui/skills/contentious-design/tokens`, { recursive: true }),
    cp(`${UI}/skills/contentious-design/components`, `${DIST}/contentious-ui/skills/contentious-design/components`, { recursive: true }),
  ]);
  console.log(`[${new Date().toLocaleTimeString()}] Built → ./${DIST}/`);
}

await build();

if (process.argv.includes('--watch')) {
  console.log(`Watching ${WATCH_TARGETS.join(', ')} for changes…`);
  let timer = null;
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(() => build().catch((err) => console.error('[build error]', err.message)), 150);
  };
  for (const target of WATCH_TARGETS) {
    (async () => {
      try {
        for await (const _ of watch(target, { recursive: true })) schedule();
      } catch (err) {
        console.error(`[watch error on ${target}]`, err.message);
      }
    })();
  }
}
