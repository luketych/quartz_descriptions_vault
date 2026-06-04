---
id: 1a329bb8-90e3-479c-a078-b413a1c2ea0e
status: archived
blocked_by: []
severity: high
tags:
  - zimaboard
  - tailscale
  - dns
  - container
  - host-context
created_at: 2026-05-24T00:00:00-07:00
updated_at: 2026-05-25T19:20:43-07:00
archived: true
archived_at: 2026-05-24T00:00:00-07:00
archive_reason: "Known guardrail; keep as reference while active evidence collection lives in the host diagnostics scratchpad."
---

# Host vs container context is ambiguous

## Issue
It is not always clear whether commands are being run on the Zimaboard host or inside the Pi container.

## Impact
This can lead to incorrect conclusions about Tailscale, `/etc/resolv.conf`, systemd, and DNS state.

## Action
Before troubleshooting, confirm the shell context with `pwd`, `hostname`, `systemctl status`, and `ls -l /etc/resolv.conf`.
