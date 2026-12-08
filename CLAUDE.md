# NullEdge: design system and working rules

Read this before changing any UI. NullEdge is a single-file app (`index.html`) that runs inside Claude. Every visual change follows the rules below.

## Aesthetic

Institutional-grade fintech, dark only, in the spirit of Linear, Robinhood and Public: calm surfaces, sharp numbers, colour used as signal rather than decoration.

## Colour tokens

Defined once in `:root`. Never hard-code a colour that has a token.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0B0E14` | App background |
| `--card` | `#131722` | Elevated cards and rows |
| `--card2` | `#1A1F2C` | Pressed toggles, active tab, hover fill |
| `--line` | `#1E2433` | Every border and divider, always `1px solid` |
| `--line2` | `#2A3245` | Hover and open-state borders |
| `--ink` | `#E6E9EF` | Primary text, primary button fill |
| `--mute` | `#8A93A6` | Secondary labels, hints, axis text |
| `--pos` | `#10B981` | Gains and up moves only |
| `--neg` | `#EF4444` | Losses and down moves only |
| `--warn` | `#F59E0B` | Warnings only |
| `--focus` | `#5B8DEF` | Focus ring |

- Emerald and coral are reserved for P&L and price movement. Never use them for buttons, links, identity or decoration.
- Trader identity colours (chart lines, dots): You `--ink`, Opus `#60A5FA`, Opus Short-term `#A78BFA`, Sonnet `#F472B6`, Haiku `#FBBF24`, S&P 500 `--mute` dashed.

## Typography and numbers

- UI font: the system geometric sans stack (`Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`). No web fonts: Claude's sandbox doesn't load them.
- `font-variant-numeric: tabular-nums` is set on `body`, so every price, balance, share count and percentage aligns and never jitters. Don't override it.
- Sizes: 13px labels, 15px body, 17px section headings, 28–36px for the one hero number per view.
- Signed money always shows its sign: `+€12.40`, `−€3.10`.

## Hierarchy and decluttering

- Cards: `--card` background, `1px solid var(--line)` border, 12px radius, 20–24px padding. No drop shadows. No card inside a card.
- Two or three focal points per view at most. The Board's are: your P&L summary, the league, the portfolio chart.
- Progressive disclosure: secondary metrics, settings and advanced trade fields live behind `<details>`, tabs or segmented controls.
- Labels say it once. If a heading already names a thing, rows below don't repeat it.

## Components

- Buttons: primary = `--ink` fill with `--bg` text; secondary (`.ghost`) = transparent with `--line` border. Pressed toggles (`aria-pressed=true`) take the `--card2` fill and a brighter border.
- Minimum touch target 44px (36px for chips and toggles in dense rows).
- Hover and focus: 150ms background/border transitions; focus is a 2px `--focus` outline with 2px offset.
- Loading: use `.skel` skeleton blocks where content will appear, not spinners.
- Empty states: one plain sentence saying what will appear and the one action that makes it appear.

## Engineering rules

- One file. CSS lives in the single `<style>` block in `<head>`; no new `<style>` blocks next to markup.
- Keep logic tests passing: `node tests/logic.test.js`.
- Every new feature updates `README.md`, `docs/FEATURES.txt` and is pushed to GitHub in the same change.
