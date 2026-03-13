# Wanderlust — Project Reference Document

---

## 1. High-Level Overview

### Project Goal

Wanderlust is a **property-listing web application** (similar in concept to Airbnb) that lets users browse vacation rentals, create their own listings, and leave reviews. Every listing is pinned on an interactive map, and images are stored in the cloud.

### Architecture at a Glance

```text
┌─────────────┐        ┌──────────────────┐       ┌────────────┐
│   Browser    │◄──────►│  Express.js App   │◄─────►│  MongoDB   │
│  (EJS Views) │        │  (Node.js v18+)   │       │ (Mongoose) │
└─────────────┘        └──────┬───────────┘       └────────────┘
                              │
               ┌──────────────┼──────────────┐
               ▼              ▼              ▼
          Cloudinary      Mapbox API     Passport.js
         (images)       (geocoding/maps)  (auth)
```

| Layer | Technology | Purpose |
| --- | --- | --- |
| **Server** | Express 5 (Node.js) | HTTP routing, middleware, REST-style API |
| **Views** | EJS + ejs-mate | Server-rendered HTML with layout inheritance |
| **Database** | MongoDB via Mongoose 9 | Document store for listings, reviews, users |
| **Authentication** | Passport.js (local strategy) | Session-based login with hashed passwords |
| **File Uploads** | Multer → Cloudinary | Image upload, storage, and CDN delivery |
| **Maps** | Mapbox GL JS + Mapbox SDK | Interactive maps, geocoding of listing locations |
| **Validation** | Joi | Server-side request/body validation |
| **Styling** | Bootstrap 5.3 + custom CSS | Responsive UI with Font Awesome icons |

> **Note:** This is a server-rendered (SSR) application, not a React SPA. The front end is EJS templates served directly by Express.

---

## 2. npm Packages & Why Each Is Included

| Package | Version | Purpose |
| --- | --- | --- |
| `express` | ^5.2.1 | Core web framework — handles routing, middleware, HTTP |
| `mongoose` | ^9.2.1 | MongoDB ODM — defines schemas, models, and queries |
| `ejs` | ^4.0.1 | Templating engine — renders HTML on the server |
| `ejs-mate` | ^4.0.0 | Layout/boilerplate support for EJS (like a master template) |
| `passport` | ^0.7.0 | Authentication framework — pluggable strategies |
| `passport-local` | ^1.0.0 | Username + password authentication strategy |
| `passport-local-mongoose` | ^9.0.1 | Mongoose plugin that adds hashing, salting & helper methods to the User model |
| `express-session` | ^1.19.0 | Server-side session storage (backed by cookies) |
| `connect-flash` | ^0.1.1 | Flash messages (success/error alerts between requests) |
| `joi` | ^18.0.2 | Schema-based validation for incoming request data |
| `method-override` | ^3.0.0 | Allows PUT/DELETE via HTML forms (which only support GET/POST) |
| `multer` | ^2.1.1 | Handles `multipart/form-data` file uploads |
| `cloudinary` | ^2.9.0 | Cloud image hosting API — upload, transform, serve images |
| `multer-storage-cloudinary` | ^4.0.0 | Multer storage engine that streams uploads directly to Cloudinary |
| `@mapbox/mapbox-sdk` | ^0.16.2 | Server-side geocoding (converts addresses → coordinates) |
| `dotenv` | ^17.3.1 | Loads `.env` variables into `process.env` (development only) |

---

## 3. Authentication Approach

### Strategy: Session-Based with Passport Local

Wanderlust uses **session-based authentication** — no JWTs or OAuth.

### How It Works (Step by Step)

