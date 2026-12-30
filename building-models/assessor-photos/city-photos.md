# Use a better photo for a single building

Prefer the saved collections. When they show another building or hide the parts you need, use a photo a person has saved and is authorized to share for this work. Skip the row if the match remains uncertain.

## Local file

You can look for one yourself in the [Property Database](https://www.cambridgema.gov/propertydatabase). `find.py` prints a link when it knows the account. Save just the authorized photo and keep its original URL. Then give its file, the photo's address and the account number, which is the number at the end of the page address.

```bash
.venv/bin/python building-models/assessor-photos/tools/prepare.py 8004 --account 12345 --city-photo ~/Downloads/house.jpg "https://www.cambridgema.gov/Assess/PropertyDatabase/Photos/0123/house.jpg"
```

This contacts nobody at the City. The address may also start with `https://www.cambridgema.gov/PropertyDatabase/Photos/`. Keep it as you found it. Repeat `--city-photo` to add another, up to three.

**If you keep many photos**, put them in one folder with an `index.csv` that has the columns `file`, `map_rows`, `city_account` and `city_url`. Set `OPEN_CAMBRIDGE_PHOTOS` to that folder, and `find.py` also lists your copies for a row, including ones filed under another building on the same account. It says when two photos are the same file. Nothing is uploaded.

## Direct access

The City's [robots.txt](https://www.cambridgema.gov/robots.txt) disallows automated access to `/propertydatabase/`. A contributor's approval of a row does not grant permission from the City. Keep assistants and batch jobs on saved sources. Do not crawl the property pages or collect account details.

The kit retains a single-record option for a person who has specific authorization to retrieve that record by automated means. Only in that case, run the following command for the authorized building.

```bash
.venv/bin/python building-models/assessor-photos/tools/prepare.py 8004 --from-city
```

It looks up the account by lot if needed, opens one page and checks up to three photos. Requests are spaced at least a second apart. Never print or store the page or share its personal information. Stop if access is refused. Do not retry. If several accounts match, verify the individual account before using `--account`.

The tool compares the photos with the saved ones and puts new photos first. It moves an existing work folder to `building-models/work/replaced/` unless a reading is present, in which case it stops. Check the [building match](first-model.md#part-2-a-building-of-your-own) again before modeling.
