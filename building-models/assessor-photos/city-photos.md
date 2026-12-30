# Look for a better photo on the City's site

Use this only when a building has no saved photo, or when its saved photos can't be used: they show another building, trees hide it, or too few corners can be seen. The City's Property Database may have a newer or clearer one.

## What is allowed

The City's [robots.txt](https://www.cambridgema.gov/robots.txt) asks automated tools to stay out of `/propertydatabase/`. This guide takes that to be about crawling the pages and reusing them, as a search index does. Opening the page of one building to find its photo is a different thing, so an assistant may do that, within these limits:

- **A person approves the list first.** One yes covers the rows on that list and no others. A new row needs a new yes.
- **Only when the saved photos won't do.** Never fetch pages to browse, compare or collect.
- **Only through `prepare.py --from-city`.** It makes one request at a time, at least a second apart. Don't open these pages with a browser tool, another script or the City's search.
- **Only the photo is kept.** The page isn't saved. It has owners' names on it, so never print, quote or summarize one.
- **If the City's server refuses, stop.** Don't retry or look for a way around it. Tell the person.

## 1. Ask for approval

Match the saved photos first. Then list every row that has no usable one, and ask once:

> These 3 buildings have no usable saved photo. May I open their pages in the City's Property Database, one at a time, to look for better ones?
>
> - 8004, 16 Aberdeen Ave: trees hide the front
> - 8067, 20 Aberdeen Ave: the photo shows the house next door
> - 8124, 31 Aberdeen Ave: no saved photo

Wait for the answer. In a batch, go on with the other rows meanwhile. If the answer is no, skip these rows.

## 2. Fetch the photos

```bash
.venv/bin/python building-models/assessor-photos/tools/prepare.py 8004 8067 8124 --from-city
```

For each row this opens one page, downloads up to three photos and prepares the building. If it doesn't know the account, it first looks it up by lot in the City's open data, asking only for account numbers.

- City photos come first, as `photo-0`. Saved ones follow, up to three in all.
- A City photo that looks the same as a saved one is left out. If nothing new is left, the row stops and says so. Skip it, and say that you looked.
- If you had already prepared the row, the old folder moves to `building-models/work/replaced/`. If you had also written a reading, it stops instead, so that you can move the folder yourself.
- If the lot has several accounts, as condos do, it stops and asks for one. Run that row alone with `--account`.

Then go on as usual, from [checking that it's the right building](first-model.md#part-2-a-building-of-your-own). A new photo can show the wrong building too.

## If a person has already saved a photo

You can look for one yourself in the [Property Database](https://www.cambridgema.gov/propertydatabase). `find.py` prints a link when it knows the account. Save the photo itself, not the page. Then give its file, the photo's address and the account number, which is the number at the end of the page's address:

```bash
.venv/bin/python building-models/assessor-photos/tools/prepare.py 8004 --account 12345 --city-photo ~/Downloads/house.jpg "https://www.cambridgema.gov/Assess/PropertyDatabase/Photos/0123/house.jpg"
```

This contacts nobody at the City. Repeat `--city-photo` to add another, up to three.
