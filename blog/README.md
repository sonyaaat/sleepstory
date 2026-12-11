# SleepSnap: From Nights to Insights (PO3 blog post)

A one-page, scrollable blog post for PO3. Its structure follows the PO3 guide: 7 sections in order, 10 figures and 2 tables, about 1,900 words. It reuses the SleepSnap app's theme (colours, Figtree and Russo One, shadcn/ui, lucide icons).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # static site in dist/
```

## Where things live

| What | File |
|---|---|
| Text of the 7 sections | `src/sections/Sections.tsx` |
| References (APA, all checked against the source) | `src/content/refs.ts` |
| Figure and table numbers, glossary pop-ups | `src/content/registry.ts` |
| Interactive figures | `src/figures/*.tsx` |
| Scroll-driven steps (sticky figure + step cards) | `src/components/blog/Scrolly.tsx` |
| Coloured text blocks (callouts, ✓/✗ panels, cards) | `src/components/blog/blocks.tsx` |
| Accent colours (one meaning per colour, light and dark values) | `src/index.css` (palette block), `src/components/blog/palette.ts` |
| iPhone 15 Pro Max frame for screenshots | `src/components/blog/PhoneFrame.tsx` |
| Images (WebP, made from the notebook and the app's screenshots) | `public/img/` |
| Draft switch, links, team, word targets | `src/config.ts` |

## Draft mode and red "To edit" items

While `DRAFT = true` (in `src/config.ts`), a **Draft** button in the bottom-right corner opens a panel with:

- the live word count for each section (captions and red notes are not counted);
- the number of visuals;
- every red **To edit** item, each with a link that jumps to it.

Anything that is still unconfirmed, or that belongs to teammates, is marked with `<Todo who="...">…</Todo>` and shows up in red. Before submitting:

1. resolve every red item (replace the `<Todo>` with real text, or delete it);
2. run `npm run build`, then check the word count;
3. set `DRAFT = false`.

## How the page reads

Every section opens with a visual. Multi-state figures use `<Scrolly>`: on a laptop the figure sticks while step cards scroll past, so a reader passes through every state in order. On a phone it is a Back / Next stepper. Step text counts toward the word total.

## Rules we followed

- Only facts from the team notebook, the Demo Day survey, the TA comments, the app's repository, or a checked source. Nothing is invented.
- Every visual has a caption and is referred to in the text: use `<FigRef id="..." />` or `<TableRef id="..." />`.
- Terms a stranger wouldn't know get a glossary pop-up: `<Term k="...">`.
- Quotation marks are used only for verbatim quotes. Interview notes are paraphrased.

## Publish to GitHub Pages

```bash
cd blog
npm install
npm run deploy
```

This builds the blog and replaces only the `blog/` folder on the `gh-pages` branch of `sonyaaat/sleepstory`. The site appears at https://sonyaaat.github.io/sleepstory/blog/. The phone demo stays at the root of `gh-pages`, and its own deploy script (`mobile-demo/scripts/deploy.mjs`) keeps the `blog/` folder.
