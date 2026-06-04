---
title: Descriptions Vault
---

# Descriptions Vault

This Quartz site is a symlink-based publishing surface over the project description folders in `../obsidian_sync`.

## Linked project folders

- [[zimaboard--nfc_cards_migration/README|Zimaboard — NFC cards migration / Tailscale notes]]
- [[tech-radar/map|Tech Radar]]
- [[interesting_indexer/README|Interesting Indexer]]
- [[github--comiit_structure_enforcer/descriptions/gh_commit_signal_enforcer_prd|GitHub commit structure enforcer]]
- [[Et----catboost_mother_ensemble_model_poc/_1/README|CatBoost mother ensemble model POC]]

## Local workflow

```bash
cd quartz
npx quartz build --serve
```

The entries above are symlinks in `quartz/content/`, so edits made in the original project description folders are visible to Quartz immediately.
