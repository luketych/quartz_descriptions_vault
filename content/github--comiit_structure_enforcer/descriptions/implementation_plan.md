# Implementation Plan: GitHub Commit Signal Enforcement Tool

## Goal

Build a CLI-first tool that validates structured commit signal metadata, supports local developer workflows, and can bootstrap GitHub commit-message enforcement through repository or organization rulesets.

The implementation should keep one shared validation core and layer integrations around it.

---

## Recommended Stack

Use TypeScript/Node.js.

Suggested dependencies:

```bash
pnpm add commander zod yaml @octokit/rest simple-git chalk
pnpm add -D typescript tsx vitest eslint prettier
```

Why TypeScript:

- simple npm-based CLI distribution
- strong GitHub API support through Octokit
- straightforward YAML config parsing
- easy local git hook installation
- good cross-platform support

---

## Proposed Project Structure

```txt
.
├─ README.md
├─ package.json
├─ tsconfig.json
├─ src/
│  ├─ cli.ts
│  ├─ config.ts
│  ├─ parser.ts
│  ├─ validator.ts
│  ├─ regex.ts
│  ├─ hooks.ts
│  ├─ github.ts
│  └─ query.ts
├─ templates/
│  ├─ commit-msg
│  ├─ prepare-commit-msg
│  └─ commit-template.txt
├─ test/
│  ├─ parser.test.ts
│  ├─ validator.test.ts
│  └─ regex.test.ts
├─ examples/
│  └─ commit-signals.yaml
└─ descriptions/
   ├─ gh_commit_signal_enforcer_prd.md
   ├─ implementation_plan.md
   └─ proposed_phases.md
```

---

## Configuration

Default config file:

```txt
.commit-signals.yaml
```

Example:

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

## Core Architecture

```txt
commit-signals
├─ core validator
│  ├─ parse commit message
│  ├─ validate required Signals block
│  ├─ validate states/order/sections
│  └─ generate regex
│
├─ CLI
│  ├─ init
│  ├─ validate
│  ├─ regex
│  ├─ hook install
│  ├─ apply --repo / --org
│  └─ query
│
├─ Git hooks
│  ├─ prepare-commit-msg
│  └─ commit-msg
│
└─ GitHub adapter
   └─ create/update rulesets
```

The core validator should not depend on GitHub, git hooks, or CLI rendering. All integrations should call into the same parser and validator.

---

## CLI Commands

### `init`

Creates a default `.commit-signals.yaml` file and optionally installs local hooks.

```bash
commit-signals init
```

### `validate`

Validates a commit message file.

```bash
commit-signals validate .git/COMMIT_EDITMSG
```

Used by the `commit-msg` hook.

### `regex`

Generates a GitHub-compatible regex from config.

```bash
commit-signals regex --strict
commit-signals regex --flexible
```

### `hook install`

Installs local git hooks.

```bash
commit-signals hook install
```

### `apply`

Creates or updates GitHub repository or organization rulesets.

```bash
commit-signals apply --repo owner/repo
commit-signals apply --org my-org
```

### `query`

Searches local git history for signal state combinations.

```bash
commit-signals query understanding-gap=increased
commit-signals query operational-risk=increased
commit-signals query test-confidence=decreased --since 30d
```

---

## Local Git Hook Behavior

### `prepare-commit-msg`

Should insert a signal template when the commit message does not already include one.

Template:

```txt
Signals:
  understanding-gap: unknown
  historical-intent-gap: unknown
  maintenance-burden: unknown
  test-confidence: unknown
  operational-risk: unknown

Reasoning:
  

Changes:
  - 

Evidence:
  - 
```

### `commit-msg`

Should run:

```bash
commit-signals validate "$1"
```

This gives local feedback before GitHub rejects a commit or merge.

---

## GitHub Ruleset Strategy

Use GitHub repository or organization rulesets:

```txt
Rulesets
→ Metadata restrictions
→ Commit message regex requirement
```

Recommended approach:

