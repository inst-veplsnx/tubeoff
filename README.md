# Tubeoff

A full, YouTube-style video platform built with Next.js, the Node 24 built-in
`node:sqlite`, and Mux for video. Accounts, channels, uploads, subscriptions,
playlists, threaded comments, reactions, watch history, notifications, search,
trending, a creator studio, and a marketing landing page. Runs entirely on your
machine, no hosting required.

![Tubeoff landing page](docs/media/landing-scroll.gif)

## Screenshots

| Home feed | Watch page |
| --- | --- |
| ![Home feed](docs/media/home.png) | ![Watch page](docs/media/watch.png) |

![Landing hero](docs/media/landing.png)

## Quick start

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # node:test self-checks of the data layer
```

The home feed is seeded with real demo videos (served through Mux public test
assets), so it works the moment you start it. Create an account from the top
right to upload, subscribe, comment, and build playlists.

## What it does

| Area | Details |
| --- | --- |
| Accounts | Username and password, scrypt-hashed, with database sessions and an httpOnly cookie. Every user gets a channel. |
| Upload | Mux direct upload (transcode, then status is polled on read) or add-from-URL. Category, tags, and visibility (public, unlisted, private). |
| Watch | Mux player or a native fallback, resume from your last position, and autoplay-next within a playlist or the related list. |
| Engagement | Per-user like and dislike with synced counts, threaded comments with replies and likes, edit and delete your own. |
| Channels | Subscribe and unsubscribe, subscriber counts, a customizable banner and description, and Videos, Playlists, and About tabs. |
| Library | Watch history with resume and clear, Watch Later, liked videos, and playlists you can create, add to, and remove from. |
| Discovery | Category filter chips, a trending feed ranked by recency-weighted views, search across title, description, channel, and tags, and related-by-tag suggestions. |
| Studio | Your videos with stats, edit metadata and visibility, delete, and channel customization. |
| Notifications | New-upload fan-out to subscribers, a bell with an unread badge, and mark-read on view. |
| Landing | A dedicated marketing page at `/welcome` with its own design language, separate from the product chrome. |

## Tech stack

- Next.js (App Router, TypeScript) with route groups: a `(site)` group carries the
  product chrome, and the marketing landing lives outside it.
- `node:sqlite` (Node 24 standard library) for storage. One file at `data/app.db`,
  no ORM and no external database. The data layer is split into focused modules
  under `src/lib/db`.
- Mux for upload, transcoding, adaptive playback, and thumbnails. Status is polled
  on read, so no webhook tunnel is needed for local development.
- Tailwind v4 for styling. Lucide icons in the product UI; the landing uses Phosphor.

## Uploading your own videos

Two ways, from `/upload`:

1. Add from URL. Paste any mp4 or HLS link. No setup needed.
2. Upload a file with Mux. Create a free account at
   [dashboard.mux.com](https://dashboard.mux.com), make an access token with video
   read and write, then:

   ```bash
   cp .env.example .env.local   # fill in MUX_TOKEN_ID and MUX_TOKEN_SECRET
   npm run dev
   ```

   Files upload straight to Mux, transcode, and appear when ready.

## Project layout

```
src/lib/db/        SQLite: core (schema, seed), channels, videos, users,
                   social, history, playlists, comments, notifications
src/lib/auth.ts    session cookie to current user and channel
src/lib/mux.ts     direct uploads and asset-status polling
src/app/(site)/    product routes (home, watch, channel, results, trending,
                   subscriptions, library, history, playlist, studio,
                   notifications, login, upload) under a chrome layout
src/app/welcome/   marketing landing page
src/components/     TopBar, Sidebar, VideoCard, VideoGrid, Player, ReactionBar,
                   SubscribeButton, SaveButton, Comments, studio forms, and the
                   marketing components
tests/             node:test data-layer checks
```

## Testing

```bash
npm test
```

The suite uses an in-memory database and covers channels, videos and search,
visibility, reactions and counter sync, subscriptions, threaded comments,
playlists, watch history, notifications, comment likes, and trending.

## Notes

- Demo content is served through Mux public test assets so the app looks populated
  out of the box. Real uploads use your own Mux account.
- View counting is per page load, which is fine for a local app.
- When this needs real scale and multi-user hosting, swap `node:sqlite` for Postgres
  and add Mux webhooks in place of status polling.