```text
1. USER SIGNS UP
   ┌────────┐  POST /signup  ┌───────────┐  User.register()  ┌─────────┐
   │ Browser │──────────────►│  Express   │─────────────────►│ MongoDB │
   │         │               │            │  (hash + salt)    │         │
   └────────┘               └───────────┘                   └─────────┘
        ▲                         │
        │    req.login() + session cookie
        └─────────────────────────┘

2. USER LOGS IN
   ┌────────┐  POST /login   ┌───────────┐  passport.authenticate()
   │ Browser │──────────────►│  Express   │──► compare hash ──► ✓ match
   └────────┘               └─────┬─────┘
        ▲                         │
        │    session ID cookie    │
        └─────────────────────────┘

3. SUBSEQUENT REQUESTS
   Browser sends session cookie ──► Express reads session ──► req.user available
```

### Security Measures

| Measure | Detail |
| --- | --- |
| **Password hashing** | `passport-local-mongoose` uses PBKDF2 with a random salt per user — plaintext passwords are never stored |
| **Session cookie flags** | `httpOnly: true` (prevents JavaScript access), 7-day expiry |
| **Login-gating** | `isLoggedIn` middleware checks `req.isAuthenticated()` before protected routes |
| **Ownership checks** | `isOwner` / `isReviewAuthor` middleware prevents editing/deleting others' content |
| **Redirect preservation** | The URL the user was trying to visit is saved in the session and restored after login |
| **Input validation** | Joi schemas validate all listing and review data before it reaches the database |

### Where the Session Lives

- **Server side:** `express-session` stores session data in memory by default (a persistent store like `connect-mongo` is recommended for production).
- **Client side:** A session ID is stored in an `httpOnly` cookie.

---

## 4. Plain-Language Explanation (For Managers, Stakeholders & Non-Technical Readers)

### What Is Wanderlust?

Think of Wanderlust as a **mini Airbnb**. It's a website where people can:

- **Browse** vacation rentals with photos, prices, and locations on a map.
- **Search & filter** by category (mountains, castles, boats, etc.), price range, or keyword.
- **Create an account** with a username, email, and password.
- **Post their own property** — upload photos, set a price, and pin it on the map.
- **Save favorite listings** and revisit them later on a dedicated Favorites page.
- **Write reviews** (1–5 stars plus a comment) on other people's listings.
- **Edit or delete** only their own listings and reviews.

### How Is It Built?

| Concept | Plain English |
| --- | --- |
| The "brain" | A **Node.js server** processes every request — like a librarian who fetches the right page for you. |
| The "face" | **EJS templates** generate the web pages you see, styled with Bootstrap so they look good on phones and desktops. |
| The "memory" | **MongoDB** is the database — it stores all listings, users, and reviews. |
| Photos | Uploaded images are sent to **Cloudinary**, a cloud service that stores and delivers them fast worldwide. |
| Maps | **Mapbox** turns an address into map coordinates and shows an interactive map on each listing. |
| Security | Passwords are scrambled (hashed) before storage, so even if the database were leaked, real passwords stay hidden. Only logged-in users can post; only owners can edit their listings. |

---

## 5. Technical Appendix (For Developers)

### Project Structure

```text
├── app.js                  # Entry point — Express config, middleware, routes
├── cloudConfig.js          # Cloudinary + Multer-storage setup
├── middleware.js            # Auth guards, ownership checks, Joi validators
├── schema.js               # Joi validation schemas (listing, review)
├── controllers/            # Route handler logic (listings, reviews, users)
├── models/                 # Mongoose schemas (Listing, Review, User)
├── routes/                 # Express Router definitions
├── views/                  # EJS templates + layouts + partials
├── public/                 # Static assets (CSS, client JS)
├── init/                   # Database seed script + sample data
└── utils/                  # ExpressError class, wrapAsync helper
```

### Key Patterns

- **MVC-ish:** Routes → Controllers → Models, with EJS views.
- **wrapAsync:** A utility that wraps async route handlers so rejected promises are forwarded to Express error handling automatically.
- **Cascade delete:** A Mongoose `post('findOneAndDelete')` hook on Listing deletes all associated reviews when a listing is removed.
- **Express 5 catch-all:** Uses `*splat` syntax (not `*`) for the 404 handler, per Express 5 conventions.

### Data Models

