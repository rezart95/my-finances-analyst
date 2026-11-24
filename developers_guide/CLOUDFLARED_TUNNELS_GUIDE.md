# Cloudflare tunnels guide

Host-level reference for the two Cloudflare tunnels on the Coolify box (devserver).
The tunnel token is a credential and is redacted here; the real value lives in
`DEPLOYMENT_BLUEPRINT.md` (local only).

Last updated: 2026-11-24 (hostnames moved to `fiscalmanager.uk`, see below); host detail and incident log from 2026-08-14.
Host: `devserver` (repurposed laptop, Ubuntu 26.04 LTS), static LAN IP `192.168.0.105`
Purpose: single reference doc for both tunnels running on this machine — config, secrets, network topology, and incident history — so future debugging starts from known state instead of zero.

---

## Host network

- Static IP set via netplan (no longer DHCP): `192.168.0.105/24`, gateway `192.168.0.1`
- Config file: `/etc/netplan/00-installer-config.yaml`
- MAC: `20:47:47:1d:d4:59`
- SSH: `ssh rezart@192.168.0.105`
- Note: IP was previously DHCP-assigned and drifted (`.106` → `.105`) after a reboot, which broke SSH access until diagnosed. Now static — should not recur. No router admin access available (password unknown), so DHCP reservation could not be set at the router; static IP on the host was the workaround.

---

## Tunnel 1: `restoker` (systemd-managed)

**Actual purpose:** despite the name, this tunnel hosts **footbolski.org**, not restoker. The name is a legacy label from initial creation and was never renamed.

- Tunnel ID: `a5fbd7fb-7724-495e-98cf-8972d2cee9f0`
- Type: `cloudflared` (native binary, systemd service, NOT Docker)
- Install method: package manager (apt) — update via `apt`, NOT `cloudflared update` (that command fails with "installed by a package manager" error)
- Config file: `/etc/cloudflared/config.yml`
- Credentials file: `/etc/cloudflared/a5fbd7fb-7724-495e-98cf-8972d2cee9f0.json`
- Service: `cloudflared.service` (systemd)
- Current version: `2026.8.1` (updated 2026-08-14; was outdated at `2026.7.3`)

### Current config (`/etc/cloudflared/config.yml`)

```yaml
tunnel: a5fbd7fb-7724-495e-98cf-8972d2cee9f0
credentials-file: /etc/cloudflared/a5fbd7fb-7724-495e-98cf-8972d2cee9f0.json
protocol: http2
ingress:
  - hostname: footbolski.org
    service: http://localhost:80
  - hostname: api.footbolski.org
    service: http://localhost:80
  - hostname: media.footbolski.org
    service: http://localhost:80
  - service: http_status:404
```

Note: `restoker.org`, `api.restoker.org`, and `ssh.restoker.org` were removed from ingress — restoker app is retired/unused, only footbolski domains remain active.

### Operational commands

```bash
# status
sudo systemctl status cloudflared

# logs (live)
sudo journalctl -u cloudflared -f

# logs (recent)
sudo journalctl -u cloudflared -n 100 --no-pager

# restart
sudo systemctl restart cloudflared

# update (apt-managed, NOT `cloudflared update`)
sudo apt update
sudo apt install --only-upgrade cloudflared
cloudflared --version
sudo systemctl restart cloudflared
```

---

## Tunnel 2: `financial-insights` (Docker-managed, token auth)

Hosts Statement Lens and Fiscal Manager, all proxied through Coolify's Traefik proxy (`coolify-proxy`). The tunnel and container keep their original `financial-insights` name.

**Domain move, 2026-11-24.** The public hostnames moved from `financial-insights.uk` to `fiscalmanager.uk`; the old hostnames no longer resolve. Verified that day: Coolify's `fqdn` and the env vars (`REACT_APP_API_URL`, `EXTRA_CORS_ORIGINS`) point at the new names, and each new hostname answers 200. The routes themselves are managed in the Cloudflare dashboard and were not read from here.

