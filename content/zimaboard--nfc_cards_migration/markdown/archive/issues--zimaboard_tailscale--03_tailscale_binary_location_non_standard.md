---
id: 06206491-a53e-4e4b-9166-c4ccc1dcf65a
status: mitigated
blocked_by: []
severity: medium
tags:
  - zimaboard
  - tailscale
  - cli
  - installation
  - zimaos
created_at: 2026-05-24T00:00:00-07:00
updated_at: 2026-05-25T19:34:19-07:00
archived: true
archived_at: 2026-05-24T00:00:00-07:00
archive_reason: "ZimaOS static binary install is acceptable; host-facing symlinks now expose tailscale/tailscaled under /usr/local."

---
# Tailscale binary location is non-standard

## Superseding host evidence: `/usr/local` is read-only

Later host output showed the `/usr/local` symlink strategy is not viable on this ZimaOS host:

```text
sudo mkdir -p /usr/local/bin /usr/local/sbin
mkdir: cannot create directory ‘/usr/local/bin’: Read-only file system
mkdir: cannot create directory ‘/usr/local/sbin’: Read-only file system
```

The current accepted host-facing path is `/DATA/.local/bin`, where:

```text
/DATA/.local/bin/tailscale -> /DATA/data/apps/tailscale/tailscale_1.82.5_amd64/tailscale
/DATA/.local/bin/tailscaled -> /DATA/data/apps/tailscale/tailscale_1.82.5_amd64/tailscaled
```

See [[issues--zimaboard_tailscale--04_tailscaled_service_uses_non_standard_binary_path]].

## Resolution summary
The issue was valid and is now mitigated.

Tailscale was installed from static binaries under persistent data storage instead of from a system package. On ZimaOS, this is acceptable because a normal package-manager workflow may not be available or desirable. The important fix is that the manually installed binaries are now exposed through standard host-facing paths.

## Verified real binaries

```text
/DATA/data/apps/tailscale/tailscale_1.82.5_amd64/tailscale
/DATA/data/apps/tailscale/tailscale_1.82.5_amd64/tailscaled
```

Version:

```text
1.82.5
```

## Previous problem
Tailscale was discoverable in some host/user shells via:

```text
/DATA/.local/bin/tailscale
```

but this was not visible in all execution contexts, including the Pi agent/container environment.

The Pi agent initially missed Tailscale because its `PATH` was:

```text
/root/.pi/agent/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
```

and did not include:

```text
/DATA/.local/bin
```

Also, `/DATA/.local/bin` was not visible from the Pi agent session.

## Change applied
Standard symlinks were created:

```bash
ln -sf /DATA/data/apps/tailscale/tailscale_1.82.5_amd64/tailscale /usr/local/bin/tailscale
ln -sf /DATA/data/apps/tailscale/tailscale_1.82.5_amd64/tailscaled /usr/local/sbin/tailscaled
```

Verified result:

```bash
command -v tailscale
# /usr/local/bin/tailscale

command -v tailscaled
# /usr/local/sbin/tailscaled
```

Symlink targets:

```text
/usr/local/bin/tailscale -> /DATA/data/apps/tailscale/tailscale_1.82.5_amd64/tailscale
/usr/local/sbin/tailscaled -> /DATA/data/apps/tailscale/tailscale_1.82.5_amd64/tailscaled
```

## Updated recommendation
Do not require `/usr/bin/tailscale` on ZimaOS.

The standardized host-facing paths should be:

```text
/usr/local/bin/tailscale
/usr/local/sbin/tailscaled
```

The real install location remains under persistent data:

```text
/DATA/data/apps/tailscale/tailscale_1.82.5_amd64
```

## Remaining related issue
`tailscaled` is still not system-managed. That belongs under:

```text
issues--zimaboard_tailscale--04_tailscaled_service_uses_non_standard_binary_path
```

## Downstream files to update on the Zimaboard host
The following files under `/DATA/data` should be updated when editing the host filesystem:

1. `repos/pi-mono/tailscale-issues-md/03-tailscale-binary-location-non-standard.md`
   - Replace `/usr/bin/tailscale` recommendation with `/usr/local/bin/tailscale`.
   - Note static binary install is intentional on ZimaOS.
   - Mark issue resolved/mitigated.

2. `server-config/docs/tailscale-setup.md`
   - Update “Global CLI Setup”.
   - Replace `/DATA/.local/bin` symlink instructions with `/usr/local/bin/tailscale` and `/usr/local/sbin/tailscaled`.
   - Update expected `which` output.

3. `server-config/docs/zimaos-customizations.md`
   - Update `/DATA/.local/bin` section to legacy/previous behavior.
   - Update `/usr/local` section to say it is now used for standardized manually installed binaries.
   - Add Tailscale as an example.

4. `server-config/scripts/start-tailscale.sh`
   - Prefer `command -v tailscaled` or `/usr/local/sbin/tailscaled`.
   - Avoid relying only on `$HOME/data/...`, since `$HOME` differs between host/user/container contexts.

5. `scripts/start-tailscale.sh`
   - This is currently a symlink to `server-config/scripts/start-tailscale.sh`, so no direct edit is needed if the symlink remains valid.

6. `server-config/scripts/serve-gmux-tailscale.sh`
   - Capture `TAILSCALE="$(command -v tailscale)"`.
   - Run `sudo "$TAILSCALE" ...` so `sudo` does not depend on its own `PATH`.

7. `scripts/serve-gmux-tailscale.sh`
   - Apply the same update as the `server-config` copy.

8. `server-config/docs/gmux-setup.md`
   - Add a note that the Tailscale CLI should resolve via `/usr/local/bin/tailscale`.

9. `repos/pi-mono/server-config/docs/gmux-setup.md`
   - Replace the old instruction that required running `sudo ./tailscale serve` from the app directory.
   - Use `sudo /usr/local/bin/tailscale serve ...` or `sudo tailscale serve ...`.

10. `server-config/README.md`
    - Optional but recommended: update repository/docs tree to include `tailscale-setup.md` and `zimaos-customizations.md`.

11. `README.md`
    - Optional: add a convention that manually installed service binaries can live under `apps/`, but should be exposed through `/usr/local/bin` or `/usr/local/sbin` when meant to be globally callable.

Do not edit the vendored upstream file unless installing systemd from it:

```text
apps/tailscale/tailscale_1.82.5_amd64/systemd/tailscaled.service
```

If systemd integration happens later, create a tracked host-specific service config instead, likely under `server-config/configs/systemd/`.
