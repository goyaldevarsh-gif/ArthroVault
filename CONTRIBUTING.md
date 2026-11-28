# Contributing content to ArthroVault

All clinical content lives in JSON files under `src/data/`. Adding a file is enough: the app picks it up automatically and the search index includes it. The schema is defined in `src/types/content.ts`.

## Medical content rules

These rules are not optional.

1. **Never invent** clinical recommendations, surgical steps, numbers or references. If you cannot point to a source, do not write it.
2. **Never fabricate** a citation, DOI, PubMed ID or URL. Copy them from the source itself.
3. **Write original summaries.** Do not reproduce textbook chapters, tables or figures. Short facts (a threshold, an angle, a grade) with a page citation are fine.
4. **Label the evidence.** Use an `evidence` block with `kind` set to `guideline`, `evidence`, `consensus` or `expert-opinion`. A chapter author's personal protocol is expert opinion.
5. **Flag what is unverified.** Set `verified: false` on a reference until you have checked its details against the source. For papers, only add `summary`, `keyMessage` and `design` once the findings have been checked against the abstract or full text, and then set `verification: "metadata+findings"`.
6. **Leave gaps visible.** If a section has no verified source, use a `pending` block. Do not fill it with guesses.
7. **Flag outdated guidance.** Set `outdated: true` on superseded guidelines.
8. **Images.** Only schematic illustrations you have the right to use, with `kind: "illustrative"`. Never present an illustration as a real patient image, and never invent radiology findings. Use `kind: "placeholder"` where a licensed image is still needed.
9. **No brand endorsement.** Describe implant categories, not products.
10. **Rehabilitation** is always shown with a reminder that the operating surgeon's protocol takes precedence.

## Adding a topic

1. Make sure the topic is listed in `src/data/catalog.json` under the right category and group. Its `id` is the URL slug (`#/t/<id>`).
2. Create `src/data/arthroplasty/<id>.json` or `src/data/arthroscopy/<id>.json` following the `Topic` type.
3. Set `contentStatus`:
   - `basic`: original summary with page-cited references
   - `complete`: every section reviewed and referenced section by section
   - `under-development`: placeholder only (topics without a file are shown this way automatically)
4. Run `npm run validate-content` and `npm run build`.

### Citations

Cite inline in any text field:

```
"Cup inclination 40–45° [ref:campbell-hip|p.211]."
"Two sources [ref:kanon,compare]."
```

The id must match an entry in the topic's `references` array. Put page ranges with `-` and separate several pages with `/` (for example `p.205/256`), because commas separate reference ids. Use `**bold**` for emphasis.

### Block types

`paragraph`, `heading`, `bullets`, `numbered`, `table`, `image`, `pearl`, `warning`, `flowchart`, `steps`, `tests`, `complications`, `rehab`, `evidence`, `citation`, `link`, `related` and `pending`. See `src/types/content.ts` for their fields. Internal links start with `#/`, for example `#/classifications/vancouver`.

## Other content

| Folder | File shape | Type |
| --- | --- | --- |
| `classifications/` | one object per file | `Classification` |
| `papers/`, `guidelines/` | an array per file | `LiteratureItem` |
| `library/` | an array per file (`tests`, `anatomy`, `implants`, `portals`) | `LibraryEntry` |
| `atlas.json` | an array | `AtlasItem` |

## Review checklist

- [ ] Every number and recommendation has a citation with a page or a verified paper
- [ ] Unverified references have `verified: false` and explain what is pending
- [ ] Personal notes are cited as `personal-notes`, not as the textbook
- [ ] No copied text, tables or figures
- [ ] `npm run validate-content` passes
- [ ] `npm run build` passes
- [ ] Checked on a phone-width screen in light and dark mode
