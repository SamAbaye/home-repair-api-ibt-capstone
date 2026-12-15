# Home Repair API

A NestJS API that connects homeowners who need repairs with technicians who can quote and complete the work.

## Features

- User registration and login with bcrypt password hashing.
- Access and refresh JWTs.
- Role-based access for `HOMEOWNER`, `TECHNICIAN`, and `ADMIN`.
- Technician profiles, repair requests, quotes, and repair tasks.
- Homeowner request cancellation and quote acceptance or rejection.
- Authenticated WebSocket notifications.
- Image uploads limited by size and image type, then normalized with Sharp.
- AI-generated preliminary repair advice with timeout and upstream-error handling.
- Request IDs, request logging, request timing, validation, exception handling, Helmet, CORS, and rate limiting.
- Swagger/OpenAPI documentation.

## Requirements

- Node.js 22 or newer.
- npm.
- A Google Gemini API key for the AI repair-advice endpoint. The endpoint can return an error if Google’s service is slow or unavailable.

## Setup

Install dependencies:

```bash
npm install
```

Copy `.env.example` to `.env` in the project root, then replace the placeholder values. In PowerShell:

```powershell
Copy-Item .env.example .env
```

Keep `.env` private; it is excluded from Git. Use separate, long random values for the access and refresh secrets. Set both `ADMIN_EMAIL` and `ADMIN_PASSWORD` to create a bootstrap administrator at startup; the password must be at least 16 characters. Public registration creates homeowners at `POST /auth/register` and technicians at `POST /auth/register/technician`; neither route can create an admin.

Start the API:

```bash
npm run start:dev
```

The configured HTTPS REST API base URL is `https://localhost:3000/api`. Swagger UI is available at `https://localhost:3000/api/docs`. This requires TLS on port 3000 or a local HTTPS proxy; the current Nest bootstrap does not configure TLS, so use `http://localhost:3000/api` until HTTPS is configured.

## Main routes

All routes below are prefixed by `/api`. Protected routes require:

```http
Authorization: Bearer <accessToken>
```

| Feature | Route | Access |
| --- | --- | --- |
| Register homeowner | `POST /auth/register` | Public |
| Register technician | `POST /auth/register/technician` | Public |
| Login | `POST /auth/login` | Public |
| Refresh tokens | `POST /auth/refresh` | Refresh token |
| Logout | `POST /auth/logout` | Refresh token |
| Current user | `GET /users/me` | Authenticated |
| Technician profile | `POST /technicians/profile` | Technician |
| My technician profile | `GET /technicians/me` | Technician or admin |
| List technician profiles | `GET /technicians` | Admin |
| Create repair request | `POST /requests` | Homeowner |
| List my requests | `GET /requests/mine` | Homeowner |
| Get one of my requests | `GET /requests/:id` | Homeowner |
| Cancel my request | `PATCH /requests/:id/cancel` | Homeowner |
| List all requests | `GET /requests` | Admin |
| Submit quote | `POST /quotes/:requestId` | Technician |
| List my quotes | `GET /quotes/mine` | Technician |
| List quotes for my request | `GET /quotes/request/:requestId` | Homeowner |
| Accept quote | `PATCH /quotes/:quoteId/accept` | Homeowner |
| Reject quote | `PATCH /quotes/:quoteId/reject` | Homeowner |
| Create task from accepted quote | `POST /tasks/quotes/:quoteId` | Technician |
| List my tasks | `GET /tasks/mine` | Technician |
| List tasks for my request | `GET /tasks/request/:requestId` | Homeowner |
| Update task status | `PATCH /tasks/:taskId/status` | Assigned technician |
| List all tasks | `GET /tasks` | Admin |
| Upload an image | `POST /uploads/image` | Authenticated; multipart field `file` |
| Get repair advice | `POST /ai/repair-advice` | Homeowner or technician |

## WebSocket notifications

Connect to the Socket.IO namespace `/notifications` and pass the access token in the handshake:

```ts
io('https://localhost:3000/notifications', {
  auth: { token: accessToken },
});
```

Listen for the `notification` event. The server joins a socket to the authenticated user's room; clients cannot select another user's room.

## Security

| Risk | Mitigation in this API |
| --- | --- |
| Password exposure if user data is read | Passwords are hashed with bcrypt and are not returned by registration or login responses. |
| Stolen, expired, or misused tokens | Access tokens expire after 15 minutes. Refresh tokens expire after 7 days, are stored as hashes, and are rotated on refresh. Logout invalidates the stored refresh-token hash. |
| Users accessing another role's operations | JWT authentication and role guards restrict protected routes to homeowners, technicians, or admins as appropriate. WebSocket connections are authenticated and joined only to the authenticated user's notification room. |
| Unexpected or malicious request fields | DTO validation runs globally with `whitelist`, `forbidNonWhitelisted`, and transformation enabled. |
| Repeated requests overwhelming the API | Global rate limiting is configured at 100 requests per minute. |
| Unsafe browser headers or unintended browser origins | Helmet is enabled, and CORS is restricted to `FRONTEND_URL` (default `http://localhost:3000`). |
| Oversized or disguised image uploads | Uploads are limited to 5 MB and JPEG, PNG, or WebP. Sharp checks the image data and converts accepted images to WebP. |
| Leaked credentials in source control | Secrets are loaded from `.env`; `.env` is ignored by Git. `.env.example` contains placeholders only. |
| Slow or unavailable AI provider | The model call has a 15-second timeout. Provider failures are logged server-side and returned as a controlled service error. |

This is a learning capstone using in-memory repositories and local image storage, not a production deployment. A production version would need persistent storage, durable file storage, operational monitoring, and additional controls such as account recovery and deployment-specific secret management.

## Data storage

The repositories are in memory for this capstone. Users, profiles, requests, quotes, and tasks are cleared when the API process restarts. Uploaded image files are saved under the local `uploads/` directory, which is excluded from Git.

## Useful commands

```bash
npm run start:dev
npm run build
npm run lint
```

## Presentation documents

- [Design and architecture](DESIGN.md)
- [Presentation demo script](DEMO.md)
- [Known gaps and next steps](GAPS.md)- [Complete Postman endpoint runbook with sample requests](POSTMAN_DEMO.md)
