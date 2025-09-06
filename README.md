# Study Groups with Live Leaderboards – Backend


Node.js + Express + MongoDB (Mongoose) + Redis + JWT (Google OAuth verification)


## Features
- Google Sign‑In (ID token verification) -> JWT
- Create groups (1 group per creator), add members
- Single active goal per group (one‑time or recurring daily/weekly)
- Log solved activities with per‑user de‑dupe
- Live leaderboard with filters + dense ranking (top 10 + current user)
- Progress API with caching
- Redis caching (TTL until goal deadline / short TTL for recurring)
- UTC handling (timestamps stored as ISO UTC)


## Run locally
```bash
cp .env.example .env
# fill MONGO_URI, REDIS_URL, GOOGLE_CLIENT_ID, JWT_SECRET
npm i
npm run dev
```

### Seed subjects & questions
Use provided data files (subjects, questions) to insert into Mongo.


## API Overview
- `POST /auth/google` { idToken } -> { token }
- `POST /groups` (jwt) { name, members:[emails] }
- `POST /groups/:id/member` (jwt) { email }
- `POST /groups/:id/goal` (jwt creator) { title, subjectIds:[..], metric, totalTarget, startDate, deadline?, frequency }
- `PATCH /groups/:id/goal` (jwt creator) edit fields
- `POST /groups/:id/activity` (jwt) { questionId, status: solved|correct, timeSpent, timestamp }
- `GET /groups/:id/leaderboard` (jwt) ?metric=solved|percentage|timeSpent&timeWindow=daily|weekly|all&subject=<subjectId>&sort=asc|desc&offset=0&limit=10
- `GET /groups/:id/progress` (jwt)


## Response Wrapper
Every successful response: `{ success, message, data, error:null }`.
Errors: `{ success:false, message, data:null, error:{ code, details } }`.


## Caching & Invalidation
- Leaderboard cache key: `lb:<groupId>:<goalId>:<metric>:<subject>:<timeWindow>:<sort>:<offset>:<limit>`
- Progress cache key: `prog:<groupId>:<goalId>`
- Invalidate on new activity by scanning & deleting keys with those prefixes.


## Indexes
- `StudyGroup.creator` unique (enforces one creator-one group)
- `GroupGoal (groupId, isActive)`
- `GroupMemberActivity (goalId, userId, questionId)` unique (per-user de-dupe)
- Additional indexes on `timestamp`, `subjectId`, `groupId`