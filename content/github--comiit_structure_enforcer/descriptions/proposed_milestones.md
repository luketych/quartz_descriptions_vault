# Proposed Milestones: GitHub Commit Signal Enforcement Tool

## Purpose

Milestones define measurable project states that are useful for review, verification, and deciding what to do next.

Phases describe work to perform. Milestones describe states we have reached.

A milestone should answer:

- What can we now do?
- How do we verify it?
- What did we learn?
- What decision should we make before continuing?

---

## Milestone Principles

- Milestones are review gates, not just deadlines.
- Each milestone should produce a concrete artifact or working behavior.
- Each milestone should include verification steps.
- Each milestone should create an opportunity to adjust the product, signal vocabulary, strictness, or rollout plan.
- A milestone can span multiple implementation phases, and a phase can contribute to multiple milestones.

---

## M0: Product Shape Confirmed

### State Reached

The team has agreed on the initial shape of commit signals and enforcement behavior.

### Verification Questions

Can we clearly answer:

- Which signals are required?
- Which states are allowed?
- Is `Reasoning:` required?
- Is `Evidence:` required?
- Is signal order strict?
- Are merge commits exempt?
- Are revert commits exempt?
- How should squash merge commits be handled?
- What should GitHub enforce versus what should local validation enforce?

### Artifacts

- Updated PRD
- Updated implementation plan
- Initial `.commit-signals.yaml` example

### Review Discussion

- Are the initial signals too broad, too narrow, or just right?
- Does the format feel practical for real commits?
- Should any signals be renamed before implementation begins?
- What is the minimum useful enforcement policy?

### Exit Criteria

- Required signals and allowed states are documented.
- Required sections are documented.
- Initial local-versus-GitHub enforcement boundaries are documented.

---

## M1: Local Validator Works

### State Reached

The core parser and validator can validate commit messages outside of git hooks and GitHub.

### Verification Commands

```bash
commit-signals validate commit-message.txt
commit-signals validate valid-example.txt
commit-signals validate invalid-example.txt
```

### Verification Cases

The validator should correctly handle:

- valid commit messages
- missing `Signals:` block
- missing required signal
- invalid signal state
- duplicate signal
- unknown signal
- out-of-order signal when strict ordering is enabled
- missing `Reasoning:` when required
- missing `Evidence:` when required

### Artifacts

- Parser implementation
- Validator implementation
- Unit tests
- Valid and invalid example commit messages

### Review Discussion

- Are validation errors clear enough for developers?
- Is strict ordering useful or annoying?
- Should any validation rule be warning-only?
- Are the defaults appropriate?

### Exit Criteria

- Validator tests pass.
- Valid examples pass.
- Invalid examples fail with actionable messages.
- CLI exit codes are suitable for automation.

---

## M2: Repository Can Self-Enforce Locally

### State Reached

A repository can initialize commit signal configuration and install local git hooks.

### Verification Commands

```bash
commit-signals init
commit-signals hook install
git commit
```

### Verification Cases

- `.commit-signals.yaml` is created if missing.
- `prepare-commit-msg` inserts a template when appropriate.
- `prepare-commit-msg` does not duplicate an existing `Signals:` block.
- `commit-msg` rejects invalid messages.
- `commit-msg` accepts valid messages.
- Re-running hook installation is safe and idempotent.
- Existing hooks are not destroyed unexpectedly.

### Artifacts

- Config initialization command
- Hook installer
- Hook templates
- Temporary-repo integration tests

### Review Discussion

- Is the generated commit template helpful?
- Does local enforcement interrupt normal workflows too much?
- Should hooks be opt-in or installed by default during `init`?
- Should interactive prompting be added later?

### Exit Criteria

- A clean repository can self-enforce locally.
- Developers get useful feedback before pushing.
- Hook installation is reversible or at least safely managed.

---

## M3: GitHub Regex Is Usable Manually

### State Reached

The tool can generate GitHub-compatible commit message regex patterns from configuration.

### Verification Commands

```bash
commit-signals regex --strict
commit-signals regex --flexible
```

### Verification Cases

- Strict regex requires configured signals in configured order.
- Flexible regex allows valid signal blocks without requiring exact ordering.
- Regex reflects changes to `.commit-signals.yaml`.
- Regex matches known valid examples.
- Regex rejects known invalid examples where practical.
- Regex can be manually added to a GitHub ruleset.

### Artifacts

- Regex generator
- Regex tests
- Documentation for manual GitHub setup

### Review Discussion

- Is the strict regex too brittle for GitHub rulesets?
- Should GitHub only enforce presence of a `Signals:` block?
- Are local validation and GitHub validation boundaries still right?
- Should the regex include `Reasoning:` or keep that local-only?

### Exit Criteria

- Generated regex is copy-paste usable.
- Manual GitHub ruleset setup is documented.
- Local validation remains the source of rich error messages.

---

## M4: GitHub Ruleset Automation Works

### State Reached

The tool can create or update GitHub commit-message rulesets for a repository.

