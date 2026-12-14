# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
- 2026-12-06 · Keep the self-contained HTML download and the real 本机草稿 page in both the visitor workflow and its tests; fix the validator rather than substituting a different file format or simulating navigation. — why: The approved samples explicitly request HTML and follow the header link to /manage/; a generic gate rejecting either is not evidence that the product contract is wrong. (from run_de509aca-a6a)

## Product decisions
_(none yet)_

## Open issues
- 2026-12-09 · QA keeps finding: route-1:jtbd-e2e-failed:preview:memorial-page:sample:album-and-story:acceptance_failed:memorial-page:album-and-story: download 小麦.html: 2,942 bytes, text/html;charset=utf-8 (the file is not what it clai — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_0f8e2f8c-721)
- 2026-12-07 · The memorial HTML download still hits QA’s generic HTML-page rejection; Chromium 151 saved 小麦.html and reopened it offline with the expected Chinese text and two decoded 1880×1253 embedded photos, with no upload or outbo — why: The formal build passed; the release sample rejects the required format after recording the download, not because delivery failed. (from run_f7f69507-746)
- 2026-12-06 · Contact persistence remains unverified until separate preview and production D1 contact databases can be provisioned and tested. — why: The capacity dependency is separate from the acceptance gate; a local backend check passing does not establish remote persistence. (from run_a3533092-5be)

## Lessons
- 2026-12-06 · For a Git smart-HTTP 400 during this site's build-check push, retry the exact checked commit on the run branch with `git -c http.postBuffer=16777216 push` and verify the remote SHA before changing source. — why: The unchanged 3.67 MiB object set pushed successfully with the larger buffer. (from run_de509aca-a6a)
