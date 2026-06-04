---
created_at: "2026-05-18"
updaed_at: "2026-05-22"
---

# Non-Standalone Technology Entries

Some useful things in Tech Radar are not standalone technologies.

Examples include:

- dotfiles repositories
- a user's collection of pi extensions
- a folder inside a larger repository
- examples, snippets, or configuration packs
- GitHub repositories that collect multiple small tools

These should be tracked differently from primary technologies.

## Default tier

Source collections usually belong in:

```text
main/tech--secondary/
```

They augment primary technologies, but they are not necessarily official primary entries themselves.

Promote an individual item to `main/tech--primary/` only when it becomes important enough to manage as a standalone technology.

## Naming convention

Because source collections often have naming conflicts, use collision-resistant slugs based on source location.

### Whole GitHub repository

```text
main/tech--secondary/github--OWNER--REPO/
```

Example:

```text
main/tech--secondary/github--ogulcancelik--pi-extensions/
```

### Folder inside a GitHub repository

```text
main/tech--secondary/github--OWNER--REPO--PATH--TO--FOLDER/
```

Example:

```text
main/tech--secondary/github--someuser--dotfiles--pi--extensions/
```

### Individual file inside a GitHub repository

```text
main/tech--secondary/github--OWNER--REPO--PATH--TO--FILE-STEM/
```

If the file name is ambiguous, include more of the path.

## Metadata fields

Source collection entries should include the normal metadata fields plus source-specific fields:

```yaml
name: "pi-extensions"
entry_type: "source_collection"
source_kind: "github_repository"
canonical_id: "github:ogulcancelik/pi-extensions"
url: "https://github.com/ogulcancelik/pi-extensions"
websites:
  - "https://github.com/ogulcancelik/pi-extensions"
git_url: "https://github.com/ogulcancelik/pi-extensions"
source_url: "https://github.com/ogulcancelik/pi-extensions"
source_owner: "ogulcancelik"
source_repo: "pi-extensions"
source_path: ""
category: "Developer Tools & Documentation"
subcategory: "Pi extension collection / source collection"
status_last_checked: "YYYY-MM-DD"
last_tickled: "YYYY-MM-DD"
```

For a folder inside a repo, set `source_path`:

```yaml
source_kind: "github_directory"
canonical_id: "github:OWNER/REPO/path/to/folder"
source_path: "path/to/folder"
source_url: "https://github.com/OWNER/REPO/tree/main/path/to/folder"
```

## `tracked_items.md`

Use `tracked_items.md` to list the individual things inside the collection.

This can include:

- extension names
- source paths
- what each item does
- whether an item deserves a primary entry later
- compatibility notes
- install or usage notes

## Why this matters

This avoids forcing every interesting folder, dotfile, or extension bundle into the same model as a standalone technology.

It also prevents naming collisions. Many repositories contain folders called `extensions`, `plugins`, `tools`, or `dotfiles`; source-based slugs make those entries stable and unambiguous.
