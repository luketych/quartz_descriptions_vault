---
id: 63310960-9297-4998-9157-27768946b205
status: resolved
blocked_by: []
severity: medium
tags:
  - zimaboard
  - tailscale
  - tailscaled
  - systemd
  - installation
  - service-path
  - path-hygiene
  - read-only-root
created_at: 2026-05-24T00:00:00-07:00
updated_at: 2026-05-25T19:34:19-07:00
resolved_at: 2026-05-25T19:34:19-07:00
---

# tailscaled service path is documented for read-only ZimaOS root

## Issue
The original concern was that `tailscaled` might not be installed or running as a systemd service. Host evidence proves that part is resolved: `tailscaled.service` exists, is enabled, and is active/running.

The follow-up concern was whether the service should be normalized to `/usr/local/sbin/tailscaled`. That strategy is not viable on this ZimaOS host because `/usr/local` is on a read-only filesystem. The chosen documented host path is therefore `/DATA/.local/bin/tailscaled`, which is itself a symlink to the persistent app binary under `/DATA/data/apps/tailscale/...`.

## Resolution
Issue resolved as a ZimaOS-specific path decision:

- `tailscaled.service` is systemd-managed.
- `tailscaled.service` is enabled.
- `tailscaled.service` is active/running.
- `ExecStart` uses `/DATA/.local/bin/tailscaled`.
- `/DATA/.local/bin/tailscaled` symlinks to the persistent Tailscale app binary.
- `/usr/local` cannot be used for symlinks because the filesystem is read-only.

Do **not** force the `/usr/local` strategy by remounting the root filesystem just for this cleanup. The current `/DATA/.local/bin` path is acceptable as long as it remains documented and survives boot.

## Current confirmed state

### Service unit
User-supplied ZimaOS host output shows `/etc/systemd/system/tailscaled.service` contains:

```ini
[Unit]
Description=Tailscale node agent
After=network.target

[Service]
Type=simple
ExecStart=/DATA/.local/bin/tailscaled \
  --state=/var/lib/tailscale/tailscaled.state \
  --socket=/var/run/tailscale/tailscaled.sock
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

### systemd state
The service is enabled and active:

```text
systemctl is-enabled tailscaled -> enabled
systemctl is-active tailscaled -> active
```

`systemctl status tailscaled --no-pager` shows:

```text
Loaded: loaded (/etc/systemd/system/tailscaled.service; enabled; preset: enabled)
Active: active (running) since Tue 2026-05-26 02:09:40 BST
Main PID: 3786 (tailscaled)
CGroup: /system.slice/tailscaled.service
└─3786 /DATA/.local/bin/tailscaled --state=/var/lib/tailscale/tailscaled.state --socket=/var/run/tailscale/tailscaled.sock
```

The unit file exists on the host:

```text
-rw-r--r-- 1 root root 289 May 24 03:19 /etc/systemd/system/tailscaled.service
```

### Binary paths
`/DATA/.local/bin` contains symlinks to the persistent app binaries:

```text
/DATA/.local/bin/tailscale -> /DATA/data/apps/tailscale/tailscale_1.82.5_amd64/tailscale
/DATA/.local/bin/tailscaled -> /DATA/data/apps/tailscale/tailscale_1.82.5_amd64/tailscaled
```

The persistent app binaries exist:

```text
-rwxr-xr-x /DATA/data/apps/tailscale/tailscale_1.82.5_amd64/tailscale
-rwxr-xr-x /DATA/data/apps/tailscale/tailscale_1.82.5_amd64/tailscaled
```

The expected `/usr/local` paths are missing:

```text
ls: cannot access '/usr/local/bin/tailscale': No such file or directory
ls: cannot access '/usr/local/sbin/tailscaled': No such file or directory
```

Attempting to create `/usr/local` paths failed because the filesystem is read-only:

```text
sudo mkdir -p /usr/local/bin /usr/local/sbin
mkdir: cannot create directory ‘/usr/local/bin’: Read-only file system
mkdir: cannot create directory ‘/usr/local/sbin’: Read-only file system
```

## Impact
This is no longer a “daemon not running” issue and no longer requires `/usr/local` normalization. The remaining operational rule is simply:

> On this ZimaOS host, Tailscale lives under persistent `/DATA` storage, and `/DATA/.local/bin` is the host-facing symlink location.

Docs/scripts should use either:

```text
/DATA/.local/bin/tailscale
/DATA/.local/bin/tailscaled
```

or rely on `PATH` only after confirming `/DATA/.local/bin` is present in the host shell PATH.

## Follow-up actions
No systemd service-path change is needed right now.

Recommended verification after the next reboot or Tailscale maintenance window:

```bash
systemctl is-enabled tailscaled
systemctl is-active tailscaled
systemctl status tailscaled --no-pager -l
ls -l /DATA/.local/bin/tailscale /DATA/.local/bin/tailscaled
```

Keep Issue 10 separate: Tailscale can be systemd-managed and still be logged out / `NeedsLogin`.

## Safety notes
Do not change DNS behavior while handling service/path cleanup. Keep Tailscale DNS recovery separate and continue to prefer:

```bash
tailscale up --accept-dns=false
```

until DNS/MagicDNS behavior is verified.

## Close condition
Met.

Host evidence shows:

```text
tailscaled.service is enabled
tailscaled.service is active/running
systemctl/service output shows ExecStart uses /DATA/.local/bin/tailscaled
/DATA/.local/bin/tailscaled symlinks to the persistent app binary
/usr/local is unavailable because the filesystem is read-only
```

Optional future verification: reboot the Zimaboard and confirm `tailscaled.service` returns to `enabled` and `active/running` using `/DATA/.local/bin/tailscaled`.