- Tunnel ID: `e3c170c6-885e-4d29-ba86-523605243c20`
- Type: `cloudflared` (Docker container, token-based auth — no local config.yml; ingress is managed remotely via Cloudflare dashboard, "Published application routes")
- Container name: `cloudflared-financial-insights`
- Restart policy: `unless-stopped`
- **Must be attached to the `coolify` Docker network** — this is NOT automatic on recreation and was the root cause of an outage (see Incident Log below)
- Current version: `2026.8.1` (image `cloudflare/cloudflared:latest`, pulled 2026-08-14)

### Tunnel token

A credential: stored only in `DEPLOYMENT_BLUEPRINT.md` (local) and the Cloudflare dashboard. Shown as `<redacted>` below.

### Ingress (managed in Cloudflare dashboard, not local config)

| Hostname | App | Target |
|---|---|---|
| `fiscalmanager.uk` | Fiscal Manager frontend | `http://coolify-proxy:80` |
| `api.fiscalmanager.uk` | Fiscal Manager API | `http://coolify-proxy:80` |
| `my.fiscalmanager.uk` | Statement Lens frontend | `http://coolify-proxy:80` |
| `my-api.fiscalmanager.uk` | Statement Lens API | `http://coolify-proxy:80` |
| catch-all | | `http_status:404` |

Until 2026-11-24 these were `xtractor`, `xtractor-api`, `my` and `my-api` under `financial-insights.uk`.

### Correct container creation command (includes network fix)

```bash
docker run -d --name cloudflared-financial-insights --restart unless-stopped \
  --network coolify \
  cloudflare/cloudflared:latest \
  tunnel --no-autoupdate run --protocol http2 --token <redacted>
```

`--network coolify` is critical — without it, the container defaults to the plain `bridge` network and cannot resolve `coolify-proxy` by hostname, producing `502 Bad Gateway` on all four hostnames even though the tunnel itself connects fine.

### Operational commands

```bash
# status
docker ps | grep cloudflared-financial-insights

# logs (live)
docker logs cloudflared-financial-insights -f

# logs (recent)
docker logs cloudflared-financial-insights --tail 100 --timestamps

# confirm network attachment (should show ONLY "coolify")
docker inspect cloudflared-financial-insights --format '{{json .NetworkSettings.Networks}}'

# update image
docker pull cloudflare/cloudflared:latest
docker stop cloudflared-financial-insights
docker rm cloudflared-financial-insights
# then re-run the creation command above
```

---

## Backing application containers (Coolify-managed, random hash names)

Coolify assigns randomized container names, not human-readable ones. To find which container serves a given hostname, search Traefik labels:

```bash
for c in $(docker ps --format '{{.Names}}'); do
  echo "=== $c ===";
  docker inspect "$c" --format '{{json .Config.Labels}}' | grep -o '"[^"]*<search-term>[^"]*"';
done
```

Known mappings as of 2026-08-14:

| Hostname | Container | Internal port |
|---|---|---|
| `api.fiscalmanager.uk` (then `xtractor-api.financial-insights.uk`) | `yyt7ugncqd573j4r92n9jx1j-220027956994` | 8000 |
| `fiscalmanager.uk` (then `xtractor.financial-insights.uk`) | `txefff686a4wlkck5vbn9cnb-220034837389` | (not captured) |

Container names WILL change on redeploy — re-run the label search rather than trusting this table long-term.

The Fiscal Manager API health endpoint is `/api/health/` (GET only) — NOT `/health` or `/`. Those paths correctly 404; that is not a bug.

```bash
curl -s https://api.fiscalmanager.uk/api/health/
# {"status":"healthy","service":"bank-xtracter-backend","version":"1.0.0"}
```

---

## Known failure signatures (for fast diagnosis)

