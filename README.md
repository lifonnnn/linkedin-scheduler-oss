# LinkedIn Scheduler

Minimal single-account LinkedIn post scheduler.

It stores scheduled posts in a local JSON file, polls for due posts, and publishes them by calling LinkedIn's Posts API from the server.

## What this app is for

- Simple internal scheduler
- One LinkedIn identity per deployment
- Text-only posts
- Single process / single replica

## What this app is not

- Multi-user SaaS
- OAuth onboarding flow
- Media uploads
- Safe for horizontal scaling with shared writes

## LinkedIn prerequisites

You still need approved LinkedIn API access for posting. This app assumes you already have:

- a valid `LINKEDIN_ACCESS_TOKEN`
- an author URN in `LINKEDIN_AUTHOR_URN`
  - member example: `urn:li:person:...`
  - organization example: `urn:li:organization:...`

`LINKEDIN_VERSION` is optional but recommended. If you omit it, the app falls back to the current UTC year-month in `YYYYMM` form.

## Local run

```bash
cp .env.example .env
# fill in LINKEDIN_ACCESS_TOKEN and LINKEDIN_AUTHOR_URN in .env
npm start
```

The app listens on `http://localhost:3010` by default.

The app now auto-loads a local `.env` file if present.

## Environment variables

- `HOST`
- `PORT`
- `DATA_FILE`
- `POLL_INTERVAL_MS`
- `LINKEDIN_ACCESS_TOKEN`
- `LINKEDIN_AUTHOR_URN`
- `LINKEDIN_VERSION`
- `LINKEDIN_API_ROOT`

## Storage

Default storage path:

```text
linkedin-scheduler/data/posts.json
```

This file must live on persistent disk if you want schedules to survive restarts.

## Railway

This app works on Railway, but only if you give it persistent storage or move the store to a database later.

Practical setup:

- deploy as a single service
- keep replicas at `1`
- mount a volume
- set `DATA_FILE` to the mounted path, for example `/data/posts.json`
- set the LinkedIn env vars in Railway

## Hetzner

Hetzner is straightforward because normal disk is already persistent.

Practical setup:

- run it with Node 20+
- keep it as one process
- point `DATA_FILE` at a stable path, for example `/srv/linkedin-scheduler/posts.json`
- place it behind Caddy or Nginx if you want HTTPS