- use GitHub rulesets as the hard enforcement layer
- keep GitHub regex simple and conservative
- perform richer validation locally through the CLI and hooks

GitHub should verify that required commit signal structure exists. The local validator should handle detailed checks such as exact ordering, required sections, unknown states, and helpful error messages.

---

## Regex Strategy

### Flexible Regex

Allows any valid signal names and states under a `Signals:` block.

```regex
(?m)^Signals:\n(?:  [a-z-]+: (increased|decreased|neutral|unknown)\n)+
```

### Strict Regex

Requires configured signals in configured order.

```regex
(?m)^Signals:\n  understanding-gap: (increased|decreased|neutral|unknown)\n  historical-intent-gap: (increased|decreased|neutral|unknown)\n  maintenance-burden: (increased|decreased|neutral|unknown)\n  test-confidence: (increased|decreased|neutral|unknown)\n  operational-risk: (increased|decreased|neutral|unknown)
```

The generated regex should be based on `.commit-signals.yaml`.

---

## Query Engine

Initial query support should parse local git history.

Implementation approach:

```bash
git log --format=%H%n%B%x00
```

Then parse each commit message and filter by signal criteria.

Example outputs:

```bash
commit-signals query maintenance-burden=increased
commit-signals query operational-risk=increased --json
commit-signals query historical-intent-gap=decreased --since 90d
```

Later versions can add GitHub-backed queries, PR-level aggregation, dashboards, and risk trend analytics.

---

## Implementation Phases

Detailed phase-by-phase planning, including tasks, acceptance criteria, risks, and exit conditions, is tracked in [Proposed Phases](./proposed_phases.md).

The list below is a concise implementation summary.

## Phase 1: Core Parser and Validator

Deliverables:

- parse commit message text
- extract `Signals:` block
- validate required signals
- validate allowed states
- validate required sections such as `Reasoning:`
- support strict ordering
- add unit tests

Success criteria:

```bash
commit-signals validate commit-message.txt
```

works with clear success/failure output.

---

## Phase 2: Config and CLI Foundation

Deliverables:

- load `.commit-signals.yaml`
- provide default config
- add `init`
- add `validate`
- structured exit codes
- readable CLI errors

Success criteria:

A new repo can run:

```bash
commit-signals init
commit-signals validate commit-message.txt
```

---

## Phase 3: Local Hooks

Deliverables:

- `prepare-commit-msg` template insertion
- `commit-msg` validation hook
- idempotent hook installation
- safe behavior when hooks already exist

Success criteria:

```bash
commit-signals hook install
```

installs hooks and malformed commits fail locally.

---

## Phase 4: Regex Generator

Deliverables:

- strict regex generation
- flexible regex generation
- tests for generated patterns
- documentation for GitHub usage

Success criteria:

```bash
commit-signals regex --strict
```

prints a GitHub-compatible regex derived from config.

---

## Phase 5: GitHub Ruleset Bootstrapper

Deliverables:

- authenticate using GitHub token or existing `gh` auth
- create/update repository rulesets
- optionally support organization rollout
- dry-run mode
- idempotent updates

Success criteria:

```bash
commit-signals apply --repo owner/repo
```

creates or updates a commit-message regex ruleset.

---

## Phase 6: Query and Analytics

Deliverables:

- parse local git history
- filter commits by signal/state
- support JSON output
- support date filters
- summarize signal trends

Success criteria:

```bash
commit-signals query operational-risk=increased
```

returns matching commits from local history.

---

## MVP Recommendation

Start with:

1. core validator
2. config loading
3. `validate`
4. `init`
5. `hook install`
6. `regex`

Defer GitHub ruleset automation until the commit signal format stabilizes through local usage.

---

## Open Questions

- Should `Evidence:` be required by default or only for risky changes?
- Should signal order always be strict?
- Should merge commits and revert commits be exempt?
- Should squash merge commit messages require aggregated signals?
- Should local hooks support interactive signal selection?
- Should AI-assisted signal suggestions be built into the CLI or kept separate?
