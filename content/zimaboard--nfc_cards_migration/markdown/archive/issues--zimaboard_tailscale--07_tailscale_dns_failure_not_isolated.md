---
id: 9f2fd2ea-cd37-483f-bb7c-88bc240d6e2f
status: resolved
blocked_by: []
severity: medium
tags:
  - zimaboard
  - tailscale
  - dns
  - magicdns
  - diagnosis
created_at: 2026-05-24T00:00:00-07:00
updated_at: 2026-05-26T00:00:00-07:00
resolved_at: 2026-05-26T00:00:00-07:00
---

# Tailscale DNS failure is isolated to OS resolver routing

## Resolution
Direct Tailscale DNS is working. The remaining failure is the normal host OS resolver path.

Host-captured tests showed that querying Tailscale DNS directly at `100.100.100.100` resolves MagicDNS names, while the normal OS resolver sends the same names to Google DNS from NetworkManager-managed `/etc/resolv.conf` and receives `NXDOMAIN`.

This isolates the problem to resolver integration/routing, not Tailscale DNS or MagicDNS itself.

## Issue
It is not yet clear whether Tailscale DNS itself is failing or whether the OS resolver is not routing queries to Tailscale DNS.

## Origin / why this existed
This issue came from a layer-confusion risk during Tailscale/MagicDNS troubleshooting. A tailnet hostname can fail for at least two different reasons:

1. Tailscale DNS/MagicDNS itself is not answering or does not know the name.
2. The ZimaOS host resolver is not sending tailnet-name queries to Tailscale DNS.

Those are different failure layers. Fixing the wrong layer can waste time or make DNS less safe.

## Why it is important
This issue separates direct Tailscale DNS behavior from host resolver behavior. That distinction is especially important because Issue 05 proved the host resolver is NetworkManager-managed, not `systemd-resolved`.

If a direct query to Tailscale DNS works, then Tailscale DNS is basically functional and the remaining problem is host resolver integration. If the direct query fails while the node is logged in, then the problem is upstream of NetworkManager and probably belongs in MagicDNS/admin DNS state or tailnet-name selection.

## Current state
The previous blocker, [[issues--zimaboard_tailscale--10_tailscale_logged_out_needs_login]], is resolved.

Tailscale login was restored with:

```bash
sudo /DATA/.local/bin/tailscale up --accept-dns=false
```

`tailscale status` now shows:

```text
100.77.194.84   zimaboard2           luketych@    linux   -
100.119.6.34    lukes-macbook-air    luketych@    macOS   -
100.97.55.15    oneplus-12r          luketych@    android -
100.76.208.28   zimaboard2-1         luketych@    linux   offline
```

The DNS isolation test has now been run and confirms direct Tailscale DNS works while the normal OS resolver path fails.

## Known host facts

```text
hostname=ZimaBoard2
context_warning=none_detected
PID 1: systemd
/etc/resolv.conf -> /run/NetworkManager/resolv.conf
nameserver 8.8.8.8
nameserver 8.8.4.4
systemd-resolved: not installed
resolvectl: not found
tailscale version: 1.82.5
tailscale status: logged in as zimaboard2 at 100.77.194.84
```

## Test plan

Run these from the ZimaOS host, not from the Pi/container runtime.

### 1. Capture Tailscale DNS prefs and tailnet DNS name

```bash
/DATA/.local/bin/tailscale ip
/DATA/.local/bin/tailscale debug prefs
/DATA/.local/bin/tailscale status --json | grep -E '"DNSName"|"MagicDNSSuffix"'
cat /etc/resolv.conf
```

### 2. Test direct Tailscale DNS

Use the MagicDNS/full tailnet name for a known online device, likely one of:

```text
zimaboard2
lukes-macbook-air
oneplus-12r
```

Example shape:

```bash
dig @100.100.100.100 lukes-macbook-air.your-tailnet.ts.net
```

If `dig` is missing, use an available equivalent or install DNS tooling:

```bash
nslookup lukes-macbook-air.your-tailnet.ts.net 100.100.100.100
```

### 3. Compare with normal OS resolver lookup

Use the same full tailnet name:

```bash
getent hosts lukes-macbook-air.your-tailnet.ts.net
```

## Interpretation

- **Direct `dig @100.100.100.100 ...` works, normal resolver lookup fails:** Tailscale DNS works; NetworkManager/resolver routing is the likely problem.
- **Direct `dig @100.100.100.100 ...` fails while logged in:** investigate MagicDNS/admin DNS settings, tailnet DNS suffix, and `tailscale debug prefs`.
- **Both work:** this issue can be resolved; remaining work is documenting the working resolver path.

## Host-captured test results

Tailnet DNS suffix and node names were captured from the host:

```text
DNSName: zimaboard2.tailfb32cd.ts.net.
MagicDNSSuffix: tailfb32cd.ts.net
DNSName: oneplus-12r.tailfb32cd.ts.net.
DNSName: lukes-macbook-air.tailfb32cd.ts.net.
DNSName: zimaboard2-1.tailfb32cd.ts.net.
```

Tailscale preferences showed the node is logged in and running, but not accepting Tailscale DNS into the OS resolver:

```text
WantRunning: true
LoggedOut: false
CorpDNS: false
RouteAll: false
```

Direct Tailscale DNS queries succeeded:

```text
nslookup lukes-macbook-air.tailfb32cd.ts.net 100.100.100.100
-> Address: 100.119.6.34

nslookup zimaboard2.tailfb32cd.ts.net 100.100.100.100
-> Address: 100.77.194.84
```

Normal OS resolver lookups failed for the same names:

```text
getent hosts lukes-macbook-air.tailfb32cd.ts.net; echo "rc=$?"
-> rc=2

getent hosts zimaboard2.tailfb32cd.ts.net; echo "rc=$?"
-> rc=2

nslookup lukes-macbook-air.tailfb32cd.ts.net
-> Server: 8.8.8.8
-> NXDOMAIN

nslookup zimaboard2.tailfb32cd.ts.net
-> Server: 8.8.8.8
-> NXDOMAIN
```

`/etc/resolv.conf` remains NetworkManager-generated with public Google DNS only:

```text
# Generated by NetworkManager
nameserver 8.8.8.8
nameserver 8.8.4.4
```

## Close condition

Met.

The project has host-captured comparison evidence showing direct Tailscale DNS works and normal OS resolver lookup fails for the same MagicDNS names.
