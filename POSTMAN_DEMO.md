# Home Repair API - Complete Postman Demonstration Runbook

This runbook covers the current HTTP endpoints and the Socket.IO notification flow in the order they can be tested. It uses synthetic names and Gmail-formatted addresses with random suffixes. They are example identities, not claims that the mailboxes exist; registration does not send email. Replace them with addresses you control if you prefer.

> **Local URL:** This Nest app serves plain HTTP on port 3000, so use `http://localhost:3000` in Postman.

## 0. Start the API and prepare Postman

1. In `.env`, set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` to different long random secrets.
2. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before starting the API. The admin password must have at least 16 characters. The app seeds this admin at startup; there is no public admin-registration endpoint.
3. Start the API and keep it running. Repositories use in-memory Maps, so restarting clears users, profiles, requests, quotes, tasks, and stored refresh hashes.
4. In Postman, create an environment with:

| Variable | Initial value |
| --- | --- |
| `baseUrl` | `http://localhost:3000/api` |
| `homeownerAccessToken` | blank |
| `homeownerRefreshToken` | blank |
| `techOneAccessToken` | blank |
| `techOneRefreshToken` | blank |
| `techTwoAccessToken` | blank |
| `techTwoRefreshToken` | blank |
| `adminAccessToken` | blank |
| `adminRefreshToken` | blank |
| `requestAcceptId` | blank |
| `requestRejectId` | blank |
| `requestCancelId` | blank |
| `quoteOneId` | blank |
| `quoteTwoId` | blank |
| `quoteRejectId` | blank |
| `taskId` | blank |

For protected REST requests, set Authorization > Bearer Token to the matching `{{...AccessToken}}` variable. For JSON requests, choose Body > raw > JSON. Use fresh registration emails each time you restart the server.

## 1. API root and Swagger

### GET `http://localhost:3000/api/`

- Access: public
- Expected: root response from the Nest app.

### Open `http://localhost:3000/api/docs`

- This is Swagger UI, not an API operation. It displays the API routes and bearer authorization control.

## 2. Register the homeowner and two technicians

### POST `http://localhost:3000/api/auth/register`

Body:

```json
{
  "name": "Selamawit Tadesse",
  "email": "selamawit.tadesse.4827@gmail.com",
  "password": "SelamRepair!4827"
}
```

Expected: account response with `id`, `name`, `email`, `role: "HOMEOWNER"`, `createdAt`. It must not include a password or token.

### POST `http://localhost:3000/api/auth/register/technician`

Technician 1 body:

```json
{
  "name": "Mulugeta Bekele",
  "email": "mulugeta.bekele.7351@gmail.com",
  "password": "MuluRepair!7351"
}
```

Technician 2 body:

```json
{
  "name": "Hana Mekonnen",
  "email": "hana.mekonnen.2064@gmail.com",
  "password": "HanaRepair!2064"
}
```

Expected: each response has `role: "TECHNICIAN"` and no password or tokens.

## 3. Log in and automatically save tokens

Create one `POST http://localhost:3000/api/auth/login` request per account. In each request, enter the credentials below in Body > raw > JSON, then open **Scripts > Post-response** and paste the matching script. After a 200 login response, Postman automatically saves both tokens into the active environment's Current values.

### Homeowner login body

```json
{
  "email": "selamawit.tadesse.4827@gmail.com",
  "password": "SelamRepair!4827"
}
```

Post-response script:

```javascript
if (pm.response.code !== 200) {
  throw new Error("Login failed; tokens were not saved. Check the response.");
}
const tokens = pm.response.json();
if (!tokens.accessToken || !tokens.refreshToken) {
  throw new Error("Login response did not contain both tokens.");
}
pm.environment.set("homeownerAccessToken", tokens.accessToken);
pm.environment.set("homeownerRefreshToken", tokens.refreshToken);
```

### Technician 1 login body

```json
{
  "email": "mulugeta.bekele.7351@gmail.com",
  "password": "MuluRepair!7351"
}
```

Post-response script:

```javascript
if (pm.response.code !== 200) {
  throw new Error("Login failed; tokens were not saved. Check the response.");
}
const tokens = pm.response.json();
if (!tokens.accessToken || !tokens.refreshToken) {
  throw new Error("Login response did not contain both tokens.");
}
pm.environment.set("techOneAccessToken", tokens.accessToken);
pm.environment.set("techOneRefreshToken", tokens.refreshToken);
```

