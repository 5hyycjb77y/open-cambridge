# Model many buildings

This page assumes that whoever runs the batch has already settled which buildings to model. An assistant should take the rows or area it was given and start.

Do two or three buildings yourself first. You need to know what a good one looks like before you can judge twenty.

## The workflow

| Step | Who | Done when |
| --- | --- | --- |
| 1. Choose rows | You | You have a list of rows |
| 2. Prepare | Script | Each row says `READY` |
| 3. Match photos | You or a matcher | Each row is `match`, `doubt` or `wrong`, with a reason |
| | You, once a person approves the list | You have [looked on the City's site](city-photos.md) for rows with no usable photo |
| 4. Pilot | One modeler | Five varied buildings are finished and you like them |
| 5. Model | Modelers, about five rows each | Each row is saved or skipped, with a reason |
| 6. Review | A reviewer who didn't model it | Each row is `accept`, `fix` or `reject` |
| 7. Final look | A person | You have looked at every overlay |
| 8. Clean up | You | The work folders of finished rows are cleared |
| 9. Share | You | One pull request with only spec files |

**Don't skip the pilot.** A misunderstanding in five buildings takes minutes to fix. In fifty it costs the whole batch.

## Commands

Choose rows. Without `--street` it lists the whole city, in no useful order.

```bash
.venv/bin/python building-models/assessor-photos/tools/find.py --open --street "Aberdeen Ave"
```

Prepare them, four at a time:

```bash
.venv/bin/python building-models/assessor-photos/tools/prepare.py 8004 8067 8124
```

Make contact sheets, 12 photos to a page:

```bash
.venv/bin/python building-models/assessor-photos/tools/contact.py 8004 8067 8124
```

After modeling, draw all the finished models on one sheet, `building-models/work/review.png`. Use about 12 rows at a time so that you can still see them:

```bash
.venv/bin/python building-models/batch.py review 8004 8067 8124
```

Once rows are saved, reviewed and through the final look, clear their work folders. Run it without `--reviewed` first to see what goes. Do this last, because the sheet above needs pictures that it deletes. [More about it](sharing.md#clean-up).

```bash
.venv/bin/python building-models/assessor-photos/tools/clean.py 8004 8067 8124 --reviewed
```

List every saved model, worst roof first:

```bash
.venv/bin/python building-models/made.py
```

## Working with agents

You don't need agents. One assistant working through a list is simpler, and it's the right choice for up to about ten buildings.

If you use them:

- **Use the number you were asked for.** If nobody gave one, start with two.
- **Give each modeler about five rows**, mixing easy and hard, with [agents/modeler.md](agents/modeler.md). Fill in the blanks at the top.
- **Never give two agents the same row.** They share one checkout, and each writes only its own rows.
- **One build at a time per agent, and at most eight at once on the computer.**
- **Prepare every row first.** Modelers then need no network.
- **Use a fresh reviewer**, with [agents/reviewer.md](agents/reviewer.md). Don't tell it what the modeler thought. An agent that is told a model is good tends to agree.
- **Only the person or lead assistant** uses Git, runs `batch.py review` and `clean.py`, and talks to anyone outside.
- **Every agent deletes its own scratch files** before it reports. The briefs say so.
- **Agents' reports can be wrong.** Check the pictures and files before you repeat a claim.

## Which AI model

- Any model that can give accurate pixel positions in an image will do. So far this project has only used Claude models.
- A small, fast model can read plain houses. Use the strongest you have for turrets, several roofs, set-back porches, rear buildings, or anything the gate stops twice.
- Use a strong model for matching and review. Mistakes there cost the most.
- To save money, look at each picture once, at the size the scripts make. Don't print `facts.json`, `solved.json` or the laser points into the conversation.

## When to skip a building

Skip it, and write one to three sentences in `building-models/work/skipped/<row>.txt`, when:

- the photo shows another building, or you can't tell, and the City's site has no [better one](city-photos.md)
- fewer than four roof corners or wall edges can be seen
- the building changed between the photo and the 2021 laser scan
- trees cover the roof, so the laser never measured it
- the camera still doesn't fit after four rounds

**Rear buildings are the hard ones.** `find.py` warns when a lot has several. The photo usually shows the one in front, and the stories and year built describe that one too. Look at the full-size photo before you skip, because a rear building sometimes shows down a driveway.

Matching by eye alone has been wrong before. Use the shape, the heights, the neighbors and the house number.

## Report

End with one line per row: saved or skipped, how the photo was matched, the gate result, the roof error, and what is guessed. Put failures and doubts first.
