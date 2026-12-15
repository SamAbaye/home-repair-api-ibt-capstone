# Known Gaps

This is a deliberate in-memory capstone, but the following limitations are real and should be stated during review.

| Gap | Current behavior | Next improvement |
| --- | --- | --- |
| No persistent database | Users, profiles, requests, quotes, and tasks live in Maps and are lost when the process restarts. | Implement the existing repository interfaces with a database and add migrations and persistence tests. |
| No technician open-request feed | Technicians need a request ID to quote; the current request list endpoint is admin-only. The demo passes the homeowner's returned request ID to the technician. | Add an authenticated endpoint that lists open requests with appropriate visibility rules. |
| Concurrent duplicate checks | Duplicate request/quote checks are read-then-write operations in memory and are not atomic. Two simultaneous requests could both pass the check. | Enforce uniqueness/transactions in persistent storage or add an idempotency strategy. |
| Local uploads | Sharp converts files to WebP under the local `uploads/` folder; there is no image retrieval endpoint or durable object storage. | Add an authorized retrieval route and persistent object storage. |
| WebSocket delivery only | `NEW_QUOTE` and `QUOTE_ACCEPTED` notifications are delivered to connected users; they are not persisted or sent by email. No queue is configured because the project chose the WebSocket option. | Persist notifications and add offline delivery if the product needs it. |
| AI provider availability | During manual testing, the upstream call timed out and returned a controlled error. Successful advice generation was not confirmed in that run. | Re-test with a responsive provider key and retain the timeout/error handling. |
| Test depth | The unit suite's 17 passing tests currently check dependency construction; the one end-to-end test checks the root route. Manual Postman checks covered the main workflow. | Add behavior tests for ownership, role refusals, lifecycle transitions, validation, uploads, and notification payloads. |

The API deliberately has no database and no BullMQ/Redis queue. The capstone permits in-memory storage and requires either a WebSocket feature or a background job; the implemented WebSocket notification flow is the selected option.