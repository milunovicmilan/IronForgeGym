# IronForge Gym

IronForge Gym is a responsive single-page web application (SPA) designed for gym management and fitness services. The project aims to provide an online platform where gym members can explore fitness classes, view trainer information, manage their profiles, and access booking features.

## Milestone 1 – Frontend Development

Milestone 1 includes the initial project structure, responsive frontend, client-side SPA navigation and a draft database Entity Relationship Diagram (ERD).

Implemented pages:

- Home
- Classes
- Trainers
- Login
- Register
- Dashboard
- Profile
- Bookings

Login, registration and account-related features currently operate as frontend demonstrations.

## Milestone 2 – Database and DAO Layer

Milestone 2 includes a relational database with sample data and a PHP PDO DAO layer.

A shared BaseDao provides reusable CRUD operations, while each database entity has its own DAO class.

## Milestone 3 – Services and REST API

Milestone 3 adds services for all seven entities, FlightPHP CRUD routes, centralized JSON errors, OpenAPI documentation with Swagger UI, and a Sarajevo weather endpoint using Open-Meteo.

The existing frontend remains unchanged.

## Milestone 4 – Authentication, Authorization and Frontend Integration

Milestone 4 connects the frontend to the backend and secures the API.

- **JWT authentication** with `firebase/php-jwt` (HS256): `POST /auth/register`, `POST /auth/login`, `GET/PUT/PATCH /auth/me`. Passwords are hashed with `password_hash` and checked with `password_verify`.
- **Middleware** in `backend/middleware/`:
  - `AuthMiddleware` validates the Bearer token (401 when missing, invalid or expired) and stores the logged-in user.
  - `RoleMiddleware` allows only the listed roles (403 otherwise).
  - `RequestLogMiddleware` writes every request to `backend/logs/info.log`.
  - `ErrorMiddleware` returns JSON errors and writes failures to `backend/logs/error.log`.
- **Roles and ownership**: admins manage everything; users manage only their own bookings, memberships and profile. The `user_id` of a new booking or membership always comes from the token, never from the request body.
- **Frontend fully connected**: every page loads its data through the REST API. No static data remains in the views.
- **Role-based UI**: guests see Login/Register, users see **My Account**, admins see **Admin**. Admin buttons and pages are never shown to regular users.
- **Admin panel** (`#/admin`): an overview with gym statistics and Sarajevo weather, a profile, and tabs with Add/Edit/Delete for all seven entities.
- **Frontend structure** (Lab 10/11): `config.js`, `auth.js`, `rest-client.js` (the only place with `$.ajax`), `utils.js` and one page script per view in `js/pages/`. Views contain no `<script>` tags or inline event handlers.
- **User feedback**: toastr notifications, confirmation modals for deletes and cancellations, and form validation before every request.
- **Images**: `classes` and `trainers` have a new optional `image` column (an assets filename or an https URL).

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Bootstrap
- jQuery
- Font Awesome
- PHP
- PDO
- MySQL / MariaDB
- FlightPHP REST API
- OpenAPI / swagger-php and Swagger UI

## Project Structure

- `frontend/` – Frontend application, including HTML views, CSS, JavaScript, and images.
- `frontend/index.html` – Main application entry point.
- `frontend/js/router.js` – Client-side routing, route guards (login/admin) and role-based navigation.
- `frontend/js/config.js`, `auth.js`, `rest-client.js`, `utils.js` – API base URL, token storage, AJAX client and shared helpers.
- `frontend/js/pages/` – One script per page (load data from the API, render, handle forms and events).
- `frontend/views/` – Individual application pages.
- `backend/config/` – Database connection and configuration template.
- `backend/dao/` – BaseDao and entity DAO classes.
- `backend/tests/` – DAO, service, API, OpenAPI and weather tests.
- `backend/routes/` – FlightPHP API routes.
- `backend/services/` – Validation and business rules; the only application layer that calls DAOs.
- `backend/utils/` – Validation, exceptions, HTTP client and error logging.
- `backend/public/v1/docs/` – OpenAPI attributes and Swagger UI.
- `backend/middleware/` – Authentication, role, request-logging and error middleware.
- `backend/logs/` – Runtime `info.log` and `error.log` (not committed).
- `database/` – SQL schema and sample data.
- `docs/` – Project documentation and AI usage log.
- `dbschema.png` – Database Entity Relationship Diagram (ERD).
- `AGENTS.md` – AI coding assistant instructions.

## Database Entities and Relationships

The database contains seven entities:

- Users
- Categories
- Trainers
- Classes
- Memberships
- Bookings
- User memberships

Classes reference categories and trainers. Bookings connect users with classes, while user memberships connect users with membership plans.

The database uses primary keys, foreign keys, and unique email constraints.

The ERD is available in `dbschema.png`. The database schema and sample data are available in `database/iron_forge_gym.sql`.

## User Roles and Test Accounts

The application supports two roles. New registrations always get the `user` role; the role cannot be chosen at registration or changed by the user.

