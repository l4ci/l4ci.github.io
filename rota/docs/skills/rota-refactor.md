---
layout: rota/doc
title: "/rota-refactor"
description: "Review the architecture and file refactor issues; --map drafts the map."
permalink: /rota/docs/skills/rota-refactor/
source: docs/skills/rota-refactor.md
skill: rota-refactor
---
{% raw %}
Architecture review. Explores the codebase (or one area, `/rota-refactor internal/cli`) for friction using one vocabulary (module, interface, depth, seam, adapter, leverage, locality) and a few heuristics (the deletion test, the interface as the test surface, one adapter is a hypothetical seam). It reads the glossary, knowledge and decisions first, ranks candidates Strong / Worth exploring / Speculative, and files each as a `refactor`-labelled issue with a `## Acceptance` section, deduped against open and closed issues. It changes no code by default.

Every run also applies a less-code lens in the same pass and under the same 8 to 12 finding cap, with no flag. It looks for code to delete, reuse, replace with the standard library, collapse, merge or split by job. Each finding carries an estimated net line change, an impact tier (must, should, nice) with an "if skipped" line, and the report sums the line changes. The smaller-diff fix wins, and small findings in one package directory are batched into one issue.

Exploration is split into fixed file slices, one explorer each, and the report opens with `Coverage: <files read>/<target count>`. A parity lens compares the rules both sides of a seam implement (two adapters, client and server, two routes or codecs) and reports each mismatch with a concrete input. The `Not checked:` list is saved, and the next run on the same target reads those files first.

Before filing, each finding needs one concrete case (an input or situation and what goes wrong) that still holds at the current base branch and that no recently closed issue has settled; the rest are dropped. A finding that merges or moves code lists under `## Behaviour to keep` every check, error path and report each copy does today. A claim that code is unused covers tests, smoke sections, docs and skill text, embedded files and string-registered names, not only callers. The report ends with a `Not checked:` line naming what the review did not read.

Flags: `--fix` implements the candidates you pick (parallel workers, verification, one commit; `refactor.confirmBeforeExecute` gates it), `--designs` drafts competing interfaces for structural candidates, `--interactive` lets you choose which to file. Several workers can each review one area in a round.
{% endraw %}
