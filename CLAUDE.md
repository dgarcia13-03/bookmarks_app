# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Install dependencies**: `npm install`
- **Run server**: `node server.js` (port 3000)

## Architecture

- [server.js](server.js) — Express server, all API routes, and seed-data logic
- [public/](public/) — Static frontend: `index.html`, `style.css`, `app.js` (vanilla JS, no frameworks)
- [data/bookmarks.json](data/bookmarks.json) — JSON flat-file storage; created with 2 seed bookmarks on first run if absent

### API Routes

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Serves `index.html` |
| GET | `/api/bookmarks` | Returns all bookmarks |
| POST | `/api/bookmarks` | Creates a bookmark |
| DELETE | `/api/bookmarks/:id` | Removes a bookmark |

All API responses use the shape `{ data, error }`.

### Data Model

```js
{
  id: string,        // uuid
  url: string,
  title: string,
  favicon: string,   // via https://www.google.com/s2/favicons?domain=<domain>
  createdAt: string  // ISO date string
}
```

### UI

Fixed top navbar with a dropdown listing saved bookmarks (favicon + title, opens in new tab). Search input provides autocomplete against saved bookmarks. Save button POSTs to the API and updates the dropdown immediately. Dropdown shows an empty-state message when no bookmarks exist.

## Conventions

- ES modules (`import`/`export`) throughout — no `require()`
- Never expose stack traces to the client
- CSS is mobile-first, no frameworks
- Links always open with `target="_blank"`
- Favicons fetched via `https://www.google.com/s2/favicons?domain=<domain>`
