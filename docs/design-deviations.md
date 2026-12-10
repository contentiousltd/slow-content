# Design deviations: Slow Content's ledger

Every block in `css/overrides.css` is here under its number, and
`npm run check:ledger` fails if the two disagree. This is the sanctioned local
space for what the design system (`@contentious/ui`) doesn't answer yet. A rule
goes in the overrides file only with a numbered entry here saying what the
system lacks and why this site can't wait for it. The rules are the suite's,
from Content Operating Model's ADR-COM-0005: tokens only, one block per entry
tagged `ledger N`, and a deviation is temporary.

When the design system answers an item, its block goes and the entry moves to
Answered; when the markup it served goes, the block goes and the entry moves to
Removed. Each open entry is also a question to raise in `contentious-ui`'s
GAPS.md.

## Open

1. **The wordmark never runs past its container.** The lockup's wordmark is a
   fixed height with an auto width and the system sets no limit, so a column
   narrower than the name would let it overflow. Maturity Tool's ledger 5; the
   question for the system is whether `.c-wordmark-lockup` carries this limit.

2. **The footer on a phone.** `.c-footer__in` is a fixed two-column grid and
   `.c-footer__groups` a column-flow grid, with no collapse. Below the chrome
   breakpoint (48rem) both stack. Maturity Tool's ledger 7 and Content
   Operating Model's ledger 21; the question is whether the system's footer
   collapses itself.

3. **The page's links keep their own colours.** The system's components layer
   colours every link with `--accent-link` and underlines it on hover, which beats
   the page's own link colours (sapling text links, limestone nav, the wave
   underline on hover). Outside the footer each link reverts to the page's own
   rule: colour, decoration, the bar (box-shadow) and the transition. The
   transition matters: the page's hover adds 5px of padding under the bar, and
   with the system's transition (box-shadow and colour only) the padding
   snapped back on mouse-out while the bar faded, so the bar jumped up onto the
   word (Julius, 10 December 2026). Maturity Tool's ledger 4 is the same question: whether a marketing
   page's text links may take their colour from the page.

4. **Sapling links in the footer.** The page wears the practice's signature,
   whose links on the dark footer are fire (`--accent-link-on-reverse`, fire-350
   and fire-250). Slow Content's own colours are sapling and wave (Julius,
   7 December 2026), so `.c-footer` re-points the pair to sapling-400 and
   sapling-300, the stops Content Operating Model's signature already uses on
   its dark footer: 6.6:1 and 8.4:1 on gloaming-700. Answered when Slow Content
   has a signature of its own in the system.

5. **The sun and moon in the page's own phone menu.** The system's switch
   (`.c-scheme`, `scheme-toggle.css`) has colours for the top bar and for
   `SiteMenu`, not for a page's own menu. Slow Content's phone menu is its
   sapling overlay with gloaming-650 ink, so the switch there takes that ink,
   the pressed button gloaming-650 with a sapling icon, and 44px targets.
   Answered when Slow Content moves to the system's `SiteMenu` or the switch
   reads a menu-ink role a page can set.

## Answered

_None yet._

## Removed

_None yet._
