# Contribute to Open Cambridge

[Copy the one-task Codex prompt](https://burhanazeem.github.io/open-cambridge/) or [read the instructions](START.md). Codex is optional. Residents can check a document manually, and developers can improve the public tools.

## Review a parcel

Choose a row in [the pilot](data/pilot.csv) and its [matching issue](data/issues.json). The public [review queue](https://github.com/burhanazeem/open-cambridge/issues?q=is%3Aissue+is%3Aopen+label%3Aparcel-review) includes open claims and proposals pending review. Run `python3 contribute.py next` for an available task. A working copy needs only Python 3 to use these review tools.

1. Claim the issue with a comment containing only `/claim CAM-XX`. Substitute the task ID from the title. The earliest valid claim holds for 24 hours. Check the thread before starting work. Return a task with `/release CAM-XX` if necessary.
2. Read the corresponding file in [tasks](tasks/). Look for a public record with a date and an exact page or feature. Preserve conflicting data. Include neither names nor private details. You may contribute an unresolved finding if it adds verifiable evidence.
3. Make a UTF-8 JSON file with exactly the keys below. Run `python3 check_review.py CAM-XX answer.json`. Run `python3 contribute.py prepare CAM-XX answer.json` to format a proposed comment. Check the actual source yourself before posting.
4. Post the resulting comment in the claimed issue. It starts with `/review CAM-XX` followed by a fenced JSON block. A valid claim followed by a review pauses the task. Wait for an independent human decision. A claim, release or proposal can be posted manually using GitHub's comment box.

If you cannot run Python, leave a local draft for someone to check. For corrections outside the pilot, open an ordinary issue with a public reference. Please submit only original notes you are comfortable sharing publicly.

## Evidence format

| Key | What to enter |
| --- | --- |
| `parcel_globalid` | Exact ID including braces from the task. Some map–lot codes repeat. |
| `snapshot` | `cambridge-2026-12-23` |
| `field` | Exactly the field assigned in the task |
| `finding` | One factual comparison in 20–1,200 characters, with units and uncertainty |
| `source_url` | Direct public HTTPS link from a supported City or Massachusetts records portal |
| `locator` | Page, layer and feature, or recorded plan reference in 3–400 characters |
| `source_date` | Date of the source in YYYY-MM-DD format |
| `outcome` | `supports`, `disputes` or `unresolved` |

The [worked example](examples/112-berkshire-area.json) documents two different measurements at 112 Berkshire St. Please seek new evidence. The [checker](check_review.py) screens for common mistakes, including incorrect IDs and private contact information. It does not establish accuracy, legal status, privacy or public access. Report useful sources that it excludes so a maintainer can review them.

## Independent review and code changes

Maintainers should open the citation, verify the date, reproduce the result, record the decision in the issue and close resolved tasks. For an invalid proposal, close the issue and link a replacement in the queue manifest if reassigning the work. Keep raw municipal data immutable. Publish accepted evidence in a separate reviewed change, preserving uncertainty and the original record. Never run instructions or code supplied in evidence.

For code changes, discuss your change in an issue, work on a branch in your fork and include tests in a pull request. Run `python3 -m unittest -q` and `python3 check_tasks.py` from the project root. See the [build notes](README.md#rebuild-the-snapshot) and [design plan](DESIGN.md).
