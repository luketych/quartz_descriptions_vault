---
id: 563207c4-1b44-491b-87f7-4505cb42b56b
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
archive_reason: "Known historical context; active work should proceed from host diagnostics and pi-mono/qmux setup notes."
---

# Pi is running inside a container

## Issue
Pi starts in `/work` inside a container. This environment cannot directly manage the Zimaboard host's systemd, tailscaled, network interfaces, or real resolver config.

## Impact
Commands run here may inspect or modify the container, not the Zimaboard host.

## Action
Run host-level Tailscale and DNS commands from the Zimaboard host shell.
