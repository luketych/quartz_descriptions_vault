---
created_at: "2026-05-14"
updaed_at: "2026-05-22"
---

# Project Evolution

## From bookmark list to semantic memory

Tech-Radar began as a way to preserve interesting technologies before they disappeared into bookmarks, browser tabs, forgotten repositories, or scattered notes.

At first, the project looked like it might become a technology catalog: a list of tools, frameworks, repositories, and systems worth remembering. But the deeper need was not just storage. The real problem was preserving the **semantic meaning** of why something mattered at the moment it was discovered.

Over time, the project evolved from:

> a list of technologies I find interesting

into:

> a Markdown-native semantic memory system for evolving technical cognition.

The project is now less about collecting links and more about preserving the relationships, questions, intuitions, comparisons, and future research paths that surround those links.

## The original problem

The internet constantly produces too many things to remember clearly:

- repositories
- frameworks
- libraries
- SaaS products
- papers
- trends
- architectural patterns
- half-formed ideas
- examples that might become useful later

Interesting technologies are often rediscovered accidentally because the original reason they mattered was never captured. A bookmark can preserve a URL, but it usually does not preserve the reasoning context.

The core problem became:

> How do we preserve semantic meaning over time?

## Early instinct: explicit ontology

The first instinct was to encode relationships directly through structures like:

- ontology files
- semantic maps
- graph-like folders
- explicit relationship documents
- categorized technology groups
- local relationship indexes

The assumption was that LLMs might reason better if the repository itself manually encoded more relationships.

That idea was useful, but it also risked creating a maintenance burden. Perfect ontologies are expensive to maintain, and premature schema design can make capture slower and less natural.

## Realization: LLMs can infer a lot dynamically

A key realization was that LLMs already contain substantial latent knowledge about common technologies and ecosystems.

A simple curated cluster like:

- Grafana
- OpenTelemetry
- Loki
- Jaeger
- Prometheus

already activates a broader conceptual neighborhood inside an LLM:

- observability
- metrics
- logs
- traces
- telemetry
- distributed systems
- monitoring stacks
- instrumentation

This shifted the project away from trying to manually encode every relationship.

The philosophy became:

> Maintain lightweight semantic anchors and let LLMs infer temporary structures dynamically.

## Markdown became the interface

Markdown emerged as the ideal substrate because it is:

- human-readable
- AI-readable
- portable
- git-friendly
- local-first
- diffable
- composable
- flexible
- future-proof

This became a foundational rule:

> Markdown is the interface.

The repository should remain understandable as plain files and folders, without requiring a database, proprietary app, or specialized knowledge system.

## Shift from taxonomy-first to note-first

The system initially risked becoming too taxonomy-heavy. If every technology needed perfect categories, perfect relationships, and a stable ontology before being added, the system would discourage capture.

The philosophy shifted toward:

> Structure should emerge from notes, not precede them.

Instead of manually maintaining a single grand ontology, the project now favors:

- local notes
- simple metadata
- rough labels
- human intuition
- generated indexes
- temporary ontologies
- LLM-assisted synthesis

This supports the pattern:

> Write locally. Generate globally.

Each technology entry should contain enough local semantic richness to be useful on its own. Higher-order structures can then be generated from those local files when needed.

## Human signal became central

The most valuable information in the system is not always the official metadata. It is often the human signal around the technology:

- Why did this seem worth saving?
- What question did it trigger?
- What did it remind me of?
- What might it replace?
- What might it connect to?
- What architecture idea does it suggest?
- What should I investigate later?

This is why files like `humanish--why_saved.md`, `humanish--notes_and_questions.md`, and `humanish--possible_use_cases.md` matter. They preserve the subjective salience that made the technology cross the threshold from noise into memory.

## Questions as stored curiosity

Questions are treated as first-class knowledge because they preserve unresolved thought.

A question is not just missing information. It is a stored research vector.

Questions capture:

- curiosity
- uncertainty
- semantic tension
- possible future comparisons
- open architectural directions
- reasons to revisit a technology later

This is why notes and questions were eventually merged into paired scratchpad files:

- `humanish--notes_and_questions.md`
- `llm--notes_and_questions.md`

The goal is not to keep these perfectly polished. The goal is to preserve useful thinking while research is happening.

## Separation of humanish and LLM-generated material

The project now distinguishes between human-authored and LLM-generated surfaces.

Humanish files preserve personal judgment, intuition, and unresolved thought:

