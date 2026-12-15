# Presentation Demo Script

Target: 10-15 minutes for the full presentation. Keep the live workflow to about 5-6 minutes and demonstrate these eight checkpoints in under ten minutes. Use Swagger/Postman plus a Socket.IO listener.

## Before the assessor arrives

1. Follow `README.md`: install dependencies with `npm ci`, copy `.env.example` to `.env`, fill local secrets, and run `npm run start:dev`.
2. Open Swagger at `http://localhost:3000/api/docs` and Postman. Never put real secrets or tokens in this file or the repository.
3. Have a small JPEG, PNG, or WebP image ready.
4. Repositories are in memory. After an API restart, register fresh demo users and create a fresh request. Keep the API running throughout the demo.

## Eight checkpoints

### 1. Swagger documentation (20 seconds)

Open `/api/docs`. Point out the bearer authorization control and the protected endpoints.

### 2. Authentication (40 seconds)

Register a homeowner at `POST /api/auth/register` and a technician at `POST /api/auth/register/technician`, then log in as each at `POST /api/auth/login`. Keep their access tokens separate.

Example registration body:

```json
{
  "name": "Demo Homeowner",
  "email": "homeowner@example.test",
  "password": "DemoPass123!"
}
```

Use a different email and the same shape for the technician. Use only disposable demo credentials.

### 3. Technician profile (30 seconds)

With the technician token, call `POST /api/technicians/profile`:

```json
{
  "skills": ["Plumbing", "Pipe repair"],
  "bio": "Experienced residential plumber.",
  "serviceArea": "Addis Ababa"
}
```

### 4. Homeowner creates a request (30 seconds)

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

### 5. Demonstrate role authorization (20 seconds)

Attempt `POST /api/quotes/:requestId` using the homeowner token. Show `403 Forbidden`: the user is authenticated, but the role guard blocks homeowners from submitting technician quotes.

### 6. Submit a quote and show the Socket.IO notification (1 minute)

Connect Postman's Socket.IO request to the `/notifications` namespace with the homeowner access token in the handshake. Subscribe to the Socket.IO event named **`notification`**.

With the technician token, call `POST /api/quotes/:requestId`:

```json
{
  "amount": 1500,
  "message": "I can repair the leaking pipe and check the connections."
}
```

Show the homeowner's received payload. The Socket.IO event name is `notification`; the payload `type` is `NEW_QUOTE`, with `data.requestId` and `data.quoteId`. `NEW_QUOTE` is the payload type, not the Socket.IO event name.

### 7. Accept the quote and complete the task (1.5 minutes)

With the homeowner token, call `PATCH /api/quotes/:quoteId/accept`. Show the technician's `notification` payload with `type: "QUOTE_ACCEPTED"`.

With the technician token, call `POST /api/tasks/quotes/:quoteId`. Then call `PATCH /api/tasks/:taskId/status` with `{"status":"IN_PROGRESS"}`, followed by `{"status":"COMPLETED"}`. As the homeowner, call `GET /api/requests/:requestId` and show that the request is now `CLOSED`.

### 8. Upload and explain the AI failure path (1 minute)

Call `POST /api/uploads/image` with multipart field `file`. Show the returned WebP filename and size. Explain the 5 MB controller limit and Sharp content parsing/conversion.

Do not promise a successful live AI response: the provider timed out in a prior manual run. Point to the 15-second timeout and controlled error handling (504 for timeout, 503 for other provider failures). The reliable advanced-feature demonstration is the working Socket.IO notification flow.

## Architecture walkthrough

Start at `src/app.module.ts`, as the review guide requests. Trace `QuotesModule` importing `RequestsModule` and `NotificationsModule`, then `QuotesService` saving the quote before notifying the homeowner. Trace `TasksModule` using the quote and request services, and show how completing a task closes the request. Explain that controllers delegate to services and repository interfaces bind to in-memory `Map` implementations.

## Questions to prepare for

- **Why WebSocket and no queue?** The brief allows either. This feature needs immediate notifications to connected users, so the project uses Socket.IO. It does not use BullMQ or Nest EventEmitter.
- **What happens after restart?** In-memory records are lost. The repository interfaces can be implemented by a database adapter later.
- **What happens if two duplicate submissions arrive together?** The current read-then-write checks are not atomic. Persistent storage needs a unique constraint/transaction or an idempotency mechanism.
- **What if the AI service is slow or down?** The call times out after 15 seconds, does not retry, and returns a controlled 504 for timeout or 503 for other provider failures.
- **How does the socket know which homeowner gets the event?** It verifies the access token, reads `sub`, joins `user:<sub>`, and emits only to that room.