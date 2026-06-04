---
id: aa89ed25-4487-4a00-92d2-8b91e4d8ffbe
status: archived
blocked_by: []
severity: high
tags:
  - zimaboard
  - tailscale
  - dns
  - resolv-conf
  - safety
created_at: 2026-05-24T00:00:00-07:00
updated_at: 2026-05-25T19:20:43-07:00
archived: true
archived_at: 2026-05-24T00:00:00-07:00
archive_reason: "Safety guardrail retained for reference; active DNS decisions now live in the DNS decision scratchpad."
---

# Previous DNS failure risk

## Issue
`/etc/resolv.conf` may have previously been overwritten to use only Tailscale DNS.

## Impact
If Tailscale DNS is unreachable or misconfigured, normal internet lookups such as `google.com` fail.

## Action
Start Tailscale with `sudo tailscale up --accept-dns=false` until resolver behavior is confirmed safe.