### Technician 2 login body

```json
{
  "email": "hana.mekonnen.2064@gmail.com",
  "password": "HanaRepair!2064"
}
```

Post-response script:

```javascript
if (pm.response.code !== 200) {
  throw new Error("Login failed; tokens were not saved. Check the response.");
}
const tokens = pm.response.json();
if (!tokens.accessToken || !tokens.refreshToken) {
  throw new Error("Login response did not contain both tokens.");
}
pm.environment.set("techTwoAccessToken", tokens.accessToken);
pm.environment.set("techTwoRefreshToken", tokens.refreshToken);
```

### Admin login body

Use the `ADMIN_EMAIL` and `ADMIN_PASSWORD` values configured locally in `.env`. Do not copy the password into shared documentation.

```json
{
  "email": "<your ADMIN_EMAIL>",
  "password": "<your ADMIN_PASSWORD>"
}
```

Post-response script:

```javascript
if (pm.response.code !== 200) {
  throw new Error("Login failed; tokens were not saved. Check the response.");
}
const tokens = pm.response.json();
if (!tokens.accessToken || !tokens.refreshToken) {
  throw new Error("Login response did not contain both tokens.");
}
pm.environment.set("adminAccessToken", tokens.accessToken);
pm.environment.set("adminRefreshToken", tokens.refreshToken);
```

For each login, confirm the active Postman environment is selected. `pm.environment.set` writes to that environment's Current value. The script saves tokens without printing them to the Postman console. If login returns anything other than 200, the script will not produce usable tokens; inspect the response first.

### GET `http://localhost:3000/api/users/me`

Run this once with the homeowner, technician 1, and technician 2 access tokens. In Authorization > Bearer Token, enter the matching variable, such as `{{homeownerAccessToken}}`.

Expected: each response shows only that signed-in user's `id`, `name`, `email`, `role`, and `createdAt`. This is how a homeowner finds their account profile and how a technician finds their account identity.
## 4. Technician profiles

### POST `http://localhost:3000/api/technicians/profile`

Authorization: `{{techOneAccessToken}}`

```json
{
  "skills": ["Plumbing", "Pipe repair"],
  "bio": "Residential plumber with experience repairing sinks and water pipes.",
  "serviceArea": "Bole, Addis Ababa"
}
```

Repeat for technician 2, using `{{techTwoAccessToken}}` and distinct values, for example:

```json
{
  "skills": ["Electrical", "Lighting"],
  "bio": "Residential electrician focused on safe lighting repairs.",
  "serviceArea": "Yeka, Addis Ababa"
}
```

### DELETE `http://localhost:3000/api/technicians/profile`

Use the access token of the technician account whose profile you want to remove. No request body is needed. This deletes only the signed-in technician's profile; it does not delete the account or the other technician's profile. Expected: `{ "message": "Technician profile deleted" }`.
### GET `http://localhost:3000/api/technicians/me`

Run with technician 1's token, then technician 2's token.

Expected: the matching technician profile (`userId`, `skills`, `bio`, `serviceArea`, `createdAt`). This is the technician work profile; `GET /users/me` is the account profile.

### Admin: GET `http://localhost:3000/api/technicians`

Log in using the email and password configured in `.env`, then save the returned access token as `adminAccessToken`. Use that token here.

Expected: list of technician profiles. A homeowner or technician token should receive 403.

## 5. Create three separate repair requests

Use the homeowner access token for all three.

### POST `http://localhost:3000/api/requests` - main request for quote acceptance and task completion

```json
{
  "title": "Kitchen sink pipe is leaking",
  "description": "Water drips from the pipe below the kitchen sink whenever the tap is running.",
  "category": "Plumbing",
  "location": "Bole, Addis Ababa"
}
```

 `id` is saved as `requestAcceptId`.

### POST `http://localhost:3000/api/requests` - separate request for testing quote rejection

```json
{
  "title": "Bathroom faucet has low pressure",
  "description": "The bathroom faucet has had very low water pressure since yesterday morning.",
  "category": "Plumbing",
  "location": "Yeka, Addis Ababa"
}
```

Save response `id` as `requestRejectId`.

### POST `http://localhost:3000/api/requests` - separate request for testing cancellation

