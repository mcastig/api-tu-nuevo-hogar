# Tu Nuevo Hogar API
 
REST API that receives and stores the appointment requests submitted through the "Schedule Appointment" form of a condominium website. Built with Node.js, Express and SQLite.
 
## Features
 
- `POST /api/appointments`: receives and stores an appointment request (public).
- `GET /api/appointments`: lists the stored appointments (protected with an API key).
- Server-side data validation with [Zod](https://zod.dev).
- SQLite database in a single file, no extra server required.
- Spam protection: rate limiting, request body size limit and restricted CORS.
- Error handling that does not expose internal details.
 
## Requirements
 
- [Node.js](https://nodejs.org) 20.6 or higher (to use `--env-file`).
 
## Installation
 
```bash
git clone <repository-url>
cd api-tu-nuevo-hogar
npm install
```
 
## Configuration
 
Create a `.env` file in the project root:
 
```env
ADMIN_API_KEY=paste_a_long_random_key_here
ALLOWED_ORIGINS=http://localhost:5500
PORT=3000
```
 
| Variable          | Description                                                                  | Required |
|-------------------|------------------------------------------------------------------------------|----------|
| `ADMIN_API_KEY`   | Key used to query the appointments (`GET`). Without it, `GET` returns 500.   | Yes      |
| `ALLOWED_ORIGINS` | Domains allowed by CORS, separated by commas.                                | No (defaults to `http://localhost:5500`) |
| `PORT`            | Server port.                                                                 | No (defaults to `3000`) |
 
To generate a secure key:
 
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
 
> **Never commit the `.env` file or the database to Git.** Both are already listed in `.gitignore`.
 
## Running
 
```bash
# Development (restarts on file changes)
node --env-file=.env --watch server.js
 
# Normal
node --env-file=.env server.js
```
 
The API will be available at `http://localhost:3000`.
 
## Project structure
 
```
api-tu-nuevo-hogar/
├── server.js                      # Starts the server
├── .env                           # Environment variables (not committed to Git)
├── .gitignore
└── src/
    ├── app.js                     # Express setup (middlewares and routes)
    ├── db.js                      # SQLite connection and table creation
    ├── middlewares/
    │   ├── rateLimit.js           # Request rate limits
    │   └── requireApiKey.js       # API key authentication
    ├── validators/
    │   └── appointment.js         # Validation schema (Zod)
    └── routes/
        └── appointments.js        # Appointment endpoints
```
 
## Endpoints
 
### `POST /api/appointments`
 
Creates an appointment request. No authentication required.
 
**Body (JSON):**
 
| Field            | Type    | Required | Description                                              |
|------------------|---------|----------|----------------------------------------------------------|
| `name`           | string  | Yes      | Name (minimum 2 characters).                             |
| `phone`          | string  | Yes      | 10-digit phone number. Spaces and dashes are removed.    |
| `condominium`    | string  | No       | Condominium of interest. Defaults to `"I do not know"`.  |
| `contact`        | string  | Yes      | `"Phone"` or `"Whatsapp"`.                               |
| `comment`        | string  | No       | Comment. Defaults to `"No comment"`.                     |
| `accepted_terms` | boolean | Yes      | Must be exactly `true` (privacy notice accepted).        |
 
**Example:**
 
```bash
curl -X POST http://localhost:3000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{"name":"Ana López","phone":"55 1234 5678","contact":"Whatsapp","comment":"I can only go on Saturday","accepted_terms":true}'
```
 
**Successful response (`201`):**
 
```json
{
  "ok": true,
  "id": 1,
  "message": "Appointment created successfully"
}
```
 
**Validation error response (`400`):**
 
```json
{
  "ok": false,
  "errors": [
    "The name field is required",
    "The phone must have 10 digits"
  ]
}
```
 
### `GET /api/appointments`
 
Lists appointments, from newest to oldest. Requires the `x-api-key` header.
 
**Query parameters (optional):**
 
| Parameter | Description                        | Default | Maximum |
|-----------|------------------------------------|---------|---------|
| `limit`   | Number of results per page.        | 20      | 100     |
| `offset`  | Number of results to skip (paging).| 0       | —       |
 
**Example:**
 
```bash
curl "http://localhost:3000/api/appointments?limit=10&offset=0" \
  -H "x-api-key: YOUR_KEY"
```
 
**Response (`200`):**
 
```json
{
  "ok": true,
  "count": 1,
  "appointments": [
    {
      "id": 1,
      "name": "Ana López",
      "phone": "5512345678",
      "condominium": "I do not know",
      "contact": "Whatsapp",
      "comment": "I can only go on Saturday",
      "created_at": "2026-12-19 02:30:00"
    }
  ]
}
```
 
### Response codes
 
| Code  | Meaning                                                   |
|-------|-----------------------------------------------------------|
| `200` | Successful query.                                         |
| `201` | Appointment created.                                      |
| `400` | Invalid data (check the `errors` array).                  |
| `401` | Missing or incorrect API key.                             |
| `429` | Too many requests (rate limit).                           |
| `500` | Internal server error.                                    |
 
## Security
 
- **Rate limiting:** 100 requests per IP every 15 minutes across the whole API, and a maximum of 5 appointments per IP per hour on `POST /api/appointments`.
- **CORS:** only the origins defined in `ALLOWED_ORIGINS` can call the API from a browser. CORS does not protect against direct requests (`curl`, bots); rate limiting handles that.
- **Size limit:** JSON bodies larger than 10 KB are rejected.
- **Parameterized SQL:** all queries use parameters (`?`), which prevents SQL injection.
- **API key:** sent in the `x-api-key` header (never in the URL) and compared in constant time. If it is not configured, the endpoint is blocked.
- **Honeypot (optional):** if the form includes a hidden `website` field and it arrives with content, the API pretends success without saving anything.
- **Errors:** unexpected errors are logged to the console, but the client only receives a generic message.
 
## Database
 
SQLite, stored in the `appointments.db` file (created automatically on startup).
 
| Column           | Type    | Notes                                    |
|------------------|---------|------------------------------------------|
| `id`             | INTEGER | Auto-incrementing primary key.           |
| `name`           | TEXT    |                                          |
| `phone`          | TEXT    | 10 digits, stored as text.               |
| `condominium`    | TEXT    |                                          |
| `contact`        | TEXT    | Only `'Phone'` or `'Whatsapp'`.          |
| `comment`        | TEXT    |                                          |
| `accepted_terms` | INTEGER | `1` when the privacy notice was accepted.|
| `created_at`     | TEXT    | Local date and time of creation.         |
 
> `CREATE TABLE IF NOT EXISTS` **does not modify** an existing table. If you change the structure during development and have no real data yet, delete `appointments.db` and restart the server. With real data, use migrations (`ALTER TABLE`).
 
## Connecting the form
 
Minimal example with `fetch`:
 
```js
const response = await fetch("http://localhost:3000/api/appointments", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: form.name.value,
    phone: form.phone.value,
    condominium: form.condominium.value,
    contact: form.contact.value, // "Phone" or "Whatsapp"
    comment: form.comment.value,
    accepted_terms: form.accepted_terms.checked, // true or false
  }),
});
 
const result = await response.json();
```
 
## Personal data
 
This API stores names and phone numbers, so Mexico's Federal Law on Protection of Personal Data Held by Private Parties (LFPDPPP) applies. Make sure to:
 
- Publish a complete privacy notice.
- Keep the database and the API key away from public access.
- Always serve the API over HTTPS in production.
 
## To do
 
- [ ] Deploy the API (Render, Railway or similar) and configure environment variables.
- [ ] Set up persistent storage for the `.db` file in production (many free hosting plans wipe the disk on every deployment).
- [ ] Replace `localhost:3000` with the real URL in the form.
- [ ] Add `"GET"` and `x-api-key` to the CORS configuration if a web admin panel is created.
 