### Verification Commands

```bash
commit-signals apply --repo owner/repo --dry-run
commit-signals apply --repo owner/repo
```

### Verification Cases

- Dry run shows the intended GitHub ruleset payload.
- Apply creates a managed ruleset when none exists.
- Re-applying updates the existing managed ruleset rather than duplicating it.
- Invalid permissions are reported clearly.
- Generated ruleset uses the configured regex.
- GitHub rejects malformed commit messages according to the ruleset.

### Artifacts

- GitHub authentication support
- GitHub ruleset API adapter
- Dry-run mode
- Repository ruleset apply command

### Review Discussion

- Should org-wide rollout be enabled now or deferred?
- Should rulesets start in evaluate mode before active enforcement?
- Which branches should be protected first?
- Should enforcement vary by repository type?

### Exit Criteria

- One repository can be configured automatically.
- Re-applying is idempotent.
- The enforcement behavior is verified on GitHub.

---

## M5: Organization Rollout Is Safe

### State Reached

The tool can apply commit signal rulesets across multiple repositories with controls for safety.

### Verification Commands

```bash
commit-signals apply --org my-org --dry-run
commit-signals apply --org my-org --include 'service-*'
commit-signals apply --org my-org --exclude '*-archive'
```

### Verification Cases

- Dry run lists affected repositories.
- Include and exclude filters work as expected.
- Failed repositories are reported without hiding successful updates.
- Existing managed rulesets are updated idempotently.
- Archived or disabled repositories can be excluded.

### Artifacts

- Organization rollout command
- Include/exclude filtering
- Rollout summary reporting

### Review Discussion

- Which repositories should be included first?
- Should rollout be staged by team, risk level, or repository type?
- Should enforcement start as advisory/evaluate before active blocking?
- What support documentation do developers need?

### Exit Criteria

- Org-wide rollout can be previewed safely.
- A limited repository subset can be updated successfully.
- Failures are understandable and recoverable.

---

## M6: Commit Signal History Becomes Queryable

### State Reached

Commit signal metadata can be queried from local git history.

### Verification Commands

```bash
commit-signals query operational-risk=increased
commit-signals query historical-intent-gap=decreased --since 90d
commit-signals query test-confidence=decreased --json
commit-signals summary --since 30d
```

### Verification Cases

- Query returns matching commits.
- Query supports date filters.
- Query supports JSON output.
- Summary output counts signal states.
- Commits without signal blocks are handled predictably.
- Parsing handles multiline commit messages safely.

### Artifacts

- Git history parser
- Query command
- Summary command or summary mode
- JSON output schema

### Review Discussion

- Are queries revealing useful information?
- Which signals are most actionable?
- Should additional analytics be prioritized?
- Should GitHub-backed querying be added?

### Exit Criteria

- Teams can inspect historical risk, confidence, burden, and understanding trends locally.
- Query output is stable enough for scripts or dashboards.

---

## M7: Adoption Review

### State Reached

The tool has been used in real commits long enough to evaluate whether it improves commit history and team understanding.

### Verification Inputs

- Recent commits using signal metadata
- Developer feedback
- Validation failure patterns
- Query results
- Examples of useful historical lookup

### Review Questions

- Are developers filling out signals accurately?
- Are signals too burdensome?
- Are any signals consistently misunderstood?
- Are any signals missing?
- Is `unknown` overused?
- Does `Reasoning:` improve historical intent?
- Is GitHub enforcement too strict, too weak, or appropriate?
- Are queries producing useful insight?

### Possible Decisions

- Adjust signal vocabulary.
- Change default required sections.
- Relax or tighten GitHub regex enforcement.
- Add AI-assisted signal suggestions.
- Add PR-level aggregation.
- Add reporting dashboards.
- Expand organization rollout.

### Exit Criteria

- The team has decided whether to continue, adjust, expand, or pause the project.
- Follow-up priorities are documented.

---

## Milestone-to-Phase Mapping

| Milestone | Primary Related Phase(s) |
| --- | --- |
| M0: Product Shape Confirmed | Planning / Phase 1 input |
| M1: Local Validator Works | Phase 1, Phase 2 |
| M2: Repository Can Self-Enforce Locally | Phase 2, Phase 3 |
| M3: GitHub Regex Is Usable Manually | Phase 4 |
| M4: GitHub Ruleset Automation Works | Phase 5 |
| M5: Organization Rollout Is Safe | Phase 5 extension |
| M6: Commit Signal History Becomes Queryable | Phase 6 |
| M7: Adoption Review | Post-MVP / Product review |

---

## Recommended First Review Sequence

1. Complete M0 before implementation.
2. Build toward M1 as the first technical milestone.
3. Use M2 to test developer workflow friction.
4. Use M3 before implementing GitHub API automation.
5. Only proceed to M4/M5 after the signal format feels stable.
6. Use M6 once enough real commits exist to query.
7. Use M7 to decide whether the system is improving historical intent and operational clarity.