```json
{
  "title": "Bedroom door hinge is loose",
  "description": "The upper hinge is loose and the bedroom door scrapes against the floor.",
  "category": "Carpentry",
  "location": "Arada, Addis Ababa"
}
```

Save response `id` as `requestCancelId`.

## 6. Requests: list, get one, admin list, cancel

### GET `http://localhost:3000/api/requests/mine`

Homeowner token. Expected: the homeowner's three requests only.

### GET `http://localhost:3000/api/requests/{{requestAcceptId}}`

Homeowner token. Expected: the main request. If a different homeowner tries this ID, expected 404.

### GET `http://localhost:3000/api/requests`

Admin token. Expected: all requests. Homeowner/technician token should receive 403.

### PATCH `http://localhost:3000/api/requests/{{requestCancelId}}/cancel`

Homeowner token; no body is required.

Expected: request status becomes `CANCELLED`. Repeating cancellation or cancelling a closed request should return a conflict response.

## 7. Connect the homeowner Socket.IO listener

Before creating quotes, create a Postman Socket.IO request to:

```text
http://localhost:3000/notifications
```

Authenticate the handshake with the homeowner access token. Subscribe to the Socket.IO event named:

```text
notification
```

Keep this socket connected for the quote and acceptance steps. The event name is `notification`; `NEW_QUOTE` and `QUOTE_ACCEPTED` are values in its payload `type` field.

## 8. Submit two quotes for the main request

### POST `http://localhost:3000/api/quotes/{{requestAcceptId}}`

Authorization: `{{techOneAccessToken}}`

```json
{
  "amount": 1850,
  "message": "I can replace the damaged pipe, test the joints, and check for further leaks."
}
```

Save returned quote `id` as `quoteOneId`. The homeowner Socket.IO listener should receive a `notification` whose payload type is `NEW_QUOTE` and whose data includes `requestId` and `quoteId`.

Repeat the same endpoint with technician 2's token:

```json
{
  "amount": 2100,
  "message": "I can inspect the sink connection and repair the leaking pipe this afternoon."
}
```

Save returned `id` as `quoteTwoId`. A second `NEW_QUOTE` notification should arrive at the homeowner's socket.

### GET `http://localhost:3000/api/quotes/mine`

Run with each technician token. Each sees their own quotes.

### GET `http://localhost:3000/api/quotes/request/{{requestAcceptId}}`

Homeowner token. Expected: both quotes on the homeowner's request.

### Negative role check: POST quote with homeowner token

Try `POST http://localhost:3000/api/quotes/{{requestAcceptId}}` using the homeowner access token. Expected: 403 Forbidden. This proves role authorization is active.

## 9. Accept a quote and verify the other quote is rejected

### PATCH `http://localhost:3000/api/quotes/{{quoteOneId}}/accept`

Homeowner token; no body is required.

Expected: quote 1 becomes `ACCEPTED`; quote 2 becomes `REJECTED`; request status changes to `PENDING`. Technician 1's connected socket should receive a `notification` payload with type `QUOTE_ACCEPTED`.

### GET `http://localhost:3000/api/quotes/request/{{requestAcceptId}}`

Homeowner token. Verify the two quote statuses are `ACCEPTED` and `REJECTED`.

## 10. Test explicit quote rejection on the second request

### POST `http://localhost:3000/api/quotes/{{requestRejectId}}`

Technician 2 token:

```json
{
  "amount": 950,
  "message": "I can inspect the faucet aerator and water line, then restore normal pressure."
}
```

Save returned `id` as `quoteRejectId`.

### GET `http://localhost:3000/api/quotes/request/{{requestRejectId}}`

Homeowner token. Verify the quote is `PENDING`.

### PATCH `http://localhost:3000/api/quotes/{{quoteRejectId}}/reject`

Homeowner token; no body is required.

Expected: quote becomes `REJECTED`. Trying to accept or reject the same non-pending quote again should return a conflict response.

## 11. Create and complete a task from the accepted quote

### POST `http://localhost:3000/api/tasks/quotes/{{quoteOneId}}`

Technician 1 token.

Expected: one task is created with status `SCHEDULED`. Save response `id` as `taskId`.

### GET `http://localhost:3000/api/tasks/mine`

Technician 1 token. Expected: task assigned to technician 1.