### 1. QUIC/UDP timeout loop
```
ERR Failed to dial a quic connection error="failed to dial to edge with quic: timeout: no recent network activity"
```
Cause: UDP port 7844 unreliable on the ISP path (this ISP has had confirmed instability, attributed by the ISP to attack-mitigation traffic shaping). Fix already applied: `protocol: http2` forces TCP instead of QUIC on both tunnels. If this reappears, it's ISP-side packet loss, not a config problem — capture `mtr -rw -c 100 <cloudflare-edge-ip>` during the drop window as evidence for the ISP.

### 2. Full connectivity precheck failure (all categories FAIL, including TCP and Cloudflare API)
```
UDP Connectivity  FAIL
TCP Connectivity  FAIL
Cloudflare API    FAIL
```
Cause seen once: Docker container had no working network path at all (distinct from the ISP QUIC issue — this was total connectivity loss, not partial). Resolved by container restart. If recurring, check `docker network inspect coolify` and host-level `ip link show eno1` for interface drops.

### 3. 502 Bad Gateway on every hostname of this tunnel, tunnel itself shows connected
Cause: `cloudflared-financial-insights` container not attached to `coolify` Docker network (happens after any `stop`+`rm`+`run` recreation unless `--network coolify` is specified at creation). Fix:
```bash
docker network connect coolify cloudflared-financial-insights
```
Permanent fix: always include `--network coolify` in the `docker run` command (see creation command above).

### 4. 404 on a specific route
Not necessarily a bug — check the app's actual defined routes before assuming a routing/tunnel failure. `curl -I` sends HEAD; some routes only accept GET and will return `405` (not 404) to HEAD — also not a bug.

---

## Incident log

**2026-07-31 — ISP-attributed instability, both tunnels affected**
- ISP reported "attack traffic from Belarus/Russia" as cause of general home internet instability (WiFi drops/interruptions).
- Both tunnels began showing QUIC/UDP dial timeouts (`failed to dial to edge with quic: timeout: no recent network activity`).
- Fix applied: added `protocol: http2` to force TCP transport, bypassing the unreliable UDP path. Resolved restoker's connectivity.
- Server's LAN IP drifted from `.106` to `.105` after a reboot during this period (DHCP), which separately broke SSH access until diagnosed (NordVPN split-tunnel routing was also briefly a red herring — ruled out).
- Fix: set static IP via netplan (`192.168.0.105/24`) — see Host network section above.

**2026-08-14 — Recurrence + full stabilization pass**
- Dashboard showed `financial-insights` Down, `restoker` Healthy. Investigation found:
  - Both tunnels were on outdated cloudflared (`2026.7.3`); updated both to `2026.8.1`.
  - `financial-insights` Docker container, after being recreated during the 2026-07-31 fix, lost its `coolify` network attachment → caused `502` on all 4 hosted apps (tunnel itself was healthy, only backend reachability was broken).
  - Root-caused via `docker inspect` network comparison between `cloudflared-financial-insights` (only on `bridge`) and `coolify-proxy` (on `coolify` network).
  - Fixed by recreating container with `--network coolify` baked into the run command (see Tunnel 2 section).
  - Verified all 4 hostnames (`xtractor`, `xtractor-api`, `my`, `my-api`) return 200 on their actual defined routes.
- Outstanding: underlying ISP packet-loss cause was never independently confirmed or resolved — only mitigated via http2 protocol pinning and version updates. Recurrence is possible; if so, this is very likely an ISP-side issue, not a local config issue — see failure signature #1 above.

---

## Quick health check (run both after any incident report)

```bash
# restoker / footbolski
sudo systemctl status cloudflared
curl -I https://footbolski.org

# financial-insights (Statement Lens and Fiscal Manager)
docker ps | grep cloudflared-financial-insights
docker inspect cloudflared-financial-insights --format '{{json .NetworkSettings.Networks}}'
curl -I https://fiscalmanager.uk
curl -I https://my.fiscalmanager.uk
curl -s https://my-api.fiscalmanager.uk/api/health/
```