```text
User
├── username   (String, added by passport-local-mongoose)
├── email      (String, required)
├── favorites  ([ObjectId ref → Listing])
└── hash/salt  (auto-managed by passport-local-mongoose)

Listing
├── title, description, price, location, country, category
├── image       { url, filename }
├── geometry    { type: "Point", coordinates: [lng, lat] }  ← GeoJSON
├── owner       → ObjectId ref → User
└── reviews     → [ObjectId ref → Review]

Review
├── comment     (String, 1–500 chars)
├── rating      (Number, 1–5)
├── createdAt   (Date)
└── author      → ObjectId ref → User
```

### Favorites Feature (Added March 2026)

This project includes a user-level save/unsave system for listings.

| Area | Implementation |
| --- | --- |
| **Schema** | `User.favorites` stores Listing ObjectId references |
| **Toggle route** | `GET /listings/:id/favorite` (requires login) |
| **Favorites page route** | `GET /favorites` (requires login) |
| **Listing detail UI** | Save/Saved button on listing details page |
| **Listing cards UI** | Heart button reflects saved state on index cards |
| **Redirect behavior** | After toggling, user returns to previous in-app path |

**Primary files involved:**

- `models/user.js`
- `controllers/listings.js`
- `controllers/users.js`
- `routes/listing.js`
- `routes/user.js`
- `views/includes/navbar.ejs`
- `views/listings/index.ejs`
- `views/listings/show.ejs`
- `views/users/favorites.ejs`

**Behavior summary:**

1. Logged-in users can add/remove any listing from favorites.
2. Saved listings are shown on `/favorites`.
3. Favorite state is visible in both listing index and listing detail views.
4. Guests attempting favorite actions are redirected to login via existing auth middleware.

---

## 6. Quick-Start Setup

### Prerequisites

- **Node.js** v18 or later
- **MongoDB** running locally on the default port (`27017`) — or a MongoDB Atlas connection string
- A **Cloudinary** account (free tier works)
- A **Mapbox** account (free tier works)

### 1 — Clone & Install

```bash
git clone <your-repo-url>
cd 1Majorproject
npm install
```

### 2 — Environment Variables

Create a `.env` file in the project root:

```env
# Cloudinary credentials (from your Cloudinary dashboard)
CLOUD_NAME=your_cloud_name
CLOUD_API_KEY=your_api_key
CLOUD_API_SECRET=your_api_secret

# Mapbox access token (from your Mapbox account)
MAP_TOKEN=your_mapbox_public_token

# Session secret (use a long random string in production)
SECRET=your_session_secret

# (Optional) MongoDB connection string — defaults to local
# MONGO_URL=mongodb://127.0.0.1:27017/wanderlust
```

> **Important:** Never commit `.env` to version control. Add it to `.gitignore`.

### 3 — Seed the Database (Optional)

Populate the database with sample listings:

```bash
node init/index.js
```

### 4 — Run the App

**Development:**

```bash
node app.js
# or, for auto-restart on file changes:
npx nodemon app.js
```

The app will be available at <http://localhost:8080>.

### Quick Verification (Favorites)

After starting the app and logging in:

1. Open any listing from the index page and click **Save**.
2. Confirm the button changes to **Saved** on the listing detail page.
3. Return to listings and verify the heart icon appears filled on the saved card.
4. Open `/favorites` and verify the listing appears there.
5. Click save/heart again to unsave and confirm it disappears from `/favorites`.

**Production recommendations:**

| Concern | Recommendation |
| --- | --- |
| Process manager | Use **PM2** (`pm2 start app.js`) for automatic restarts and clustering |
| Session store | Switch from in-memory to **connect-mongo** so sessions survive restarts |
| Session secret | Set `SECRET` env var to a cryptographically random string |
| HTTPS | Terminate TLS via a reverse proxy (Nginx, Caddy, or a cloud load balancer) |
| Database | Use **MongoDB Atlas** or a managed replica set instead of a local instance |
| Environment | Set `NODE_ENV=production` to disable dotenv loading and enable Express production optimizations |

---

*Generated for the Wanderlust project — last updated March 2026.*
