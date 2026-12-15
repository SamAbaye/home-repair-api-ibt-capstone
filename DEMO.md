# Presentation Demo

> **HTTPS prerequisite:** The HTTPS URLs in this guide require TLS on port 3000 or a local HTTPS proxy. The current Nest bootstrap uses plain app.listen() without TLS. Until TLS is configured, use http://localhost:3000 for the live demo.

1. Follow `README.md`: install dependencies with `npm ci`, copy `.env.example` to `.env`, fill local secrets, and run `npm run start:dev`.
2. Open Swagger at `https://localhost:3000/api/docs` and Postman. Never put real secrets or tokens in this file or the repository.
3. Have a small JPEG, PNG, or WebP image ready.
4. Repositories are in memory. After an API restart, register fresh demo users and create a fresh request. Keep the API running throughout the demo.

## Eight checkpoints

### 1. Swagger documentation

Open `/api/docs`. Point out the bearer authorization control and the protected endpoints.

### 2. Authentication

Register a homeowner at `POST /api/auth/register` and a technician at `POST /api/auth/register/technician`, then log in as each at `POST /api/auth/login`. Keep their access tokens separate.
After each login, call `GET /api/users/me` with that account's access token. The homeowner gets their account profile; the technician gets their account profile and `TECHNICIAN` role. This is the signed-in user's account endpoint for all roles.

Example registration body:

```json
{
  "name": "Demo Homeowner",
  "email": "homeowner@example.test",
  "password": "DemoHomeownerPassword123!"
}
```

Use a different email and the same shape for the technician. Use only disposable demo credentials.

### 3. Technician profile
With the technician token, call `POST /api/technicians/profile`:

```json
{
  "skills": ["Plumbing", "Pipe repair"],
  "bio": "Experienced residential plumber.",
  "serviceArea": "Addis Ababa"
}
```


After creating the technician profile, call `GET /api/technicians/me` with the same technician token. This returns the technician work profile (`skills`, `bio`, `serviceArea`). It is separate from `GET /api/users/me`. A homeowner should use `GET /api/users/me` for their own profile; homeowners do not have a technician profile.
### 4. Homeowner creates a request

With the homeowner token, call `POST /api/requests`:

```json
{
  "title": "Leaking kitchen sink",
  "description": "Water is leaking from the pipe beneath the kitchen sink.",
  "category": "Plumbing",
  "location": "Addis Ababa"
}
```

Copy the returned `id` value; use it as `requestId` in the quote route. This project has no technician open-request feed, so the demo shares the request ID returned to the homeowner.

### 5. Demonstrate role authorization

Attempt `POST /api/quotes/:requestId` using the homeowner token. Show `403 Forbidden`: the user is authenticated, but the role guard blocks homeowners from submitting technician quotes.

### 6. Submit a quote and show the Socket.IO notification

Connect Postman's Socket.IO request to the `/` namespace with the homeowner access token in the handshake. Subscribe to the Socket.IO event named **`notification`**.

With the technician token, call `POST /api/quotes/:requestId`:

```json
{
  "amount": 1500,
  "message": "I can repair the leaking pipe and check the connections."
}
```

Show the homeowner's received payload. The Socket.IO event name is `notification`; the payload `type` is `NEW_QUOTE`, with `data.requestId` and `data.quoteId`. `NEW_QUOTE` is the payload type, not the Socket.IO event name.

### 7. Accept the quote and complete the task

With the homeowner token, call `PATCH /api/quotes/:quoteId/accept`. Show the technician's `notification` payload with `type: "QUOTE_ACCEPTED"`.

With the technician token, call `POST /api/tasks/quotes/:quoteId`. Then call `PATCH /api/tasks/:taskId/status` with `{"status":"IN_PROGRESS"}`, followed by `{"status":"COMPLETED"}`. As the homeowner, call `GET /api/requests/:requestId` and show that the request is now `CLOSED`.

### 8. Upload and explain the AI failure path (1 minute)

Call `POST /api/uploads/image` with multipart field `file`. Show the returned WebP filename and size. Explain the 5 MB controller limit and Sharp content parsing/conversion.

Do not promise a successful live AI response: the provider timed out in a prior manual run. Point to the 15-second timeout and controlled error handling (504 for timeout, 503 for other provider failures). The reliable advanced-feature demonstration is the working Socket.IO notification flow.

## Full HTTP endpoint rehearsal checklist

The timed demo uses a subset of the routes. Use this checklist to rehearse every HTTP endpoint in Swagger or Postman. Set `baseUrl` to `https://localhost:3000/api` and send the matching access token as a Bearer token. Use disposable accounts and requests because these calls change data.

### API root and documentation

| Method and path | Access | What to check |
| --- | --- | --- |
| `GET /` (full URL `https://localhost:3000/api`) | Public | Returns the app's root response; use as a quick reachability check. |
| `GET /docs` (full URL `https://localhost:3000/api/docs`) | Public | Opens Swagger UI and the documented routes. |
### Authentication and profiles

