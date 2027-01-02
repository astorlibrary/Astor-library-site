# Kindle editions

Makes the Kindle edition of an Astor Pro book from the same library file the reading pages use, and checks it against that file. It changes nothing in Astor Pro, on the site or in the print editions.

This repository is public. Whole books, finished EPUBs, introductions, prices and the KDP record are kept on the Library's own computer, in `Astor Kindle` on the Desktop. The builder refuses to write into the repository.

| File | What it does |
| --- | --- |
| `build.mjs` | Makes the EPUBs |
| `render.mjs` | Sets the verse, prose, speakers, directions and notes |
| `kindle.css` | The design, shared by every title |
| `zip.mjs` | Packs the file, the same way every time |
| `check.py` | Compares a finished EPUB with its source, line by line and note by note |
| `editions.json` | The published titles and their ASINs |

## Making a title

```bash
node scripts/kindle/build.mjs <library folder> <output folder> --front <front folder> --covers <covers folder> hamlet
```

Leave out the title to make them all. The library folder is the one that holds `content/hamlet.json`. The front folder holds `hamlet.json`, with the cast list, a word on the text and any essays. The covers folder holds `hamlet.jpg`. Both are optional.

## Checking it

1. `python3 scripts/kindle/check.py <library folder>/content/hamlet.json <the EPUB> --front <front file>`. It reads the EPUB with code of its own, so a mistake in the builder is not repeated in the check.
2. [EPUBCheck](https://www.w3.org/publishing/epubcheck/), with no errors and no unexplained warnings.
3. Kindle Previewer: `kindlepreviewer4 <the EPUB> --convert --qualitychecks --output <folder>`, and then by eye, on each device and at the largest and smallest type.
4. After uploading, the Online Previewer on KDP.

`tests/kindle-editions.test.mjs` runs the first check on the free openings in `pro/samples`, and on copies with one thing wrong in each.

## When the annotations change

Build the title again from the new library file and repeat the four checks. Nothing is edited by hand in an EPUB. If a book gains a title, add it to `editions.json`.

## House rules for the files

- The text, the notes and their order come from Astor Pro and are not changed. The builder applies only the tidying that the site applies when it publishes.
- Notes are numbered from 1 in each scene. Each marker opens its note, and each note leads back to its marker.
- Body text has no set size, font, colour or line spacing, so that the reader's own settings apply.
- There is no cover page inside the book, only the cover image. KDP rejects a file with both.
