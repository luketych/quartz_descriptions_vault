# PRD: GitHub Commit Signal Enforcement Tool

## Overview

Build a GitHub-focused enforcement tool that ensures commit messages follow a structured "Signals" format.

The system should:

- enforce commit message structure using GitHub rulesets and regex validation
- provide tooling to bootstrap configuration across repositories
- optionally install local git hooks for developer ergonomics
- support querying and analytics around commit signals
- reduce historical intent gap in AI-assisted and human-assisted development workflows

---

# Problem Statement

Traditional commit messages capture:
- what changed

But they usually fail to capture:
- how system understanding changed
- whether maintenance burden increased
- whether operational risk changed
- whether the reasoning/history behind changes was preserved
- whether confidence in the system increased or decreased

This becomes significantly worse with:
- LLM-generated code
- autonomous coding agents
- large generated diffs
- squash merges
- rebases
- fast-moving codebases

As code generation velocity increases, teams accumulate:
- understanding gaps
- historical intent gaps
- maintenance burden
- operational uncertainty

without explicit tracking.

The goal of this project is to make these dimensions visible and enforceable at the commit layer.

---

# Core Concepts

## Commit Signals

Commit signals are structured metadata attached to commits describing how the change affects various dimensions of the system.

Example:

```txt
Signals:
  understanding-gap: increased
  historical-intent-gap: decreased
  maintenance-burden: increased
  test-confidence: neutral
  operational-risk: neutral
```

---

# Initial Signal Vocabulary

## understanding-gap

The gap between:
- current system complexity
and
- maintainer understanding of system behavior

---

## historical-intent-gap

The gap between:
- current system state
and
- the historical reasoning that produced it

---

## maintenance-burden

The ongoing cost of maintaining the system.

---

## test-confidence

Confidence that system behavior is validated.

---

## operational-risk

Risk of causing failures in real-world operation.

---

# Allowed Signal States

```txt
increased
decreased
neutral
unknown
```

---

# Example Commit Message

```txt
feat: add discovery tracking with Superlog HN example

Signals:
  understanding-gap: decreased
  historical-intent-gap: decreased
  maintenance-burden: increased
  architecture-risk: neutral
  test-confidence: neutral
  operational-risk: neutral

Reasoning:
  This commit formalizes the discovery/evolution/impact workflow and makes
  the system easier to understand and extend later.

Changes:
  - add Superlog as a primary technology entry discovered via Hacker News
  - capture discovery metadata, evolution log, and impact notes
  - document discovery/evolution/impact conventions in README
  - extend tickle review to show status and discovery fields
  - regenerate category and label indexes

Evidence:
  - indexes regenerated successfully
  - metadata visible in review flow
  - README updated with conventions
```

---

# Proposed System Architecture

## Components

### 1. GitHub Ruleset Bootstrapper

CLI tool that:
- authenticates with GitHub
- creates or updates repository rulesets
- applies commit message regex validation
- supports org-wide rollout

Example:

```bash
commit-signals apply --repo owner/repo
commit-signals apply --org my-org
```

---

### 2. Regex Generator

Generates GitHub-compatible commit message regex patterns.

---

### 3. Local Git Hook Installer

Installs:
- commit-msg
- prepare-commit-msg

Capabilities:
- auto-insert Signals template
- validate before commit
- interactive prompting

---

### 4. Query Engine

Examples:

```bash
commit-signals query understanding-gap=increased
commit-signals query operational-risk=increased
commit-signals query historical-intent-gap=decreased
```

---

# GitHub Ruleset Strategy

Use GitHub repository or organization rulesets:

```txt
Rulesets
→ Metadata restrictions
→ Commit message regex requirement
```

---

# Initial Regex Strategy

## Flexible Regex

```regex
(?m)^Signals:\n(?:  [a-z-]+: (increased|decreased|neutral|unknown)\n)+
```

## Strict Regex

```regex
(?m)^Signals:\n  understanding-gap: (increased|decreased|neutral|unknown)\n  historical-intent-gap: (increased|decreased|neutral|unknown)\n  maintenance-burden: (increased|decreased|neutral|unknown)\n  test-confidence: (increased|decreased|neutral|unknown)\n  operational-risk: (increased|decreased|neutral|unknown)
```

---

# Configuration Example

```yaml
signals:
  - understanding-gap
  - historical-intent-gap
  - maintenance-burden
  - test-confidence
  - operational-risk

states:
  - increased
  - decreased
  - neutral
  - unknown

require_reasoning: true
require_evidence: false
strict_ordering: true
```

---

# Future Ideas

- AI-assisted signal suggestions
- Entire.io integration
- PR-level aggregation
- Risk trend analytics
- Historical intent gap visualization
- Maintenance burden graphs

---

# Success Metrics

## Short-Term

- successful ruleset rollout
- commit validation works reliably
- hooks reduce malformed commits

## Long-Term

- improved architectural archaeology
- lower historical intent gap
- better onboarding
- searchable evolution history