| Method and path | Access | What to check |
| --- | --- | --- |
| `POST /auth/register` | Public | Send `name`, `email`, `password`; creates a homeowner. |
| `POST /auth/register/technician` | Public | Same fields; creates a technician. |
| `POST /auth/login` | Public | Send email and password; save access and refresh tokens. |
| `POST /auth/refresh` | Refresh token | Send `{ "refreshToken": "..." }`; save the replacement tokens because refresh rotates them. |
| `POST /auth/logout` | Refresh token | Send the current refresh token; then try refreshing it and expect 401. |
| `GET /users/me` | Any authenticated role | Test with homeowner and technician tokens. Each sees their own account ID, name, email, role, and creation time. |
| `POST /technicians/profile` | Technician | Send skills array, bio, and serviceArea. |
| `GET /technicians/me` | Technician or admin | With a technician token, check the technician-specific skills, bio, and service area. |
| `GET /technicians` | Admin | Lists technician profiles. A homeowner or technician should be denied. |

### Repair requests

| Method and path | Access | What to check |
| --- | --- | --- |
| `POST /requests` | Homeowner | Send title, description, category, and location; save the returned `id`. |
| `GET /requests/mine` | Homeowner | Returns only the signed-in homeowner's requests. |
| `GET /requests/:id` | Homeowner | Returns the caller's own request; another homeowner should receive 404. |
| `PATCH /requests/:id/cancel` | Homeowner | Cancels an eligible request belonging to the caller. Closed or already-cancelled requests cannot be cancelled. |
| `GET /requests` | Admin | Lists all requests; try with a homeowner token to verify denial. |

### Quotes

| Method and path | Access | What to check |
| --- | --- | --- |
| `POST /quotes/:requestId` | Technician | Send a positive amount and message for an OPEN request; save quote `id`. |
| `GET /quotes/mine` | Technician | Returns quotes submitted by the signed-in technician. |
| `GET /quotes/request/:requestId` | Owning homeowner | Returns quotes for the homeowner's own request. |
| `PATCH /quotes/:quoteId/accept` | Owning homeowner | Accepts a pending quote for an OPEN request and rejects other pending quotes. |
| `PATCH /quotes/:quoteId/reject` | Owning homeowner | Rejects a pending quote. Use a separate pending quote if one has already been accepted. |

### Tasks, uploads, and AI

| Method and path | Access | What to check |
| --- | --- | --- |
| `POST /tasks/quotes/:quoteId` | Technician who owns accepted quote | Creates a task starting at `SCHEDULED`. |
| `GET /tasks/mine` | Technician | Returns tasks assigned to the signed-in technician. |
| `GET /tasks/request/:requestId` | Owning homeowner | Returns tasks for that homeowner's request. |
| `GET /tasks` | Admin | Lists all tasks; other roles should be denied. |
| `PATCH /tasks/:taskId/status` | Assigned technician | Send `{"status":"IN_PROGRESS"}`, then `{"status":"COMPLETED"}`. Completion closes the repair request. |
| `POST /uploads/image` | Authenticated | Send multipart field `file` with an allowed image under 5 MB; response should identify WebP output. |
| `POST /ai/repair-advice` | Homeowner or technician | Send category and description. Provider failures return controlled 503/504 errors; successful advice was not confirmed in the previous manual run. |

### Socket.IO notification check (not an HTTP route)

Connect to `/notifications` using the homeowner access token and listen for the Socket.IO event named `notification` before the technician submits a quote. Check payload type `NEW_QUOTE`; after acceptance, check payload type `QUOTE_ACCEPTED`. Those are payload types, not Socket.IO event names.
## Architecture walkthrough

it starts at `src/app.module.ts`, then `QuotesModule` importing `RequestsModule` and `NotificationsModule`, then `QuotesService` saving the quote before notifying the homeowner. Trace `TasksModule` using the quote and request services, and show how completing a task closes the request. Explain that controllers delegate to services and repository interfaces bind to in-memory `Map` implementations.

## Questions to prepare for

- **Why WebSocket and no queue?** The brief allows either. This feature needs immediate notifications to connected users, so the project uses Socket.IO. It does not use BullMQ or Nest EventEmitter.
- **What happens after restart?** In-memory records are lost. The repository interfaces can be implemented by a database adapter later.
- **What happens if two duplicate submissions arrive together?** The current read-then-write checks are not atomic. Persistent storage needs a unique constraint/transaction or an idempotency mechanism.
- **What if the AI service is slow or down?** The call times out after 15 seconds, does not retry, and returns a controlled 504 for timeout or 503 for other provider failures.
- **How does the socket know which homeowner gets the event?** It verifies the access token, reads `sub`, joins `user:<sub>`, and emits only to that room.
