# Use a better photo for a single building

Prefer the saved collections. When they show another building or hide the parts you need, use a photo a person has saved and is authorized to share for this work. Skip the row if the match remains uncertain.

## Local file

A person can look for one in the [Property Database](https://www.cambridgema.gov/propertydatabase). `find.py` prints a link when it knows the account. Save just the authorized photo and keep its original URL. Then give its file, the photo's address and the account number, which is the number at the end of the page address.

```bash
.venv/bin/python building-models/assessor-photos/tools/prepare.py 8004 --account 12345 --city-photo ~/Downloads/house.jpg "https://www.cambridgema.gov/Assess/PropertyDatabase/Photos/0123/house.jpg"
```

This contacts nobody at the City. The address may also start with `https://www.cambridgema.gov/PropertyDatabase/Photos/`. Keep it as you found it. Repeat `--city-photo` to add another, up to three. If the row is already prepared, first move its folder out of `building-models/work/`.

**If you keep many photos**, put them in one folder with an `index.csv` that has the columns `file`, `map_rows`, `city_account` and `city_url`. Set `OPEN_CAMBRIDGE_PHOTOS` to that folder, and `find.py` also lists your copies for a row, including ones filed under another building on the same account. It says when two photos are the same file. Nothing is uploaded.

## Don't fetch City pages

The City's [robots.txt](https://www.cambridgema.gov/robots.txt) disallows automated access to `/propertydatabase/`. A contributor's approval of a row does not grant permission from the City. Assistants and batch jobs must not open the property pages, by any tool, or collect account details. Nothing in this folder does. If there is no usable photo, ask for one as above or skip the row.