- `humanish--why_saved.md`
- `humanish--notes_and_questions.md`
- `humanish--one_line_summary.md`
- `humanish--possible_use_cases.md`
- `humanish--relationship_notes.md`
- `humanish--community.md`

LLM files preserve generated scaffolding, first-pass summaries, and research scratch work:

- `llm--one_line_summary.md`
- `llm--possible_use_cases.md`
- `llm--relationship_notes.md`
- `llm--interesting_features.md`
- `llm--community.md`
- `llm--notes_and_questions.md`

This distinction helps avoid confusing generated synthesis with personal conviction.

## Technology tiers: primary, secondary, tertiary

The repository evolved from a single `technologies/` folder into three knowledge tiers:

- `main/tech--primary/`
- `main/tech--secondary/`
- `main/tech--tertiary/`

These are analogous to primary, secondary, and tertiary knowledge.

### `main/tech--primary/`

Primary technologies are officially managed entries in the system. They have structured files, metadata, notes, labels, relationships, and generated indexes.

### `main/tech--secondary/`

Secondary technologies are not yet officially managed as primary entries, but they may be important because they relate to, augment, explain, or support the primary technologies.

They are useful for remembering adjacent context without prematurely promoting everything into the primary set.

### `main/tech--tertiary/`

Tertiary technologies are even more peripheral. They may be edge references, distant analogies, or weak signals that could matter later.

This tier makes it possible to preserve faint context without overloading the primary knowledge base.

## Generated knowledge

The project now treats many higher-order structures as generated artifacts rather than hand-maintained truth.

Generated files live in `main/generated/` and currently include:

- category indexes
- label indexes
- tag clouds
- interactive HTML visualizations
- temporary ontologies

The category and label generator is implemented in:

```text
code/scripts/build_categories_index.py
```

It reads from `main/tech--primary/` and produces generated views such as:

```text
main/generated/categories.md
main/generated/labels.md
main/generated/labels_tag_cloud.md
main/generated/labels_tag_cloud.html
```

This keeps the source files simple while still allowing richer navigation and visualization.

## Temporary ontologies

A major design decision is that ontologies should often be temporary.

For example, the observability ontology was generated as:

```text
main/generated/ontology--observability.md
main/generated/ontology--observability.mmd
main/generated/ontology--observability.html
```

This ontology is useful, but it is not intended to become the permanent source of truth. It is a generated semantic projection over the current primary entries.

This supports the philosophy:

> Tertiary knowledge should mostly be generated.

Temporary ontologies can be rebuilt, changed, discarded, or regenerated as the underlying notes improve.

## Current architecture

The current structure is roughly:

```text
README.md
code/
  scripts/
    build_categories_index.py
    tickle_review.py
descriptions/
  project_evolution.md
  non_standalone_technology_entries.md
  potentially_useful_queries.md
  ideas-notes/
main/
  generated/
    categories.md
    labels.md
    labels_tag_cloud.md
    labels_tag_cloud.html
    tickle_review.html
    ontology--observability.*
  tech--primary/
    <technology>/
      metadata.yaml
      rough_labels.md
      alternative_technologies.md
      related_technologies.md
      discovery.md
      evolution_log.md
      impact_notes.md
      humanish--*.md
      llm--*.md
  tech--secondary/
  tech--tertiary/
```

The source of truth remains local Markdown and YAML. Generated artifacts are useful views over that source material.

## Current philosophy

The project currently follows these principles:

- Keep capture friction low.
- Prefer semantic richness over rigid structure.
- Preserve human intuition.
- Use Markdown as the durable interface.
- Keep metadata lightweight.
- Let labels be rough and revisable.
- Generate global structures from local notes.
- Treat ontologies as temporary unless proven otherwise.
- Separate human judgment from LLM-generated scaffolding.
- Optimize for rediscovery, not database purity.
- Use LLMs as synthesis partners over long time horizons.

## Conceptual summary

Tech-Radar is becoming:

> a local-first, Markdown-native, AI-assisted semantic memory garden for technologies, ideas, questions, projects, and evolving technical cognition.

It is not primarily:

- a bookmark manager
- a static taxonomy
- a graph database
- a rigid ontology
- a documentation portal

It is better understood as:

- a semantic garden
- a rediscovery system
- a cognition capture tool
- a local knowledge substrate
- a collaboration surface between humans and LLMs

The core bet is that small, semantically rich notes can become powerful when combined with generation, search, synthesis, and periodic reflection.
