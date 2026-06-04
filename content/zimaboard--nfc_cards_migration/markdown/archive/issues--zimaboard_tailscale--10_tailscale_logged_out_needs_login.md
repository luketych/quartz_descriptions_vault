---
id: df702fa0-e6ea-4c12-8827-bb3f0c5a99af
status: resolved
blocked_by: []
severity: high
tags:
  - zimaboard
  - tailscale
  - login
  - needs-login
  - blocker
created_at: 2026-05-25T19:20:43-07:00
updated_at: 2026-05-25T19:41:00-07:00
resolved_at: 2026-05-25T19:41:00-07:00
---

# Tailscale login restored

## Issue
The valid ZimaOS host diagnostics showed Tailscale was installed and `tailscaled` was running, but the node was logged out and had no current Tailscale IP.

## Resolution
Tailscale login was restored from the ZimaOS host using the documented `/DATA/.local/bin` binary path and the safe DNS flag:

```bash
sudo /DATA/.local/bin/tailscale up --accept-dns=false
```

The command returned:

```text
To authenticate, visit:

    https://login.tailscale.com/a/14516d7201ad26

Success.
```

After login, `tailscale status` showed the Zimaboard joined the tailnet with a Tailscale IP:

```text
100.77.194.84   zimaboard2           luketych@    linux   -
100.119.6.34    lukes-macbook-air    luketych@    macOS   -
100.97.55.15    oneplus-12r          luketych@    android -
100.76.208.28   zimaboard2-1         luketych@    linux   offline
```

This resolves the login / `NeedsLogin` blocker for DNS isolation work.

## DNS safety note
Login was performed with:

```text
--accept-dns=false
```

That means Tailscale was not allowed to take over the host resolver during login. The pasted resolver output still included public DNS:

```text
nameserver 8.8.4.4
```

The full resolver state should still be verified separately before any `--accept-dns=true` decision.

## What this unblocks
This unblocks [[issues--zimaboard_tailscale--07_tailscale_dns_failure_not_isolated]].

The next work is to compare direct Tailscale DNS with normal OS resolver lookup.

## Follow-up actions
Capture the remaining host output for DNS diagnosis:

```bash
/DATA/.local/bin/tailscale ip
/DATA/.local/bin/tailscale debug prefs
cat /etc/resolv.conf
```

Then run the Issue 07 DNS isolation tests.

## Close condition
Met.

Host evidence shows:

```text
tailscale up --accept-dns=false -> Success
tailscale status shows zimaboard2 at 100.77.194.84
```