### Guest (not logged in)

- Browse classes, trainers, categories and membership plans.
- Register and log in.

### User

- Everything a guest can do.
- **My Account**: personal dashboard (upcoming classes, membership, weather), My Bookings and Profile.
- Book and cancel own class bookings; buy a membership plan for themselves.
- Edit own name, email and password (the current password is required for a password change).

### Admin

- **Admin** panel: gym overview, profile, and full management (create, edit, delete) of users, categories, trainers, classes, memberships, bookings and user memberships.
- Cannot delete their own account or change their own role.

### Permission Matrix

| Endpoint | Guest | User | Admin |
| --- | --- | --- | --- |
| `POST /auth/register`, `POST /auth/login` | ✅ | ✅ | ✅ |
| `GET/PUT/PATCH /auth/me` | ❌ 401 | ✅ own | ✅ own |
| `GET` categories, trainers, classes, memberships (and their sub-routes) | ✅ | ✅ | ✅ |
| `POST/PUT/PATCH/DELETE` categories, trainers, classes, memberships | ❌ 401 | ❌ 403 | ✅ |
| `GET /classes/{id}/bookings` | ❌ 401 | ❌ 403 | ✅ |
| `GET /bookings`, `GET /bookings/{id}` | ❌ 401 | ✅ own | ✅ all |
| `POST /bookings`, `POST /bookings/{id}/cancel` | ❌ 401 | ✅ own | ✅ |
| `PUT/PATCH/DELETE /bookings/{id}` | ❌ 401 | ❌ 403 | ✅ |
| `GET /user-memberships`, `GET /user-memberships/{id}` | ❌ 401 | ✅ own | ✅ all |
| `POST /user-memberships` | ❌ 401 | ✅ for self | ✅ any user |
| `PUT/PATCH/DELETE /user-memberships/{id}` | ❌ 401 | ❌ 403 | ✅ |
| `GET /users/{id}/bookings`, `/memberships`, `/active-membership` | ❌ 401 | ✅ own id | ✅ |
| `/users` CRUD | ❌ 401 | ❌ 403 | ✅ |
| `GET /weather/sarajevo` | ❌ 401 | ✅ | ✅ |

### Sample Accounts

The database includes fictional development accounts:

| Role | Email | Password |
| --- | --- | --- |
| Admin | admin@ironforge.example | password |
| User | member@ironforge.example | password |

Passwords are stored as hashes. Both accounts can be used to log in on the frontend and in Swagger. New users can also register through the Register page. These accounts must not be used in production.

## Running the Project Locally

### Requirements

- PHP 8.2+ with PDO MySQL, cURL and OpenSSL enabled
- Composer; PHP zip extension or unzip/7-Zip for dependency installation
- MySQL or compatible MariaDB
- Modern web browser
- Internet connection for external API requests and externally hosted frontend libraries

XAMPP can be used to provide Apache and the database server. Apache must be configured to use PHP 8.2 or newer.

### Frontend Setup

