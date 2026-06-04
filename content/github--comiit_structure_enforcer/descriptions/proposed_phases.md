# Proposed Phases: GitHub Commit Signal Enforcement Tool

## Purpose

This document expands the implementation phases for the GitHub Commit Signal Enforcement Tool. It is intended to guide development order, clarify acceptance criteria, and keep the MVP focused.

The central principle is:

> Build and stabilize local validation first, then layer GitHub enforcement and analytics on top.

---

## Phase Principles

- Keep the parser and validator independent from CLI, GitHub, and git hook concerns.
- Ship each phase as a usable increment.
- Prefer local developer feedback before remote enforcement.
- Stabilize the commit signal format before organization-wide rollout.
- Make enforcement strict enough to be useful but simple enough to adopt.
- Keep GitHub regex enforcement conservative; put richer validation in the local CLI.

---

## Phase 1: Core Parser and Validator

### Goal

Create the shared validation engine used by every other part of the tool.

### Scope

This phase should not depend on GitHub, git hooks, or CLI rendering. It should operate on plain commit message strings and configuration objects.

### Key Tasks

- Define core domain types:
  - signal name
  - signal state
  - parsed signal block
  - validation result
  - validation error
- Parse commit message text.
- Locate the `Signals:` section.
- Extract signal entries in the form:

  ```txt
  signal-name: state
  ```

- Stop parsing the signal block at the next top-level section.
- Validate required signals.
- Validate allowed states.
- Detect duplicate signals.
- Detect unknown signals when strict validation is enabled.
- Validate signal ordering when `strict_ordering: true`.
- Validate required sections such as `Reasoning:`.
- Optionally validate `Evidence:` when `require_evidence: true`.
- Produce structured validation errors with actionable messages.
- Add unit tests for valid and invalid commit messages.

### Suggested Files

```txt
src/parser.ts
src/validator.ts
src/types.ts
test/parser.test.ts
test/validator.test.ts
```

### Acceptance Criteria

- A valid commit message with all configured signals passes validation.
- A commit message without `Signals:` fails validation.
- Missing required signals are reported clearly.
- Invalid states are reported clearly.
- Duplicate signals are reported clearly.
- Out-of-order signals fail when strict ordering is enabled.
- Missing `Reasoning:` fails when `require_reasoning: true`.
- The validator returns structured data that the CLI can render later.

### Exit Condition

The project has a tested parser and validator that can be imported by CLI commands, hooks, regex generation, and query tooling.

---

## Phase 2: Config and CLI Foundation

### Goal

Create the initial command-line interface and configuration system.

### Scope

This phase should make the tool usable directly from the command line, even before hooks and GitHub integration exist.

### Key Tasks

- Set up the TypeScript project.
- Add package metadata and executable bin entry.
- Add CLI command routing.
- Implement config loading from `.commit-signals.yaml`.
- Add a default config when no project config exists.
- Validate config shape with a schema.
- Implement `commit-signals init`.
- Implement `commit-signals validate <file>`.
- Add clear human-readable validation output.
- Add optional JSON output for automation.
- Define stable exit codes:
  - `0`: valid / success
  - `1`: validation failed
  - `2`: configuration or usage error
- Add tests for config loading and CLI behavior.

### Suggested Files

```txt
src/cli.ts
src/config.ts
src/output.ts
examples/commit-signals.yaml
```

### CLI Commands Introduced

```bash
commit-signals init
commit-signals validate commit-message.txt
commit-signals validate .git/COMMIT_EDITMSG --json
```

### Acceptance Criteria

- Running `commit-signals init` creates `.commit-signals.yaml`.
- Running `commit-signals validate <file>` validates a commit message file.
- Invalid messages produce clear error output.
- Valid messages produce concise success output.
- Exit codes are reliable enough for hook usage.

### Exit Condition

A repository can initialize configuration and validate commit messages manually from the CLI.

---

## Phase 3: Local Git Hooks

### Goal

Add local developer ergonomics so malformed commit messages are caught before push or merge.

### Scope

This phase installs and manages local git hooks. The hooks should call the CLI rather than duplicate validation logic.

### Key Tasks

- Detect the git repository root.
- Detect the hooks directory safely, including worktree-compatible setups.
- Add `commit-signals hook install`.
- Install a `commit-msg` hook that runs:

  ```bash
  commit-signals validate "$1"
  ```

- Install a `prepare-commit-msg` hook that inserts a commit signal template when missing.
- Make hook installation idempotent.
- Avoid overwriting existing hooks without warning.
- Prefer managed marker blocks when modifying existing hooks.
- Support uninstall or repair behavior if practical.
- Ensure hook scripts are executable.
- Add integration tests using a temporary git repository.

### Suggested Files

```txt
src/hooks.ts
templates/commit-msg
templates/prepare-commit-msg
templates/commit-template.txt
```

### CLI Commands Introduced

```bash
commit-signals hook install
commit-signals hook uninstall
commit-signals hook status
```

`uninstall` and `status` can be deferred if needed, but they are useful for safe adoption.

### Acceptance Criteria

- `commit-signals hook install` installs hooks in a git repository.
- Re-running install does not duplicate hook contents.
- A malformed commit message fails locally.
- A valid commit message passes locally.
- The prepare hook does not duplicate the `Signals:` template.
- Existing hook files are preserved or clearly backed up.

### Exit Condition

Developers can opt into local enforcement and receive fast feedback before GitHub-side enforcement exists.

