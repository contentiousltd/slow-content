# CLAUDE.md

Project guidance for Claude Code when working on this codebase.

## Project Overview

Slow Content is a single-page website promoting thoughtful, quality web content. Originally exported from Webflow, it has been optimised with vanilla JS and consolidated CSS, and since December 2026 it is built on the family's design system, `@contentious/ui`.

## Tech Stack

- Static HTML/CSS/JS, plus a small build (`build.mjs`, no bundler) that copies the page and the design system into `dist/`
- `npm run build` → `dist/`; `npm run dev` builds, watches and serves at localhost:4173
- Hosted on Netlify (site `slow-content-contentious`), which builds `main` with `netlify.toml`. Netlify DNS holds slowcontent.org.
- No GitHub Actions: Netlify is the only build, so a merge to `main` is a deploy

## `@contentious/ui` (shared design system)

Installed from GitHub Packages as `@contentiousltd/ui`, aliased back to `@contentious/ui`, at an exact pin (suite ADR-0014). `.npmrc` reads `CONTENTIOUS_NPM_TOKEN` (a classic PAT with `read:packages`): set it in your shell; Netlify has it in the site's environment variables. Renovate (`renovate.json`) opens a PR for each release.

- `<html data-product="contentious" data-type="site" data-scheme="auto">`: the practice's signature (Slow Content has none of its own), the fluid type scale's site tier, and dark mode (suite ADR-0021, on since 10 December 2026). `contentious-ui/scheme/init.js` runs in `<head>` before the stylesheets; the sun and moon sit in the nav and the phone menu (ledger 5).
- **Dark mode colours** live in the `--sc-*` roles at the top of `css/styles.css`, each with a light and a dark value (written under both `prefers-color-scheme` + `data-scheme="auto"` and `data-scheme="dark"`). Any new colour needs both. The hero and action gradients and the sapling phone menu stay the same in both schemes.
- **Fonts are the open ones** from the package: Gloock (display headings), Baskervville (text), Source Sans 3 (labels). **Never add a Bely font file to this repo**: it is public, and the Bely files were removed from its whole history on 7 December 2026. Bely survives only in the wordmark, which is outlines.
- **The wordmark and the tortoise** come from the package's `brand/slow-content/`; `build.mjs` inlines them at the `<!-- wordmark -->`, `<!-- wordmark:hero -->` and `<!-- tortoise -->` markers so they fill with the text colour. The page title (the h1) is the wordmark, named by its `aria-label`; the header shows the tortoise alone.
- **The footer is the system's `.c-footer`.** Its Elsewhere links and its one-line description come from `@contentious/ui/family` (a copy of the meta-repo's `family.yaml`), filled in at `<!-- family:elsewhere -->` and `<!-- family:blurb -->`. Change a link or the line in `family.yaml`, never here.
- `css/styles.css` sits in the system's `base` layer, so the system's components (the footer) win over the page's element rules. Rules the system should have supplied go in `css/overrides.css`, each numbered against `docs/design-deviations.md`; `npm run check:ledger` keeps the two in step.
- Colours are palette tokens (`var(--sapling-600)`), never hex. Sizes are the fluid roles (`var(--type-size-h2)` …), never px.
- Invoke the `contentious-design` skill before changing the page's look.

## Key Files

- `index.html` - Single page with all content
- `css/styles.css` - Combined stylesheet (normalize + base + components)
- `js/main.js` - Vanilla JS for animations, mobile nav, quote slider
- `images/favicon.svg` - SVG favicon with light/dark mode support

## CSS Architecture

The stylesheet is organised in sections:
1. Reset (normalize.css)
2. Base styles (typography, body, sections, navigation)
3. Components & overrides (animations, mobile nav, quote slider)
4. Responsive breakpoints (991px tablet, 767px mobile, 479px small mobile)

## Brand Guidelines

Full Contentious brand guidelines: https://style.contentious.ltd

Key sections:
- Colours: https://style.contentious.ltd/design/colours/
- Typography: https://style.contentious.ltd/design/typography/
- Voice & tone: https://style.contentious.ltd/words/

### Colours used in this project

All from `@contentious/ui`'s palette, as tokens, through the `--sc-*` roles: limestone-300 page and gloaming-800 band (dark: gloaming-800 and 750), gloaming-500 body text (dark limestone-750), sapling-650 links with wave-650 hover (4.9:1 and 5:1; dark sapling-400 and wave-300), sapling-500 for the mobile menu, and wave-750 and sapling-850 in the hero and action gradients.

### Typography

- **Gloock** for display headings, **Baskervville** for text, **Source Sans 3** for the small uppercase labels
- Sizes from the fluid roles: `--type-size-hero` for the page title, `-h1`, `-h2`, `-h3`, `-lede`, `-body`, `-small`, `-label`
- Headings are never bold

### Writing Style

- En dash (–) for ranges, not hyphen
- Curly quotes (" ") not straight quotes
- No Oxford comma
- Short paragraphs, one idea each

## Common Patterns

### Centred Container
```css
.element {
  width: 1080px;
  max-width: 90%;
  margin-left: auto;
  margin-right: auto;
}
```

### Fade-in Animation (scroll-triggered)
```css
.fade-in {
  opacity: 0;
  transform: translateY(40px);
  transition: opacity 0.6s ease-out, transform 0.6s ease-out;
}
.fade-in.visible {
  opacity: 1;
  transform: translateY(0);
}
```

### Staggered Animation Delays
```css
.parent.open .child:nth-child(1) { transition-delay: 0.1s; }
.parent.open .child:nth-child(2) { transition-delay: 0.2s; }
/* etc */
```

## Lessons Learned

### Mobile Overflow Issues
- **Avoid `100vw`** - On mobile, `vw` includes scrollbar width and causes horizontal overflow
- Use `width: 100%` instead, which respects the parent container
- Add `overflow-x: hidden` to `html` and `body` as a safeguard

### Flexbox Sizing
- Use `flex: 1 1 50%` instead of fixed `width: 50vw` for responsive flex children
- Add `min-width: 0` to allow flex items to shrink below content size

### SVG Favicons with Dark Mode
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="...">
  <style>
    path { fill: #1A1918; }
    @media (prefers-color-scheme: dark) {
      path { fill: #F2F2E7; }
    }
  </style>
  <!-- paths -->
</svg>
```

### Font Loading
- The package's `fonts-open.css` uses `font-display: swap`; `index.html` preloads Baskervville and Gloock from `contentious-ui/fonts/open/`

### Full-Screen Mobile Menu Overlay
- Use `visibility` + `opacity` for transitions (not `display: none`)
- Fixed position the close button separately so it doesn't scroll
- Use `position: fixed` with `inset: 0` or `top/right/bottom/left: 0`

### CSS Cleanup
- Search HTML for actually-used class names before removing CSS
- Webflow exports include many unused styles - safe to remove
- Merge multiple CSS files to reduce HTTP requests

## Git Workflow

- Main branch: `main`
- Remote: GitHub (`contentiousltd/slow-content`)
- Commit messages should be concise and descriptive
- Small content fixes can go straight to main; anything that changes the build or the package pin goes through a PR, since a merge deploys

## Testing Checklist

Before pushing:
- [ ] Check mobile layout (especially horizontal overflow)
- [ ] Test mobile menu open/close
- [ ] Verify all links work (run link checker)
- [ ] Check font loading (no FOUT)
- [ ] Test dark mode (system setting and the sun and moon) and the dark mode favicon
