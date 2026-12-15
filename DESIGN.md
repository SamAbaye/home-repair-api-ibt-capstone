# Home Repair API - Design

## 1. Purpose and scope

The API connects homeowners who need repairs with technicians who can quote and complete the work. Homeowners create and track requests. Technicians maintain a profile, submit quotes, and update the status of work created from an accepted quote. Administrators can review all requests and tasks.

This is a learning capstone. It uses in-memory repositories and local image storage; it is not a production deployment.

## 2. Data model

```mermaid
erDiagram
  USER ||--o| TECHNICIAN_PROFILE : has
  USER ||--o{ REPAIR_REQUEST : owns
  REPAIR_REQUEST ||--o{ QUOTE : receives
  USER ||--o{ QUOTE : submits
  QUOTE ||--o| TASK : creates
  REPAIR_REQUEST ||--o{ TASK : tracks
  USER ||--o{ TASK : performs
```

| Entity | Important fields | Relationship / purpose |
| --- | --- | --- |
| User | `id`, `name`, `email`, `passwordHash`, `refreshTokenHash`, `role`, `createdAt` | Account with `HOMEOWNER`, `TECHNICIAN`, or `ADMIN` role. |
| TechnicianProfile | `userId`, `skills`, `bio`, `serviceArea`, `createdAt` | Profile keyed by the technician's user ID. |
| RepairRequest | `id`, `homeownerId`, `title`, `description`, `category`, `location`, `status`, `createdAt` | A repair reported by a homeowner. |
| Quote | `id`, `requestId`, `technicianId`, `amount`, `message`, `status`, `createdAt` | A technician's offer for a repair request. |
| Task | `id`, `quoteId`, `requestId`, `technicianId`, `status`, `createdAt` | Work created from an accepted quote. |

### Invariants and status rules

- A homeowner can read or cancel only their own repair requests. A foreign or missing request is returned as not found.
- A technician can submit at most one quote per request through the service rule.
- Only a pending quote for an open request can be accepted. Accepting one quote rejects the other pending quotes and moves the request to `PENDING`.
- A task can be created from an accepted quote by that quote's technician. The task progresses `SCHEDULED` -> `IN_PROGRESS` -> `COMPLETED`.
- Completing the task closes its repair request. A request can also be cancelled by its homeowner before it is closed or already cancelled.
- Passwords and refresh tokens are not stored as plain text. Refresh tokens are hashed and rotated.
- These checks run against in-memory data and are not atomic across concurrent requests.

## 3. API contract

All HTTP routes use the `/api` prefix. Swagger is served at `/api/docs`.

| Capability | Route | Access |
| --- | --- | --- |
| Register / log in | `POST /auth/register`, `POST /auth/register/technician`, `POST /auth/login` | Public |
| Refresh / log out | `POST /auth/refresh`, `POST /auth/logout` | Refresh token |
| Current account | `GET /users/me` | Authenticated |
| Technician profiles | `POST /technicians/profile`, `GET /technicians/me`, `GET /technicians` | Technician; technician/admin; admin |
| Repair requests | `POST /requests`, `GET /requests/mine`, `GET /requests/:id`, `PATCH /requests/:id/cancel` | Homeowner |
| All requests | `GET /requests` | Admin |
| Quotes | `POST /quotes/:requestId`, `GET /quotes/mine` | Technician |
| Quotes for a request | `GET /quotes/request/:requestId`, `PATCH /quotes/:quoteId/accept`, `PATCH /quotes/:quoteId/reject` | Owning homeowner |
| Tasks | `POST /tasks/quotes/:quoteId`, `GET /tasks/mine`, `PATCH /tasks/:taskId/status` | Technician / assigned technician |
| Tasks for request / all tasks | `GET /tasks/request/:requestId`, `GET /tasks` | Owning homeowner / admin |
| Upload image | `POST /uploads/image` | Authenticated; multipart field `file` |
| Repair advice | `POST /ai/repair-advice` | Homeowner or technician |

## 4. Architecture

```mermaid
flowchart LR
  Client --> AppModule
  AppModule --> UsersModule
  AppModule --> AuthModule
  AppModule --> TechniciansModule
  AppModule --> RequestsModule
  AppModule --> QuotesModule
  AppModule --> TasksModule
  AppModule --> UploadsModule
  AppModule --> NotificationsModule
  AppModule --> AiRepairModule
  AuthModule --> UsersModule
  QuotesModule --> RequestsModule
  QuotesModule --> NotificationsModule
  TasksModule --> QuotesModule
  TasksModule --> RequestsModule
```

Each feature controller handles HTTP input and delegates to its service. Services enforce business rules and depend on repository abstractions where records are stored. Repository providers currently bind those abstractions to in-memory `Map` implementations. `AuthModule` uses `UsersModule`; `QuotesModule` uses `RequestsModule` and `NotificationsModule`; `TasksModule` uses `QuotesModule` and `RequestsModule`. The module graph has no circular dependency.

The request path is: request ID and logging middleware -> global throttler and route guards -> request timing interceptor -> global DTO validation -> controller -> service -> repository or provider. The global exception filter formats errors. The interceptor records timing on the response path as well.

## 5. Cross-cutting behavior

- Authentication: JWT access tokens and refresh tokens; bcrypt password hashing.
- Authorization: JWT guard, role guard, and service-level ownership checks.
- Validation: global `ValidationPipe` with `whitelist`, `forbidNonWhitelisted`, and `transform`.
- Errors: `AllExceptionsFilter` returns a consistent JSON shape with status, message, timestamp, path, and request ID.
- Operations/security: request ID middleware, Pino-backed request logging, timing interceptor, global throttling, Helmet, and restricted CORS.
- Uploads: 5 MB limit, image content parsing with Sharp, and WebP conversion.
- Real time: Socket.IO namespace `/notifications`; authenticated sockets join only their own `user:<id>` room. The server emits Socket.IO event `notification`; the payload `type` is `NEW_QUOTE` or `QUOTE_ACCEPTED`.
- AI: repair advice uses a 15-second timeout and maps provider failures to controlled HTTP errors.

## 6. Decisions

1. **In-memory repositories:** the capstone allows in-memory storage. The repository boundary keeps storage replaceable, while restart-cleared data is an explicit limitation.
2. **Role guard plus ownership check:** roles protect broad capabilities; services verify the record belongs to the caller.
3. **Socket.IO instead of a queue:** the requirement allows a WebSocket or a background job. Quote notifications should arrive immediately to connected users, so this project uses authenticated Socket.IO rooms. It does not use Nest EventEmitter or BullMQ.
4. **Hash the refresh token:** storing only a bcrypt hash reduces exposure if user records are read. Refresh rotates the stored hash; logout clears it.
5. **Normalize uploaded images:** Sharp parses the actual image bytes, applies orientation, resizes, and saves WebP instead of trusting a filename extension.
6. **Bound AI latency:** the provider call has a timeout and no retry, so a slow provider does not hold the request indefinitely.

## 7. Known divergences

See [GAPS.md](GAPS.md) for the current limitations, including in-memory persistence, no technician open-request feed, local image storage, and the AI provider timeout observed during manual testing.