### GET `http://localhost:3000/api/tasks/request/{{requestAcceptId}}`

Homeowner token. Expected: task for the homeowner's request.

### GET `http://localhost:3000/api/tasks`

Admin token. Expected: all tasks. Other roles should receive 403.

### PATCH `http://localhost:3000/api/tasks/{{taskId}}/status`

Technician 1 token. First send:

```json
{ "status": "IN_PROGRESS" }
```

Expected: task status becomes `IN_PROGRESS`.

Send the same endpoint again with:

```json
{ "status": "COMPLETED" }
```

Expected: task becomes `COMPLETED`, and the associated repair request becomes `CLOSED`.

### GET `http://localhost:3000/api/requests/{{requestAcceptId}}`

Homeowner token. Verify status is now `CLOSED`.

## 12. Upload an image

### POST `http://localhost:3000/api/uploads/image`

Use an authenticated homeowner or technician token. In Postman choose Body > form-data, add key `file`, change its type from Text to File, and select a small JPEG, PNG, or WebP under 5 MB.

Expected: response includes a generated `.webp` filename, `mimeType: "image/webp"`, and size. Try a missing file or unsupported type only if you want to show the validation error.

## 13. Request AI repair advice

### POST `http://localhost:3000/api/ai/repair-advice`

Use homeowner or technician token.

```json
{
  "category": "Plumbing",
  "description": "Water is dripping from the pipe below my kitchen sink when the tap is running."
}
```

Expected when the provider responds: `{ "advice": "..." }`. The Google provider timed out during a previous manual run, so a controlled 504 timeout or 503 provider error is possible. Explain the 15-second timeout honestly; do not claim an AI response succeeded if you only see the error response.

## 14. Refresh token rotation and logout

Do this after all homeowner-protected requests, because logout invalidates the homeowner's current refresh token.

### POST `http://localhost:3000/api/auth/refresh`

No Bearer header required. Body:

```json
{
  "refreshToken": "{{homeownerRefreshToken}}"
}
```

In **Scripts > Post-response**, add this script to automatically replace both homeowner tokens after a successful refresh:

```javascript
if (pm.response.code !== 200) {
  throw new Error("Refresh failed; saved tokens were not changed.");
}
const tokens = pm.response.json();
if (!tokens.accessToken || !tokens.refreshToken) {
  throw new Error("Refresh response did not contain both tokens.");
}
pm.environment.set("homeownerAccessToken", tokens.accessToken);
pm.environment.set("homeownerRefreshToken", tokens.refreshToken);
```

The rotated refresh token replaces the old one in the environment. The old token should receive 401 if tested again.

### POST `http://localhost:3000/api/auth/logout`

No Bearer header required. Body:

```json
{
  "refreshToken": "{{homeownerRefreshToken}}"
}
```

Use the latest refresh token. Expected: `{ "message": "Logged out" }`. A refresh attempt with that logged-out token must receive 401.
## Route inventory at a glance

| Swagger group | Endpoints |
| --- | --- |
| App | `GET /` |
| Auth | `POST /auth/register`, `POST /auth/register/technician`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout` |
| Users | `GET /users/me` |
| Technicians | `POST /technicians/profile`, `DELETE /technicians/profile`, `GET /technicians/me`, `GET /technicians` |
| Requests | `POST /requests`, `GET /requests/mine`, `GET /requests`, `GET /requests/:id`, `PATCH /requests/:id/cancel` |
| Quotes | `POST /quotes/:requestId`, `GET /quotes/mine`, `GET /quotes/request/:requestId`, `PATCH /quotes/:quoteId/accept`, `PATCH /quotes/:quoteId/reject` |
| Tasks | `POST /tasks/quotes/:quoteId`, `GET /tasks/mine`, `GET /tasks/request/:requestId`, `GET /tasks`, `PATCH /tasks/:taskId/status` |
| Uploads | `POST /uploads/image` |
| AI | `POST /ai/repair-advice` |
| Socket.IO | Namespace `/notifications`; listen for event `notification`; payload type `NEW_QUOTE` or `QUOTE_ACCEPTED` |

## Reset and repeat

A server restart clears all in-memory users and records. Re-register the three accounts, recreate technician profiles and requests, and log in again. The bootstrap admin is recreated on startup if `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set.