---

## Phase 4: Regex Generator

### Goal

Generate GitHub-compatible commit message regex patterns from the local configuration.

### Scope

The regex generator should support both flexible and strict patterns. It should be conservative because GitHub ruleset regex behavior may be less expressive than local validation.

### Key Tasks

- Generate a flexible regex that checks for a `Signals:` block with valid states.
- Generate a strict regex that checks for configured signals in configured order.
- Generate patterns from `.commit-signals.yaml` rather than hardcoded values.
- Escape signal names safely.
- Avoid advanced regex features that may not work reliably in GitHub rulesets.
- Add tests for generated regex patterns.
- Add documentation showing how to paste the regex into GitHub manually.

### Suggested Files

```txt
src/regex.ts
test/regex.test.ts
```

### CLI Commands Introduced

```bash
commit-signals regex --flexible
commit-signals regex --strict
```

Optional flags:

```bash
commit-signals regex --strict --json
commit-signals regex --strict --include-reasoning
```

### Acceptance Criteria

- Flexible regex matches valid signal blocks.
- Strict regex matches configured signals in configured order.
- Regex generation changes when config changes.
- Generated regex is printed in a copy-paste-friendly format.
- Tests cover valid, invalid, missing, and out-of-order cases.

### Exit Condition

Users can manually configure GitHub commit message validation using generated regex before the API bootstrapper exists.

---

## Phase 5: GitHub Ruleset Bootstrapper

### Goal

Automate GitHub repository and organization ruleset setup.

### Scope

This phase should create or update GitHub rulesets that enforce commit message structure through metadata restrictions.

### Key Tasks

- Authenticate with GitHub using either:
  - `GITHUB_TOKEN`
  - an existing `gh` CLI auth token
  - explicit token input
- Research and confirm exact GitHub ruleset API requirements before implementation.
- Add repository-level ruleset apply support.
- Add dry-run support.
- Add idempotent updates based on a stable ruleset name.
- Support active/evaluate/disabled modes if available.
- Print a summary of intended changes before applying.
- Add organization-level rollout support after repository-level behavior is stable.
- Support include/exclude repository filters for org rollout.
- Handle API permission errors clearly.

### Suggested Files

```txt
src/github.ts
src/auth.ts
```

### CLI Commands Introduced

```bash
commit-signals apply --repo owner/repo
commit-signals apply --repo owner/repo --dry-run
commit-signals apply --org my-org
commit-signals apply --org my-org --include 'service-*'
commit-signals apply --org my-org --exclude '*-archive'
```

### Acceptance Criteria

- Dry run shows the generated ruleset payload without modifying GitHub.
- Applying to a repository creates a commit-message regex ruleset.
- Re-applying updates the existing managed ruleset instead of creating duplicates.
- Missing permissions produce actionable errors.
- GitHub ruleset enforcement uses the generated regex from config.

### Exit Condition

A repository can be configured for GitHub-side commit signal enforcement with one command.

---

## Phase 6: Query and Analytics

### Goal

Make commit signals searchable and useful for historical analysis.

### Scope

Initial query support should operate on local git history. GitHub-backed queries and dashboards can come later.

### Key Tasks

- Read local git history with commit boundaries that are safe for multiline commit messages.
- Parse each commit message using the existing parser.
- Filter commits by signal/state expressions.
- Support date filters such as `--since` and `--until`.
- Support JSON output.
- Support table output for humans.
- Add summary mode for counts and trends.
- Handle commits without signals explicitly.
- Add tests around git log parsing.

### Suggested Git Log Format

Use explicit separators to avoid ambiguity:

```bash
git log --format='%H%x1f%an%x1f%aI%x1f%s%x1f%B%x1e'
```

### CLI Commands Introduced

```bash
commit-signals query understanding-gap=increased
commit-signals query operational-risk=increased --since 30d
commit-signals query test-confidence=decreased --json
commit-signals summary --since 90d
```

### Acceptance Criteria

- Query returns commits matching a single signal/state filter.
- Query supports multiple filters if implemented.
- JSON output is stable for downstream tooling.
- Summary output shows counts by signal and state.
- Commits without signal blocks are either omitted or reported according to a documented option.

### Exit Condition

Teams can inspect commit history for risk, confidence, understanding gap, and maintenance burden trends.

---

## Post-MVP Phases

### AI-Assisted Signal Suggestions

Potential capabilities:

- analyze staged diffs
- suggest signal states
- draft `Reasoning:`, `Changes:`, and `Evidence:` sections
- explain why each signal was suggested
- keep humans responsible for final commit content

### PR-Level Aggregation

Potential capabilities:

- summarize signals across commits in a pull request
- flag high-risk PRs
- generate PR comments
- detect mismatch between code changes and declared signals

### Remote Analytics

Potential capabilities:

- query GitHub repositories without local clones
- build organization-level trend reports
- visualize historical intent gap or operational risk over time

### Policy Profiles

Potential capabilities:

- strict profile for production repositories
- lightweight profile for prototypes
- custom signal vocabularies per repository type
- different enforcement levels by branch

---

## Recommended MVP Cut

The first useful MVP should include:

1. Phase 1: Core Parser and Validator
2. Phase 2: Config and CLI Foundation
3. Phase 3: Local Git Hooks
4. Phase 4: Regex Generator

Defer Phase 5 until the signal format has been exercised locally. Defer Phase 6 until commits with signals exist in real project history.
