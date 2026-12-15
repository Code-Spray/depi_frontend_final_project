# Safar API reference

Base URL: `http://localhost:5000/api`

The API returns JSON. Errors use `{ "message": "...", "errors": [{ "field": "...", "message": "..." }] }` when field details are available. List responses return the resource array and `pagination: { page, limit, total, pages }`. Pagination query parameters are optional; defaults are `page=1`, `limit=100` (maximum 100).

Protected requests use `Authorization: Bearer <JWT>`. Public signup always creates a `customer`. Admin accounts are provisioned with the local `npm run create-admin` command.

## Auth and users

### `POST /auth/signup`

Body: `{ "fullName": "Omar Example", "email": "omar@example.com", "password": "at-least-8-chars" }`

Returns `201 { token, user: { id, fullName, email, role } }`. Email must be unique; password length is 8–128 characters.

### `POST /auth/login`

Body: `{ "email": "omar@example.com", "password": "..." }`

Returns `{ token, user }`. Repeated login attempts are rate limited.

### `GET /users/:id`

Authentication required. A customer can read their own profile; admins can read any profile. Returns `{ user }` without the password hash.

## Trips

### `GET /trips?page=1&limit=12`

Public. Returns visible trips only: `{ trips, pagination }`. Each trip includes `title`, `destination`, `description`, `price`, `durationDays`, `imageUrl`, `hotelId`, `itinerary`, and `isVisible`. Linked `hotelId` is populated with public hotel details.

### `GET /trips/:id`

Public. Returns `{ trip }` only when the trip exists and is visible. Hidden or missing trips return 404.

### Admin trip endpoints

All require admin role.

- `GET /admin/trips?page=&limit=&q=&isVisible=` → `{ trips, pagination }`
- `POST /admin/trips` → create, returns `201 { trip }`
- `PUT /admin/trips/:id` → replace supplied editable fields, returns `{ trip }`
- `PATCH /admin/trips/:id/visibility` → body `{ "isVisible": false }`, returns `{ trip }`
- `DELETE /admin/trips/:id` → removes an unused trip. A trip with bookings returns 409; hide it to retain booking history.

Trip fields: `title` (string), `destination` (string), `description` (string), `price` (number >= 0), `durationDays` (integer 1–365), `imageUrl` (HTTP(S) URL or empty string), `hotelId` (Mongo ID or null), `itinerary` (array of `{ day, title, description }`), `isVisible` (boolean), and `isDemo` (boolean). On create, omitted `isVisible` defaults to true, `isDemo` to false, and `itinerary` to an empty list. Demo trips are explicitly labelled in the client UI.

## Hotels

All hotel endpoints require admin role. There is intentionally no public hotel list.

- `GET /admin/hotels?page=&limit=&q=` → `{ hotels, pagination }`
- `POST /admin/hotels` → create, returns `201 { hotel }`
- `PUT /admin/hotels/:id` → update, returns `{ hotel }`
- `DELETE /admin/hotels/:id` → deletes the hotel and clears its reference from trips.

Fields: `name`, `city`, `country` (required strings), `address`, `stars` (1–5 or null), `description`, `imageUrl` (HTTP(S) URL or empty string).

## Bookings

### `POST /booking`

Requires login. Body: `{ "tripId": "<Mongo ID>", "fullName": "...", "email": "...", "phone": "...", "travelersCount": 2, "travelDate": "2030-05-10", "notes": "..." }`. `travelersCount` is optional and defaults to 1. The account ID and initial `New` status are set by the server. Hidden trips cannot be booked. Returns `201 { booking }`.

### `GET /booking/:id`

Requires login. Owners can view their own booking; admins can view any. Returns `{ booking }` with populated trip summary. Other customers receive 404.

### Admin booking endpoints

- `GET /admin/booking?page=&limit=&q=&status=` → `{ bookings, pagination }`
- `GET /admin/booking/:id` → `{ booking }`
- `PATCH /admin/booking/:id/status` → body `{ "status": "Confirmed" }`, allowed values: `New`, `Contacted`, `Confirmed`, `Cancelled`.

Admin role required on all three routes.

## Reviews

- `GET /reviews/:tripId?page=&limit=` → public visible reviews only, `{ reviews, pagination }`.
- `POST /reviews` → login required. Body `{ "tripId": "<Mongo ID>", "rating": 1, "comment": "..." }`; rating is an integer from 1 to 5 and the trip must be visible. Returns `201 { review }`.
- `GET /admin/reviews?page=&limit=&isVisible=` → admin only, `{ reviews, pagination }`.
- `PATCH /admin/reviews/:id/visibility` → admin only, body `{ "isVisible": false }`, returns `{ review }`.
- `DELETE /admin/reviews/:id` → admin only.

## Health

`GET /health` is exposed at `/api/health` and returns `{ "status": "ok", "service": "safar-travel-api" }` after the database connection is ready.
