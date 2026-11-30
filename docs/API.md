# Backend API

Base URL: `http://localhost:3000`. JSON in and out. No authentication in the prototype (see ADR-006).

| Method and path | Purpose | Notes |
|---|---|---|
| `GET /api/health` | Liveness | `{ ok: true, sttProxy: boolean }` |
| `GET /api/children` | Mock class | Array of `{ id, name, aliases[] }` |
| `POST /api/results` | Save one assessment | Body: `{ childId, childName?, lang: "hi"\|"kn", placement, missed: string[], durationSec? }`. Returns 201 with the saved record. 400 if invalid. Latest result per child replaces earlier ones |
| `GET /api/class/summary` | Class overview | `{ total, assessed, groups: [{ placement, children[], topMissed[] }], results[] }` |
| `DELETE /api/results` | Clear all results | 204 |
| `POST /api/stt?lang=hi\|kn` | Optional cloud speech-to-text | Raw `audio/*` body up to 2 MB. 501 unless `SARVAM_API_KEY` is set. Forwards to the provider; verify the field names against the provider docs before use |

Valid `placement` values: `beginner`, `letter`, `word`, `paragraph`, `story`.

Example:
```bash
curl -X POST localhost:3000/api/results -H 'content-type: application/json' \
  -d '{"childId":"c1","childName":"Aarav","lang":"hi","placement":"word","missed":["किताब"]}'
```
Storage: `server/data/db.json` (git-ignored). Audio is never accepted by any storage endpoint.