Since Milestone 4 the frontend calls the API on the same server. Open it through XAMPP Apache (`http://localhost/ironforgegym/frontend/`) or the PHP development server (`http://localhost:8000/frontend/`), as described in [Running the API and Swagger](#running-the-api-and-swagger). Live Server and `file://` are not supported, because the API is not on the same origin there.

The API address is detected automatically from the page URL (`frontend/js/config.js`), so no manual configuration is needed.

### Database Setup

1. Start MySQL in XAMPP.
2. Open phpMyAdmin and create an empty database using `utf8mb4_general_ci`.
3. Select the database and import `database/iron_forge_gym.sql`.
4. Copy `backend/config/config.example.php` to `backend/config/config.php`.
5. Enter your local database name, host, port, username, and password.

6. Set `jwt_secret` in `config.php` to a long random string (at least 32 characters). `jwt_expiration` is the token lifetime in seconds (default 86400 = 24 hours).

The SQL import replaces existing project tables. Use an empty development database or back up existing data first.

**Milestone 4 requires a fresh import** of `database/iron_forge_gym.sql`: it adds the `image` columns to `classes` and `trainers` and richer sample data (categories, six trainers, classes in the coming days, three membership plans). An existing `config.php` from Milestone 3 only needs the two new `jwt_secret` and `jwt_expiration` entries (see `config.example.php`).

The private `config.php` file is excluded from Git and must not be committed.

### DAO Testing

Run the following command from the project root:

```bash
php backend/tests/dao_test.php
```

For the configured Windows PHP installation, run in PowerShell:

```powershell
& "C:\php83-ts\php.exe" ".\backend\tests\dao_test.php"
```

Adjust the PHP executable path if your installation uses another location.

Expected final output:

```text
ALL DAO TESTS PASSED (7 entities)
```

The test checks CRUD operations, selected queries and joins, input validation, and database constraints. Temporary test records are rolled back after execution.

## Running the API and Swagger

Install Composer dependencies from the project root (Milestone 4 adds `firebase/php-jwt`, so run this again after pulling):

```bash
composer install --working-dir=backend
```

Never commit `vendor/`.

### XAMPP Apache

Place the project in `C:\xampp\htdocs\ironforgegym`, configure the database, and start Apache and MySQL in XAMPP.

Open:

- Frontend: http://localhost/ironforgegym/frontend/
- API: http://localhost/ironforgegym/backend/
- Swagger UI: http://localhost/ironforgegym/backend/public/v1/docs/
- OpenAPI JSON: http://localhost/ironforgegym/backend/public/v1/docs/swagger.php

The included `.htaccess` requires mod_rewrite and AllowOverride All. It also passes the `Authorization` header to PHP, which Apache otherwise drops. Swagger detects the installation path; its UI assets are included locally.

### Alternative PHP Development Server

From the project root:

```bash
php -S localhost:8000 server.php
```

With Windows PowerShell, replace `php` with `& "C:\php83-ts\php.exe"` if the required PHP version is not on PATH.

Open:

- Frontend: http://localhost:8000/frontend/
- API: http://localhost:8000/backend/
- Swagger UI: http://localhost:8000/backend/public/v1/docs/
- OpenAPI JSON: http://localhost:8000/backend/public/v1/docs/swagger.php

All seven resources support GET (list/item), POST, PUT, PATCH and DELETE:
`users`, `categories`, `trainers`, `classes`, `memberships`, `bookings`, `user-memberships`. Who may call each one is shown in the [Permission Matrix](#permission-matrix).

### Authentication in Swagger

1. Run `POST /auth/login` with `{"email": "admin@ironforge.example", "password": "password"}` and copy the `token` from the response.
2. Click **Authorize** at the top of Swagger UI and paste the token (without the `Bearer ` prefix).
3. Protected endpoints are marked with a lock. Without a token they return 401; with a user token, admin endpoints return 403.

The frontend stores the token in `localStorage` (`ironforge_token`) and sends it as `Authorization: Bearer <token>` with every request. When the token expires, the user is logged out and redirected to the login page.

Send write bodies as `application/json`. POST returns 201; successful reads, updates and deletes return 200. Invalid input returns 400, a missing or invalid token 401, a forbidden action 403, missing records 404 and unexpected failures a generic 500. Error responses contain `status` and `error` fields.

PUT/PATCH update supplied fields. All timestamps use UTC. Booking ownership and the user assigned to a purchased membership cannot be changed through updates.


## External API Integration

`GET /weather/sarajevo` calls Open-Meteo for current Sarajevo temperature, precipitation, wind and weather conditions. It returns a normalized result with an indoor/outdoor workout suggestion, shown in the user Dashboard and the admin overview. The endpoint requires login. Open-Meteo requires no API key for this non-commercial course use.

The request has a connection/total timeout, verifies TLS and handles provider/network/JSON failures. The web-server user must be able to write to `backend/logs/`.

Failures return a friendly JSON 503, log the reason in ignored `backend/logs/error.log`, and do not disable the rest of the API. `weather_timeout` can be set in private `config.php` (default 5 seconds).

Attribution: [Open-Meteo](https://open-meteo.com/).

## Logging

Both log files are in `backend/logs/` (created automatically, excluded from Git). Times use the Europe/Sarajevo time zone.

- `info.log` – every API request, plus successful logins and registrations:
  ```text
  [2026-12-15 18:02:11] INFO GET /bookings 200 user=2 role=user 4ms
  [2026-12-15 18:02:05] INFO LOGIN user=2 role=user
  ```
- `error.log` – failed logins, 401/403 responses, unexpected server errors (with class, message and file:line) and weather provider failures:
  ```text
  [2026-12-15 18:03:40] ERROR LOGIN FAILED email=member@ironforge.example
  [2026-12-15 18:04:02] ERROR DELETE /classes/3 403 user=2 role=user You do not have permission to do this.
  ```

Passwords and tokens are never written to the logs.

## Additional Tests

Run from the project root using the configured development database:

```bash
php backend/tests/services_test.php
php backend/tests/api_test.php
php backend/tests/docs_test.php
php backend/tests/weather_test.php
php backend/tests/weather_test.php --live
```

The service test rolls its fixtures back. The HTTP test starts its own temporary development server and cleans up its records. Since Milestone 4 it also checks login, 401/403 responses, ownership rules and role restrictions. The concurrency test needs Apache (`API_TEST_URL=http://localhost/ironforgegym/backend php backend/tests/concurrency_test.php`). Auto-increment counters may advance. Weather fixture tests are deterministic; `--live` separately verifies the real provider and fails if unavailable.



## Deployment

The application is currently intended to run locally.

A public deployment URL will be provided in a future milestone.

## Planned Features

- Frontend services layer (full MVC) and additional validation (Milestone 5).
- Public deployment (Milestone 5).

## AI Assistance

AI coding assistants were used during development for guidance, debugging, and project documentation.

Details of AI-assisted development are recorded in `docs/AI_LOG.md`.